import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import prisma from "@/lib/prisma";
import { headers } from "next/headers";

export async function POST(request: NextRequest) {
    const body = await request.text();
    const headersList = await headers();
    const signature = headersList.get("Stripe-Signature") as string;

    let event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (err: any) {
        console.error(`Webhook Signature Verification Failed: ${err.message}`);
        return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
    }

    const session = event.data.object as any;

    if (event.type === "checkout.session.completed") {
        const metadata = session.metadata;
        const tenantId = metadata.tenantId;
        const customerEmail = metadata.customerEmail;
        const customerName = metadata.customerName;
        const items = JSON.parse(metadata.items);

        try {
            // Idempotency: Stripe retries webhooks, so bail out if we already
            // created an order for this checkout session.
            const existing = await prisma.order.findUnique({
                where: { stripeSessionId: session.id },
                select: { id: true },
            });
            if (existing) {
                console.log(`[Stripe Webhook] Session ${session.id} already processed, skipping.`);
                return NextResponse.json({ received: true });
            }

            // Normalize email
            const normalizedEmail = customerEmail.toLowerCase().trim();

            // Create or update customer
            const customer = await prisma.customer.upsert({
                where: {
                    tenantId_email: {
                        tenantId,
                        email: normalizedEmail,
                    }
                },
                update: {
                    name: customerName || undefined,
                },
                create: {
                    tenantId,
                    email: normalizedEmail,
                    name: customerName || "Guest",
                },
            });

            // Create or find shipping address
            let shippingAddress = await prisma.address.findFirst({
                where: { customerId: customer.id, isDefault: true }
            });

            if (!shippingAddress) {
                // Create a default address from Stripe session if available
                shippingAddress = await prisma.address.create({
                    data: {
                        customerId: customer.id,
                        fullName: customerName || "Guest",
                        phone: metadata.customerPhone || "",
                        address1: session.customer_details?.address?.line1 || "Pending",
                        address2: session.customer_details?.address?.line2 || "",
                        city: session.customer_details?.address?.city || "Pending",
                        state: session.customer_details?.address?.state || "Pending",
                        zipCode: session.customer_details?.address?.postal_code || "000000",
                        country: session.customer_details?.address?.country || "India",
                        isDefault: true,
                    }
                });
            }

            // Create order
            const order = await prisma.order.create({
                data: {
                    orderNumber: `ORD-${Date.now()}`,
                    stripeSessionId: session.id,
                    tenantId,
                    customerId: customer.id,
                    shippingAddressId: shippingAddress.id,
                    status: "CONFIRMED", // Order confirmed after successful payment
                    total: session.amount_total / 100,
                    subtotal: session.amount_total / 100,
                    paymentMethod: "STRIPE",
                    paymentStatus: "PAID",
                    items: {
                        create: items.map((item: any) => ({
                            productId: item.productId,
                            productName: item.name,
                            quantity: item.quantity,
                            price: item.price,
                            total: item.price * item.quantity,
                        })),
                    },
                },
            });

            // Reduce stock for each product, but only for products that track
            // inventory and only when enough stock remains (avoids negative stock).
            for (const item of items) {
                await prisma.product.updateMany({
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
            }

            console.log(`✅ [Stripe Webhook] Order ${order.orderNumber} created and paid.`);
        } catch (error: any) {
            console.error("Error creating order from webhook:", error);
            return NextResponse.json({ error: "Order creation failed" }, { status: 500 });
        }
    }

    return NextResponse.json({ received: true });
}
