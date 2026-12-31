import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { fetchRazorpayOrder, getRazorpayCredentials, isValidWebhookSignature, markOrderPaid } from "@/lib/razorpay";

export const dynamic = "force-dynamic";

/**
 * Razorpay webhook for one store. The seller adds this URL in their Razorpay
 * dashboard (Settings > Webhooks) with the events payment.captured,
 * order.paid and payment.failed, and pastes the same webhook secret in
 * StoreFleet's payment settings.
 */
export async function POST(request: NextRequest, props: { params: Promise<{ tenantId: string }> }) {
    const { tenantId } = await props.params;
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature") || "";

    const creds = await getRazorpayCredentials(tenantId);
    if (!creds || !creds.webhookSecret) {
        return NextResponse.json({ error: "Webhook not configured" }, { status: 400 });
    }
    if (!isValidWebhookSignature(creds.webhookSecret, rawBody, signature)) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    let event: any;
    try {
        event = JSON.parse(rawBody);
    } catch {
        return NextResponse.json({ error: "Invalid body" }, { status: 400 });
    }

    try {
        const payment = event?.payload?.payment?.entity;
        let rzpOrder = event?.payload?.order?.entity;
        if (!rzpOrder && payment?.order_id) {
            rzpOrder = await fetchRazorpayOrder(creds, payment.order_id);
        }
        const orderId = rzpOrder?.notes?.orderId;

        if (orderId && (event.event === "payment.captured" || event.event === "order.paid")) {
            await markOrderPaid({ tenantId, orderId, razorpayOrder: rzpOrder, razorpayPaymentId: payment?.id || "unknown" });
        } else if (orderId && event.event === "payment.failed") {
            // Only note the failure; the buyer can still retry and pay.
            const order = await prisma.order.findFirst({ where: { id: orderId, tenantId } });
            if (order && order.paymentStatus === "PENDING") {
                const note = `Razorpay payment failed${payment?.error_description ? `: ${payment.error_description}` : ""}`;
                await prisma.order.update({
                    where: { id: order.id },
                    data: { notes: order.notes ? `${order.notes}\n${note}` : note },
                });
            }
        }
    } catch (error: any) {
        console.error("Razorpay webhook error:", error);
        // Return 200 for events we cannot match so Razorpay does not retry forever.
        return NextResponse.json({ received: true, error: error.message });
    }

    return NextResponse.json({ received: true });
}
