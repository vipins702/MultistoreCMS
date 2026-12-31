import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import ThemeRenderer from "./ThemeRenderer";
import { fallbackThemeRecord } from "@/lib/builtin-themes";

export const dynamic = "force-dynamic";

interface StorePageProps {
    params: Promise<{ slug: string }>;
}

export default async function StorePage({ params }: StorePageProps) {
    const { slug } = await params;

    // Find tenant by slug
    const tenant = await prisma.tenant.findUnique({
        where: { slug, isActive: true },
    });

    if (!tenant) {
        return notFound();
    }

    // Get products for the store
    const products = await prisma.product.findMany({
        where: { tenantId: tenant.id, isActive: true, status: "published" },
        include: { images: true, category: true },
        orderBy: { createdAt: "desc" },
    });

    // Get categories
    const categories = await prisma.category.findMany({
        where: { tenantId: tenant.id, isActive: true },
        orderBy: { displayOrder: 'asc' }
    });

    // Get active theme
    const activeTenantTheme = await prisma.tenantTheme.findFirst({
        where: { tenantId: tenant.id, isActive: true },
        include: { theme: true }
    });

    // Get navigation menus
    let navigationMenus: any[] = [];
    if (prisma.navigationMenu) {
        navigationMenus = await prisma.navigationMenu.findMany({
            where: { tenantId: tenant.id, isActive: true }
        });
    } else {
        console.warn("Prisma navigationMenu model is not available. Please restart the dev server.");
    }


    // Use the store's theme, or the built-in starter theme so a new store never
    // opens on an empty page.
    const theme = activeTenantTheme?.theme || fallbackThemeRecord();

    if (!theme) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-4">No Theme Found</h1>
                    <p className="text-gray-600">Please configure a theme for this store.</p>
                </div>
            </div>
        );
    }

    return (
        <ThemeRenderer
            tenant={tenant}
            theme={theme}
            products={products}
            categories={categories}
            navigationMenus={navigationMenus}
            customConfig={activeTenantTheme?.customConfig}
        />

    );
}
