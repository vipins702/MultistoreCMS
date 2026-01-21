import { ReactNode } from "react";
import prisma from "@/lib/prisma";
import AdminLayoutClient from "./AdminLayoutClient";
import { TenantProvider } from "@/contexts/TenantContext";
import AuthProvider from "@/components/AuthProvider";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

interface AdminLayoutProps {
    children: ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
    const session = await getServerSession(authOptions);
    const userRole = (session?.user as any)?.role;
    const userTenantId = (session?.user as any)?.tenantId;

    // Fetch all tenants (Filtered by role)
    const allTenants = await prisma.tenant.findMany({
        where: {
            isActive: true,
            ...(userRole !== 'SUPER_ADMIN' && { id: userTenantId })
        },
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
