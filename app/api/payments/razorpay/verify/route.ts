import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { fetchRazorpayOrder, getRazorpayCredentials, isValidPaymentSignature, markOrderPaid } from "@/lib/razorpay";

/**
 * Called by the checkout page after Razorpay Checkout reports success.
 * The order is marked paid only if Razorpay's signature checks out and the
 * Razorpay order matches ours. The webhook does the same as a backup.
 */
export async function POST(request: NextRequest) {
    try {
        const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json();
        if (!orderId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return NextResponse.json({ error: "Missing payment details" }, { status: 400 });
        }

        const order = await prisma.order.findUnique({ where: { id: orderId }, select: { id: true, tenantId: true } });
        if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

        const creds = await getRazorpayCredentials(order.tenantId);
        if (!creds) return NextResponse.json({ error: "Online payment is not set up for this store" }, { status: 400 });

        if (!isValidPaymentSignature(creds, razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
            return NextResponse.json({ error: "Payment could not be verified" }, { status: 400 });
        }

        const rzpOrder = await fetchRazorpayOrder(creds, razorpay_order_id);
        const updated = await markOrderPaid({
            tenantId: order.tenantId,
            orderId: order.id,
            razorpayOrder: rzpOrder,
            razorpayPaymentId: razorpay_payment_id,
        });

        return NextResponse.json({ success: true, paymentStatus: updated.paymentStatus, orderNumber: updated.orderNumber });
    } catch (error: any) {
        console.error("Razorpay verify error:", error);
        return NextResponse.json({ error: error.message || "Payment could not be verified" }, { status: 400 });
    }
}
