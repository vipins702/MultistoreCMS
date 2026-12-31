import { Metadata } from "next";
import Link from "next/link";
import LegalPage, { Section } from "@/components/legal/LegalPage";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
    title: "About | StoreFleet",
    description: "StoreFleet helps small sellers turn their Instagram page into an online store that takes orders.",
};

export default function AboutPage() {
    return (
        <LegalPage
            title="About StoreFleet"
            showUpdated={false}
            intro="StoreFleet helps small sellers, like home bakers and jewellers who sell on Instagram, get their own online store that takes orders and payments."
        >
            <Section title="What we do">
                <p>
                    Many small businesses sell through Instagram and WhatsApp messages today. StoreFleet gives them a
                    simple store page with their products, a cart and a checkout, so buyers can order without long chats.
                </p>
                <p>
                    Each seller runs their own store on StoreFleet. The seller is responsible for the products they list,
                    their prices, delivery and any refunds to their buyers.
                </p>
            </Section>
            <Section title="Who runs StoreFleet">
                <p>StoreFleet is operated by {siteConfig.businessName}.</p>
                <p>Address: {siteConfig.address}</p>
            </Section>
            <Section title="Get in touch">
                <p>
                    Questions or feedback? Visit our <Link href="/contact" className="text-indigo-300 underline">contact page</Link>.
                </p>
            </Section>
        </LegalPage>
    );
}
