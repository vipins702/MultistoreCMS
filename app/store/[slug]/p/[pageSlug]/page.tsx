export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import ThemeRenderer from "../../ThemeRenderer";

interface StorePageProps {
    params: Promise<{
        slug: string;
        pageSlug: string;
    }>;
}

export default async function StorePage({ params }: StorePageProps) {
    const { slug, pageSlug } = await params;

    // Fetch tenant and its active theme configuration
    const tenant = await prisma.tenant.findUnique({
        where: { slug },
        include: {
            themes: {
                where: { isActive: true },
                take: 1,
                include: {
                    theme: true
                }
            }
        }
    });

    if (!tenant) notFound();

    const page = await prisma.page.findUnique({
        where: {
            tenantId_slug: {
                tenantId: tenant.id,
                slug: pageSlug
            }
        }
    });

    if (!page || !page.isActive) notFound();

    // Parse page content
    let pageConfig: any = { sections: [] };
    try {
        pageConfig = typeof page.content === 'string'
            ? JSON.parse(page.content)
            : (page.content || { sections: [] });
    } catch (e) {
        console.error("Failed to parse page content", e);
    }

    // Get tenant theme config for branding (colors/fonts)
    const activeTenantTheme = tenant.themes[0];
    const baseTheme = activeTenantTheme?.theme;

    if (!baseTheme) notFound();

    const customConfig = activeTenantTheme?.customConfig
        ? JSON.parse(activeTenantTheme.customConfig)
        : {};

    // Merge page content into a temporary config for ThemeRenderer
    // We want the page to use the tenant's brand colors and fonts
    const themeWithPageContent = {
        ...baseTheme,
        configJson: JSON.stringify({
            ...customConfig,
            sections: pageConfig.sections || [],
            elements: pageConfig.elements || [],
            version: pageConfig.version || 1
        })
    };

    return (
        <ThemeRenderer
            tenant={tenant}
            theme={themeWithPageContent}
            products={[]}
            categories={[]}
            customConfig={{
                ...customConfig,
                sections: pageConfig.sections || [],
                elements: pageConfig.elements || [],
                version: pageConfig.version || 1
            }}
        />
    );

}
