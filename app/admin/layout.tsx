import { ReactNode } from "react";
import prisma from "@/lib/prisma";
import AdminLayoutClient from "./AdminLayoutClient";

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
        },
    });

    return (
        <AdminLayoutClient allTenants={allTenants}>
            {children}
        </AdminLayoutClient>
    );
}
