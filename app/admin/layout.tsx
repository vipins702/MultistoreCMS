import { ReactNode } from "react";
import prisma from "@/lib/prisma";
import AdminLayoutClient from "./AdminLayoutClient";
import { TenantProvider } from "@/contexts/TenantContext";
import AuthProvider from "@/components/AuthProvider";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

interface AdminLayoutProps {
    children: ReactNode;
}

export default async function AdminLayout({ children }: AdminLayoutProps) {
    const session = await getServerSession(authOptions);
    const userRole = (session?.user as any)?.role;
    const userTenantId = (session?.user as any)?.tenantId;

    // Only signed-in CMS admins may see the dashboard. middleware.ts also
    // guards these routes; this is a second check in case it is bypassed.
    if (!session?.user || (userRole !== "SUPER_ADMIN" && userRole !== "TENANT_ADMIN")) {
        redirect("/login?callbackUrl=/admin");
    }

    // A tenant admin without a tenant must never fall through to an unfiltered
    // query (Prisma ignores `id: undefined`, which would list every store).
    const canListTenants = userRole === "SUPER_ADMIN" || Boolean(userTenantId);

    // Fetch all tenants (Filtered by role) with a timeout/safety
    let allTenants: any[] = [];
    try {
        if (!canListTenants) throw new Error("Tenant admin has no tenant");
        const fetchPromise = prisma.tenant.findMany({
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

        // 8 second timeout to prevent SSR hang
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Database timeout")), 8000)
        );

        allTenants = await Promise.race([fetchPromise, timeoutPromise]) as any[];
    } catch (error) {
        console.error("AdminLayout: Failed to fetch tenants:", error);
    }

    return (
        <AuthProvider session={session}>
            <TenantProvider initialTenants={allTenants}>
                <AdminLayoutClient allTenants={allTenants}>
                    {children}
                </AdminLayoutClient>
            </TenantProvider>
        </AuthProvider>
    );
}
