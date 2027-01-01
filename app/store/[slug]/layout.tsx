import { CartProvider } from "@/contexts/CartContext";
import { CustomerSessionProvider } from "@/contexts/CustomerSessionContext";
import prisma from "@/lib/prisma";
import { toWhatsAppNumber } from "@/lib/whatsapp";
import { WhatsAppFloatingButton } from "@/components/storefront/WhatsAppButton";
import { InstagramSyncPing } from "@/components/storefront/InstagramSyncPing";

export default async function StoreLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: { slug: string } | Promise<{ slug: string }>;
}) {
    const { slug } = await Promise.resolve(params);
    const tenant = await prisma.tenant
        .findUnique({ where: { slug }, select: { name: true, phone: true } })
        .catch(() => null);
    const whatsappNumber = toWhatsAppNumber(tenant?.phone);

    return (
        <CustomerSessionProvider>
            <CartProvider>
                {children}
                {tenant && <InstagramSyncPing slug={slug} />}
                {tenant && <WhatsAppFloatingButton number={whatsappNumber} storeName={tenant.name} />}
            </CartProvider>
        </CustomerSessionProvider>
    );
}
