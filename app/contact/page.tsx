import { Metadata } from "next";
import LegalPage, { Section } from "@/components/legal/LegalPage";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
    title: "Contact | StoreFleet",
    description: "How to reach the StoreFleet team.",
};

export default function ContactPage() {
    const emailIsSet = !siteConfig.supportEmail.startsWith("[");
    return (
        <LegalPage
            title="Contact us"
            showUpdated={false}
            intro="We usually reply within one or two working days."
        >
            <Section title="Support">
                <p>
                    Email:{" "}
                    {emailIsSet ? (
                        <a href={`mailto:${siteConfig.supportEmail}`} className="text-indigo-300 underline">
                            {siteConfig.supportEmail}
                        </a>
                    ) : (
                        siteConfig.supportEmail
                    )}
                </p>
                <p>Phone / WhatsApp: {siteConfig.supportPhone}</p>
            </Section>
            <Section title="Business address">
                <p>{siteConfig.businessName}</p>
                <p>{siteConfig.address}</p>
            </Section>
            <Section title="Questions about an order">
                <p>
                    Orders placed on a store are fulfilled by that store&apos;s seller. For questions about delivery,
                    a product or a refund, please contact the seller first using the details on their store. If you
                    cannot reach the seller, write to us and we will help.
                </p>
            </Section>
            <Section title="Grievance officer">
                <p>Name: {siteConfig.grievanceOfficer}</p>
                <p>Email: {siteConfig.supportEmail}</p>
            </Section>
        </LegalPage>
    );
}
