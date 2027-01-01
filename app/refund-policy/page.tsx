import { Metadata } from "next";
import LegalPage, { Section } from "@/components/legal/LegalPage";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
    title: "Refund and Cancellation Policy | StoreFleet",
    description: "How cancellations and refunds work on StoreFleet stores and plans.",
};

// DRAFT: review with a legal advisor before relying on it.
export default function RefundPolicyPage() {
    return (
        <LegalPage
            title="Refund and Cancellation Policy"
            intro="This policy covers orders placed on stores built with StoreFleet, and payments for StoreFleet plans."
        >
            <Section title="Orders from a store">
                <p>Each store is run by its own seller, who sets their return and refund rules. Many products, such as made-to-order cakes or personalised jewellery, may not be returnable once made. Check the store&apos;s policy before ordering.</p>
                <p>To cancel an order or ask for a refund, contact the seller using the details on their store. If an order is cancelled before it is prepared or shipped, the seller should refund the amount paid.</p>
            </Section>
            <Section title="How refunds are paid">
                <p>Refunds for online payments go back to the original payment method (UPI, card or bank account) through the payment gateway. Once the seller approves a refund, it usually reaches you in 5 to 7 working days, depending on your bank.</p>
                <p>Cash on delivery orders are refunded by the seller directly, for example by UPI or bank transfer.</p>
            </Section>
            <Section title="Damaged or wrong items">
                <p>If you receive a damaged or wrong item, contact the seller within 48 hours of delivery with photos, so they can arrange a replacement or refund.</p>
            </Section>
            <Section title="StoreFleet plans">
                <p>You can cancel a paid plan at any time, and it will not renew after the current billing period. Plan fees already paid are not refunded, except where the law requires it or a charge was made by mistake.</p>
            </Section>
            <Section title="Need help?">
                <p>If you cannot reach a seller about a refund, write to {siteConfig.supportEmail} with your order number and we will help.</p>
            </Section>
        </LegalPage>
    );
}
