/**
 * "Order on WhatsApp" uses free wa.me links: they open WhatsApp with a
 * ready-made message to the seller. No Meta approval or API key is needed.
 *
 * The seller's number is the store's phone (set at onboarding or in
 * Settings > General).
 */

/** Turn a phone number as typed into the digits wa.me expects, or null. */
export function toWhatsAppNumber(phone: string | null | undefined): string | null {
    if (!phone) return null;
    let digits = phone.replace(/\D/g, "");
    if (digits.startsWith("00")) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
    if (digits.length === 10) digits = `91${digits}`; // Indian mobile number without country code
    return digits.length >= 11 && digits.length <= 15 ? digits : null;
}

export function whatsappLink(number: string, message: string): string {
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

const rupees = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export interface WhatsAppLine {
    name: string;
    variantName?: string;
    quantity: number;
    price: number;
}

export function cartMessage(params: { storeName: string; lines: WhatsAppLine[]; total: number; link?: string }) {
    const lines = params.lines.map(
        (l, i) => `${i + 1}. ${l.name}${l.variantName ? ` (${l.variantName})` : ""} x ${l.quantity} = ${rupees(l.price * l.quantity)}`
    );
    return [
        `Hi ${params.storeName}, I would like to order:`,
        ...lines,
        `Total: ${rupees(params.total)}`,
        params.link ? `\n${params.link}` : "",
    ]
        .filter(Boolean)
        .join("\n");
}

export function orderMessage(params: {
    storeName: string;
    orderNumber: string;
    total: number;
    paid: boolean;
    paymentMethod: string;
    customerName?: string;
}) {
    const payment = params.paid ? "Paid online" : params.paymentMethod === "COD" ? "Cash on delivery" : "Payment pending";
    return [
        `Hi ${params.storeName}, I just placed order ${params.orderNumber}.`,
        `Amount: ${rupees(params.total)} (${payment})`,
        params.customerName ? `Name: ${params.customerName}` : "",
    ]
        .filter(Boolean)
        .join("\n");
}
