import { CartProvider } from "@/contexts/CartContext";
import { CustomerSessionProvider } from "@/contexts/CustomerSessionContext";

export default function StoreLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <CustomerSessionProvider>
            <CartProvider>{children}</CartProvider>
        </CustomerSessionProvider>
    );
}

