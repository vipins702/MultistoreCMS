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
    console.log("AdminLayout rendering...");
    const session = await getServerSession(authOptions);
    const userRole = (session?.user as any)?.role;
    const userTenantId = (session?.user as any)?.tenantId;

    console.log("AdminLayout session data:", { userRole, userTenantId });

    // Fetch all tenants (Filtered by role) with a timeout/safety
    let allTenants: any[] = [];
    try {
        console.log("AdminLayout: Fetching tenants...");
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
        console.log(`AdminLayout: Fetched ${allTenants.length} tenants successfully.`);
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
