import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { createRazorpayOrder, getRazorpayCredentials, toPaise } from "@/lib/razorpay";

/**
 * Start an online payment for an order that was placed with "Pay online".
 * Returns what Razorpay Checkout needs in the browser (never the secret).
 */
export async function POST(request: NextRequest) {
    try {
        const { orderId } = await request.json();
        if (!orderId || typeof orderId !== "string") {
            return NextResponse.json({ error: "orderId is required" }, { status: 400 });
        }

        const order = await prisma.order.findUnique({
            where: { id: orderId },
            include: { tenant: { select: { id: true, name: true, logo: true } }, customer: true },
        });
        if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
        if (order.paymentStatus === "PAID") {
            return NextResponse.json({ error: "This order is already paid" }, { status: 409 });
        }
        if (order.paymentMethod !== "RAZORPAY") {
            return NextResponse.json({ error: "This order is not set up for online payment" }, { status: 400 });
        }

        const creds = await getRazorpayCredentials(order.tenantId);
        if (!creds) {
            return NextResponse.json({ error: "Online payment is not available for this store right now" }, { status: 400 });
        }

        const rzpOrder = await createRazorpayOrder(creds, {
            amountPaise: toPaise(order.total),
            receipt: order.orderNumber,
            orderId: order.id,
            tenantId: order.tenantId,
        });

        return NextResponse.json({
            keyId: creds.keyId,
            razorpayOrderId: rzpOrder.id,
            amount: rzpOrder.amount,
            currency: rzpOrder.currency,
            storeName: order.tenant.name,
            storeLogo: order.tenant.logo,
            orderNumber: order.orderNumber,
            prefill: {
                name: order.customer?.name || "",
                email: order.customer?.email || "",
                contact: order.customer?.phone || "",
            },
        });
    } catch (error: any) {
        console.error("Razorpay order error:", error);
        return NextResponse.json({ error: error.message || "Could not start the payment" }, { status: 500 });
    }
}
