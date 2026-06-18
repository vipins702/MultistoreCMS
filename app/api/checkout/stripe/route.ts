import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import prisma from "@/lib/prisma";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { items, tenantId, customerEmail, customerName } = body;

        if (!items || items.length === 0 || !tenantId) {
            return NextResponse.json(
                { error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Get tenant details for branding
        const tenant = await prisma.tenant.findUnique({
            where: { id: tenantId },
        });

        if (!tenant) {
            return NextResponse.json(
                { error: "Tenant not found" },
                { status: 404 }
            );
        }

        // SECURITY: never trust prices from the client. Re-fetch every product
        // from the DB (scoped to this tenant) and build the order from the
        // authoritative server-side price. The client may only choose product +
        // quantity.
        const requestedIds: string[] = items
            .map((i: any) => i.productId)
            .filter(Boolean);

        if (requestedIds.length !== items.length) {
            return NextResponse.json(
                { error: "Each cart item must include a productId" },
                { status: 400 }
            );
        }

        const products = await prisma.product.findMany({
            where: {
                id: { in: requestedIds },
                tenantId,
                isActive: true,
                status: "published",
            },
            include: { images: { where: { isPrimary: true }, take: 1 } },
        });

        const productById = new Map(products.map((p) => [p.id, p]));

        // Build trusted line items + a sanitized item list for the webhook.
        const line_items = [];
        const trustedItems = [];

        for (const item of items) {
            const product = productById.get(item.productId);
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

            const imageUrl = product.images[0]?.url;

            line_items.push({
                price_data: {
                    currency: "inr",
                    product_data: {
                        name: product.name,
                        description: product.shortDesc || "",
                        images: imageUrl ? [imageUrl] : [],
                    },
                    unit_amount: Math.round(product.price * 100), // server-trusted price
                },
                quantity,
            });

            trustedItems.push({
                productId: product.id,
                quantity,
                price: product.price,
                name: product.name,
            });
        }

        // Create Checkout Session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items,
            mode: 'payment',
            success_url: `${process.env.NEXTAUTH_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${process.env.NEXTAUTH_URL}/cart`,
            customer_email: customerEmail,
            metadata: {
                tenantId,
                customerEmail,
                customerName,
                // Store the server-validated items so the webhook reconstructs
                // the order from trusted data, not anything the client sent.
                items: JSON.stringify(trustedItems),
            },
        });

        return NextResponse.json({ url: session.url });
    } catch (error: any) {
        console.error("Stripe Checkout Error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to create checkout session" },
            { status: 500 }
        );
    }
}
