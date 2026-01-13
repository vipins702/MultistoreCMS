"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function OldCheckoutRedirect() {
    const router = useRouter();

    useEffect(() => {
        // Try to get the latest tenant and redirect
        const redirectToTenantCheckout = async () => {
            try {
                const res = await fetch("/api/tenants/latest");
                const data = await res.json();
                if (data.tenant?.slug) {
                    router.replace(`/store/${data.tenant.slug}/checkout`);
                } else {
                    // Fallback to home if no tenant found
                    router.replace("/");
                }
            } catch (error) {
                console.error("Error redirecting:", error);
                router.replace("/");
            }
        };
        redirectToTenantCheckout();
    }, [router]);

    return (
        <div className="min-h-screen bg-white flex items-center justify-center">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                <p className="text-gray-600">Redirecting to checkout...</p>
            </div>
        </div>
    );
}
