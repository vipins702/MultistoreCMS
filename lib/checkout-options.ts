import prisma from "@/lib/prisma";

/**
 * Which ways a buyer can pay at a store's checkout. Only public information
 * (never secrets) is returned, so this is safe to send to the browser.
 */
export interface CheckoutOptions {
    cod: boolean;
    razorpay: { keyId: string } | null;
}

export async function getCheckoutOptions(tenantId: string): Promise<CheckoutOptions> {
    const rows = await prisma.paymentMethod.findMany({
        where: { tenantId, provider: { in: ["cod", "razorpay"] } },
        select: { provider: true, isEnabled: true, publicKey: true, apiKey: true },
    });
    const cod = rows.find((r) => r.provider === "cod");
    const rzp = rows.find((r) => r.provider === "razorpay");
    return {
        // Cash on delivery stays on for stores that never touched payment settings.
        cod: cod ? cod.isEnabled : true,
        razorpay: rzp && rzp.isEnabled && rzp.publicKey && rzp.apiKey ? { keyId: rzp.publicKey } : null,
    };
}
