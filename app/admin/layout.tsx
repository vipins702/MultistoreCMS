import { ReactNode } from "react";
import prisma from "@/lib/prisma";
import AdminLayoutClient from "./AdminLayoutClient";
import { TenantProvider } from "@/contexts/TenantContext";
import AuthProvider from "@/components/AuthProvider";

export const dynamic = "force-dynamic";

interface AdminLayoutProps {
    children: ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
    // Fetch all tenants
    const allTenants = await prisma.tenant.findMany({
        where: { isActive: true },
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            name: true,
            slug: true,
            logo: true,
            primaryColor: true,
            email: true,
            phone: true,
            country: true,
            timezone: true,
            businessType: true,
            plan: true,
            currency: true,
            language: true,
            adminTheme: true,
            adminPrimaryColor: true,
            adminFont: true,
            adminLogo: true,
        },
    });

    return (
        <AuthProvider>
            <TenantProvider initialTenants={allTenants}>
                <AdminLayoutClient allTenants={allTenants}>
                    {children}
                </AdminLayoutClient>
            </TenantProvider>
        </AuthProvider>
    );
}
