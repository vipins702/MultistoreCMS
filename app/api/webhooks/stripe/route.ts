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

            // Create order
            const order = await prisma.order.create({
                data: {
                    orderNumber: `ORD-${Date.now()}`,
                    tenantId,
                    customerId: customer.id,
                    status: "PAID", // Webhook from Stripe means it's paid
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

            // Reduce stock for each product
            for (const item of items) {
                await prisma.product.update({
                    where: { id: item.productId },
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

export const config = {
    api: {
        bodyParser: false,
    },
};
