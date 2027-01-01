import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireTenant } from "@/lib/api-auth";
import { getCheckoutOptions } from "@/lib/checkout-options";

// GET - Fetch orders for admin panel
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const auth = await requireTenant(searchParams.get("tenantId"));
        if ("error" in auth) return auth.error;
        const { tenantId } = auth.ctx;

        const orders = await prisma.order.findMany({
            where: { tenantId },
            include: {
                customer: true,
                items: {
                    include: {
                        product: {
                            include: {
                                images: true
                            }
                        }
                    }
                },
                shippingAddress: true,
            },
            orderBy: { createdAt: "desc" },
        });

        // Map to include customer info at order level for easier access
        const ordersWithCustomerInfo = orders.map(order => ({
            ...order,
            customerName: order.customer?.name,
            customerEmail: order.customer?.email,
            customerPhone: order.customer?.phone,
        }));

        return NextResponse.json({
            success: true,
            orders: ordersWithCustomerInfo,
        });
    } catch (error: any) {
        console.error("Error fetching orders:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch orders" },
            { status: 500 }
        );
    }
}

// POST - Create new order
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            tenantId,
            customerId, // Accept customerId from authenticated session
            customerName,
            customerEmail,
            customerPhone,
            shippingAddress,
            addressFields,
            note,
            items,
            total,
            paymentMethod,
        } = body;

        if (!tenantId || !customerEmail || !items || items.length === 0) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Only accept a payment option the store has switched on.
        const requestedMethod = String(paymentMethod || "COD").toUpperCase();
        const options = await getCheckoutOptions(tenantId);
        if (requestedMethod === "RAZORPAY" ? !options.razorpay : requestedMethod !== "COD" || !options.cod) {
            return NextResponse.json(
                { error: "That payment option is not available for this store." },
                { status: 400 }
            );
        }

        // Normalize email
        const normalizedEmail = customerEmail.toLowerCase().trim();

        let customer;

        // If customerId is provided (authenticated user), use it
        if (customerId) {
            customer = await prisma.customer.findFirst({
                where: { 
                    id: customerId,
                    tenantId: tenantId // SECURITY: Must ensure customer belongs to this tenant
                }
            });

            // Update customer info if provided
            if (customer) {
                customer = await prisma.customer.update({
                    where: { id: customerId },
                    data: {
                        name: customerName || customer.name,
                        phone: customerPhone || customer.phone,
                    }
                });
            }
        }

        // Fallback: Create or update customer by email (for guest checkout if enabled)
        if (!customer) {
            customer = await prisma.customer.upsert({
                where: {
                    tenantId_email: {
                        tenantId,
                        email: normalizedEmail,
                    }
                },
                update: {
                    name: customerName || undefined,
                    phone: customerPhone || undefined,
                },
                create: {
                    tenantId,
                    email: normalizedEmail,
                    name: customerName || "Guest",
                    phone: customerPhone,
                },
            });
        }


        // Prefer the separate address fields the checkout sends; fall back to
        // parsing the old single string ("address, city, state zipCode").
        let address1: string, city: string, state: string | undefined, zipCode: string | undefined;
        if (addressFields && typeof addressFields === "object") {
            address1 = String(addressFields.line1 || "").trim() || "Not provided";
            city = String(addressFields.city || "").trim() || "Not provided";
            state = String(addressFields.state || "").trim() || undefined;
            zipCode = String(addressFields.zipCode || "").trim() || undefined;
        } else {
            const addressParts = shippingAddress?.split(',') || [];
            address1 = addressParts[0]?.trim() || "Not provided";
            city = addressParts[1]?.trim() || "Not provided";
            const stateZip = addressParts[2]?.trim() || "";
            [state, zipCode] = stateZip.split(' ').filter(Boolean);
        }

        // Create shipping address
        const shippingAddr = await prisma.address.create({
            data: {
                customerId: customer.id,
                fullName: customerName || "Guest",
                phone: customerPhone || "",
                address1: address1,
                address2: null,
                city: city,
                state: state || "Not provided",
                zipCode: zipCode || "000000",
                country: "India",
                isDefault: false,
            },
        });

        // SECURITY: never trust prices/total from the client. Re-fetch every
        // product (scoped to this tenant) and compute the order from the
        // authoritative server-side price.
        const dbProducts = await prisma.product.findMany({
            where: {
                id: { in: items.map((i: any) => i.productId).filter(Boolean) },
                tenantId,
                isActive: true,
                status: "published",
            },
        });
        const dbProductById = new Map(dbProducts.map((p) => [p.id, p]));

        const orderItemsData = [];
        let subtotal = 0;
        for (const item of items) {
            const product = dbProductById.get(item.productId);
            if (!product) {
                return NextResponse.json(
                    { error: `Product ${item.productId} is unavailable` },
                    { status: 400 }
                );
            }
            const quantity = Number.parseInt(item.quantity, 10);
            if (!Number.isInteger(quantity) || quantity < 1) {
                return NextResponse.json(
                    { error: `Invalid quantity for ${product.name}` },
                    { status: 400 }
                );
            }
            if (product.trackInventory && product.stock < quantity) {
                return NextResponse.json(
                    { error: `Insufficient stock for ${product.name}` },
                    { status: 409 }
                );
            }
            subtotal += product.price * quantity;
            orderItemsData.push({
                productId: product.id,
                productName: product.name,
                quantity,
                price: product.price,
                total: product.price * quantity,
            });
        }

        // Create order and update stock atomically
        const order = await prisma.$transaction(async (tx) => {
                // 1. Atomically reduce stock only for inventory-tracked products
                // Protected against going negative by gte check
                for (const item of orderItemsData) {
                    const product = dbProductById.get(item.productId);
                    if (product?.trackInventory) {
                        const result = await tx.product.updateMany({
                            where: {
                                id: item.productId,
                                trackInventory: true,
                                stock: { gte: item.quantity },
                            },
                            data: {
                                stock: {
                                    decrement: item.quantity
                                }
                            }
                        });

                        if (result.count === 0) {
                            throw new Error(`Insufficient stock for ${item.productName}`);
                        }
                    }
                }

                // 2. Create the order
                return await tx.order.create({
                    data: {
                        orderNumber: `ORD-${Date.now()}`,
                        tenantId,
                        customerId: customer.id,
                        status: "PENDING",
                        total: subtotal,
                        subtotal: subtotal,
                        shippingAddressId: shippingAddr.id,
                        paymentMethod: requestedMethod,
                        notes: typeof note === "string" && note.trim() ? `Buyer note: ${note.trim().slice(0, 500)}` : null,
                        paymentStatus: "PENDING",
                        items: {
                            create: orderItemsData,
                        },
                    },
                    include: {
                        items: {
                            include: { product: true },
                        },
                        customer: true,
                        shippingAddress: true,
                    },
                });
            });

        console.log(`📦 [Order] Stock reduced for ${items.length} products in order ${order.orderNumber}`);

        return NextResponse.json({
            success: true,
            order,
            message: "Order created successfully",
        });
    } catch (error: any) {
        console.error("Error creating order:", error);
        
        // Return 409 Conflict if it's our insufficient stock error from the transaction
        if (error.message && error.message.includes("Insufficient stock")) {
            return NextResponse.json(
                { error: error.message },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { error: error.message || "Failed to create order" },
            { status: 500 }
        );
    }
}
