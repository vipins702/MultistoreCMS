"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useParams } from "next/navigation";

interface CustomerSession {
    id: string;
    email: string;
    name: string | null;
    phone?: string | null;
    tenantId: string;
    tenantSlug: string;
}

interface CustomerSessionContextType {
    customer: CustomerSession | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
    loginWithGoogle: () => void;
    logout: () => Promise<void>;
    refreshSession: () => Promise<void>;
}

const CustomerSessionContext = createContext<CustomerSessionContextType | undefined>(undefined);

export function CustomerSessionProvider({ children }: { children: ReactNode }) {
    const params = useParams();
    const slug = params?.slug as string;
    const [customer, setCustomer] = useState<CustomerSession | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Check session on mount
    useEffect(() => {
        if (slug) {
            refreshSession();
        } else {
            setIsLoading(false);
        }
    }, [slug]);

    const refreshSession = async () => {
        try {
            setIsLoading(true);
            const res = await fetch(`/api/auth/customer/session?tenantSlug=${slug}`);
            const data = await res.json();

            if (data.success && data.customer) {
                setCustomer(data.customer);
            } else {
                setCustomer(null);
            }
        } catch (error) {
            console.error("Failed to refresh customer session:", error);
            setCustomer(null);
        } finally {
            setIsLoading(false);
        }
    };

    const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
        try {
            const res = await fetch("/api/auth/customer/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password, tenantSlug: slug }),
            });
            const data = await res.json();

            if (data.success) {
                await refreshSession();
                return { success: true };
            } else {
                return { success: false, error: data.error || "Login failed" };
            }
        } catch (error: any) {
            return { success: false, error: error.message || "Login failed" };
        }
    };

    const loginWithGoogle = () => {
        // Redirect to Google OAuth for customer
        window.location.href = `/api/auth/signin/google?callbackUrl=/store/${slug}&tenantSlug=${slug}`;
    };

    const logout = async () => {
        try {
            await fetch("/api/auth/customer/logout", { method: "POST" });
            setCustomer(null);
        } catch (error) {
            console.error("Logout failed:", error);
        }
    };

    return (
        <CustomerSessionContext.Provider
            value={{
                customer,
                isLoading,
                isAuthenticated: !!customer,
                login,
                loginWithGoogle,
                logout,
                refreshSession,
            }}
        >
            {children}
        </CustomerSessionContext.Provider>
    );
}

export function useCustomerSession() {
    const context = useContext(CustomerSessionContext);
    if (!context) {
        throw new Error("useCustomerSession must be used within CustomerSessionProvider");
    }
    return context;
}
