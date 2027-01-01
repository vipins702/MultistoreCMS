import { Metadata } from "next";
import LegalPage, { Section } from "@/components/legal/LegalPage";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
    title: "Terms of Service | StoreFleet",
    description: "The terms for using StoreFleet as a seller or a buyer.",
};

// DRAFT: review with a legal advisor before relying on it.
export default function TermsPage() {
    return (
        <LegalPage
            title="Terms of Service"
            intro={`These terms apply when you use ${siteConfig.brand}, operated by ${siteConfig.businessName}, whether you create a store (a "seller") or buy from a store (a "buyer"). By using the service you agree to them.`}
        >
            <Section title="The service">
                <p>{siteConfig.brand} provides software that lets sellers create an online store, list products and receive orders and payments. {siteConfig.brand} is not the seller of the products listed on stores.</p>
            </Section>
            <Section title="Seller accounts">
                <p>Sellers must give accurate details, keep their login private and be at least 18 years old. Sellers are responsible for everything done through their account.</p>
            </Section>
            <Section title="What sellers are responsible for">
                <p>Each seller is responsible for their products, descriptions, prices, taxes (including GST where it applies), licences (for example FSSAI registration for food), delivery, customer service, returns and refunds.</p>
                <p>Sellers must not list illegal, counterfeit, unsafe or misleading products, or use the service for fraud.</p>
            </Section>
            <Section title="Payments">
                <p>Online payments go to the seller through the payment gateway the seller connects, such as Razorpay. The gateway&apos;s terms and fees apply. Cash on delivery orders are collected by the seller.</p>
            </Section>
            <Section title="Plans and fees">
                <p>Some features may be offered on paid plans. Prices and what each plan includes are shown before you choose a plan. Fees already paid are not refundable unless the law requires it or we say otherwise.</p>
            </Section>
            <Section title="Buyers">
                <p>When you place an order on a store, your contract for the products is with that store&apos;s seller. Please check the seller&apos;s details, prices and policies before you order.</p>
            </Section>
            <Section title="Content">
                <p>Sellers keep ownership of the content they upload and allow {siteConfig.brand} to host and display it to run their store.</p>
            </Section>
            <Section title="Suspension">
                <p>We may suspend or remove a store or account that breaks these terms or the law, or that puts buyers or the service at risk.</p>
            </Section>
            <Section title="Limitation of liability">
                <p>The service is provided as it is. To the extent the law allows, {siteConfig.brand} is not liable for indirect losses, or for products, delivery or payments that are the seller&apos;s responsibility.</p>
            </Section>
            <Section title="Governing law">
                <p>These terms are governed by the laws of India. Courts in {siteConfig.jurisdictionCity} have jurisdiction.</p>
            </Section>
            <Section title="Contact">
                <p>Questions about these terms: {siteConfig.supportEmail}.</p>
            </Section>
        </LegalPage>
    );
}
