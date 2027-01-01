import crypto from "crypto";
import prisma from "@/lib/prisma";
import { openSecret } from "@/lib/secret-box";
import { readConfigWithSecrets } from "@/lib/payment-methods";

/**
 * Razorpay for each seller's own account. The seller pastes their Key ID,
 * Key Secret and Webhook Secret in Settings > Payments; the secrets are
 * stored encrypted (see lib/secret-box.ts). Nothing here reads keys from code.
 *
 * Talks to Razorpay's REST API with fetch, so no SDK is needed.
 */
const API = "https://api.razorpay.com/v1";

export interface RazorpayCredentials {
    keyId: string;
    keySecret: string;
    webhookSecret: string | null;
}

export async function getRazorpayCredentials(tenantId: string): Promise<RazorpayCredentials | null> {
    const row = await prisma.paymentMethod.findUnique({
        where: { tenantId_provider: { tenantId, provider: "razorpay" } },
    });
    if (!row || !row.isEnabled || !row.publicKey || !row.apiKey) return null;
    const keySecret = openSecret(row.apiKey);
    if (!keySecret) return null;
    const config = readConfigWithSecrets(row.config);
    return { keyId: row.publicKey, keySecret, webhookSecret: config.webhookSecret || null };
}

async function razorpayFetch(creds: RazorpayCredentials, path: string, init?: RequestInit) {
    const auth = Buffer.from(`${creds.keyId}:${creds.keySecret}`).toString("base64");
    const res = await fetch(`${API}${path}`, {
        ...init,
        headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json", ...(init?.headers || {}) },
        cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        const message = data?.error?.description || `Razorpay request failed (${res.status})`;
        throw new Error(message);
    }
    return data;
}

/** Amounts are stored in rupees; Razorpay wants paise. */
export const toPaise = (rupees: number) => Math.round(rupees * 100);

export async function createRazorpayOrder(
    creds: RazorpayCredentials,
    params: { amountPaise: number; receipt: string; orderId: string; tenantId: string }
) {
    return razorpayFetch(creds, "/orders", {
        method: "POST",
        body: JSON.stringify({
            amount: params.amountPaise,
            currency: "INR",
            receipt: params.receipt.slice(0, 40),
            notes: { orderId: params.orderId, tenantId: params.tenantId },
        }),
    });
}

export async function fetchRazorpayOrder(creds: RazorpayCredentials, razorpayOrderId: string) {
    return razorpayFetch(creds, `/orders/${encodeURIComponent(razorpayOrderId)}`);
}

function safeEqualHex(a: string, b: string) {
    const ab = Buffer.from(a, "utf8");
    const bb = Buffer.from(b, "utf8");
    return ab.length === bb.length && crypto.timingSafeEqual(ab, bb);
}

/** Signature Razorpay Checkout returns after a successful payment. */
export function isValidPaymentSignature(
    creds: RazorpayCredentials,
    razorpayOrderId: string,
    razorpayPaymentId: string,
    signature: string
) {
    const expected = crypto
        .createHmac("sha256", creds.keySecret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest("hex");
    return safeEqualHex(expected, signature || "");
}

/** Signature on webhook calls (X-Razorpay-Signature header). */
export function isValidWebhookSignature(webhookSecret: string, rawBody: string, signature: string) {
    const expected = crypto.createHmac("sha256", webhookSecret).update(rawBody).digest("hex");
    return safeEqualHex(expected, signature || "");
}

/**
 * Mark our order paid after checking that the Razorpay order really belongs
 * to it and covers the full amount. Safe to call more than once.
 */
export async function markOrderPaid(params: {
    tenantId: string;
    orderId: string;
    razorpayOrder: any;
    razorpayPaymentId: string;
}) {
    const { tenantId, orderId, razorpayOrder, razorpayPaymentId } = params;
    const order = await prisma.order.findFirst({ where: { id: orderId, tenantId } });
    if (!order) throw new Error("Order not found");
    if (razorpayOrder?.notes?.orderId !== order.id) throw new Error("Payment does not belong to this order");
    if (Number(razorpayOrder.amount) !== toPaise(order.total)) throw new Error("Payment amount does not match the order");
    if (order.paymentStatus === "PAID") return order;

    const paymentNote = `Razorpay payment ${razorpayPaymentId}`;
    return prisma.order.update({
        where: { id: order.id },
        data: {
            paymentStatus: "PAID",
            status: order.status === "PENDING" ? "CONFIRMED" : order.status,
            paymentMethod: "RAZORPAY",
            notes: order.notes ? `${order.notes}\n${paymentNote}` : paymentNote,
        },
    });
}
