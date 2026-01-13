"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface TenantContextType {
    selectedTenantId: string | null;
    setSelectedTenantId: (id: string | null) => void;
    allTenants: any[];
    setAllTenants: (tenants: any[]) => void;
}

const TenantContext = createContext<TenantContextType | undefined>(undefined);

export function TenantProvider({ children, initialTenants }: { children: ReactNode; initialTenants: any[] }) {
    const [selectedTenantId, setSelectedTenantId] = useState<string | null>(
        initialTenants[0]?.id || null
    );
    const [allTenants, setAllTenants] = useState(initialTenants);

    return (
        <TenantContext.Provider
            value={{
                selectedTenantId,
                setSelectedTenantId,
                allTenants,
                setAllTenants,
            }}
        >
            {children}
        </TenantContext.Provider>
    );
}

export function useTenant() {
    const context = useContext(TenantContext);
    if (!context) {
        throw new Error("useTenant must be used within TenantProvider");
    }
    return context;
}
