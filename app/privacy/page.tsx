import { Metadata } from "next";
import LegalPage, { Section } from "@/components/legal/LegalPage";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
    title: "Privacy Policy | StoreFleet",
    description: "How StoreFleet collects, uses and protects personal information.",
};

// DRAFT: review with a legal advisor before relying on it.
export default function PrivacyPage() {
    return (
        <LegalPage
            title="Privacy Policy"
            intro={`This policy explains what personal information ${siteConfig.brand} (operated by ${siteConfig.businessName}) collects, why, and the choices you have. It applies to sellers who create stores and to buyers who shop on those stores.`}
        >
            <Section title="Information we collect">
                <p><strong className="text-slate-200">Sellers:</strong> name, email address, phone or WhatsApp number, store name and details, products, and the payment gateway details you choose to connect.</p>
                <p><strong className="text-slate-200">Buyers:</strong> name, email address, phone number, delivery address and order details you enter at checkout.</p>
                <p><strong className="text-slate-200">Automatically:</strong> basic device and usage data such as pages visited, browser type and IP address, used to keep the service secure and working.</p>
            </Section>
            <Section title="How we use it">
                <p>To create and run stores, process and deliver orders, send order updates, provide support, prevent fraud and misuse, and improve the service. We do not sell personal information.</p>
            </Section>
            <Section title="Payments">
                <p>Online payments are processed by payment gateways such as Razorpay. Card and UPI details are entered on the gateway&apos;s secure page and are not stored by {siteConfig.brand}. The gateway&apos;s own privacy policy applies to that information.</p>
            </Section>
            <Section title="Sharing">
                <p>When a buyer places an order, their order and delivery details are shared with the seller of that store so the seller can fulfil it. We also share information with service providers who help us run the service (for example hosting, email and payment providers), and when the law requires it.</p>
            </Section>
            <Section title="Storage and security">
                <p>We store data with reputable cloud providers and use measures such as encrypted connections and encrypted storage of payment keys. No system is completely secure, so please keep your password private.</p>
            </Section>
            <Section title="How long we keep it">
                <p>We keep information for as long as an account or store is active, and afterwards for as long as needed to meet legal, tax and accounting duties.</p>
            </Section>
            <Section title="Your choices">
                <p>You can ask to see, correct or delete your personal information by writing to {siteConfig.supportEmail}. Sellers can edit most store details in their dashboard.</p>
            </Section>
            <Section title="Cookies">
                <p>We use cookies that are needed to sign you in, keep your cart and keep the service secure, and basic analytics to understand how the site is used.</p>
            </Section>
            <Section title="Children">
                <p>The service is not meant for children under 18 to use on their own.</p>
            </Section>
            <Section title="Grievance officer">
                <p>If you have a concern about your data, contact our grievance officer, {siteConfig.grievanceOfficer}, at {siteConfig.supportEmail}. Address: {siteConfig.address}.</p>
            </Section>
            <Section title="Changes">
                <p>We may update this policy. The date at the top shows when it last changed.</p>
            </Section>
        </LegalPage>
    );
}
