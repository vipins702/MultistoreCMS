export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import ProductDetailClient from "./ProductDetailClient";
import StoreProductDetail from "./StoreProductDetail";
import { fallbackThemeRecord, getBuiltinTheme } from "@/lib/builtin-theme-configs";

interface ProductPageProps {
    params: Promise<{ slug: string; productSlug: string }>;
}

export default async function ProductPage({ params }: ProductPageProps) {
    const { slug, productSlug } = await params;

    // Get tenant
    const tenant = await prisma.tenant.findUnique({
        where: { slug, isActive: true }
    });

    if (!tenant) {
        return notFound();
    }

    // Get product with all details
    const product = await prisma.product.findFirst({
        where: {
            tenantId: tenant.id,
            slug: productSlug,
            isActive: true,
        },
        include: {
            images: { orderBy: { position: 'asc' } },
            category: true,
            variants: true,
        },
    });

    if (!product) {
        return notFound();
    }

    // Get related products (same category)
    const relatedProducts = await prisma.product.findMany({
        where: {
            tenantId: tenant.id,
            categoryId: product.categoryId,
            isActive: true,
            id: { not: product.id }
        },
        include: {
            images: { orderBy: { position: 'asc' }, take: 1 }
        },
        take: 4
    });

    // The healthcare theme keeps its own product page; every other theme uses
    // a simple page in the store's own colours and fonts.
    const activeTenantTheme = await prisma.tenantTheme.findFirst({
        where: { tenantId: tenant.id, isActive: true },
        include: { theme: true },
    });
    const theme = activeTenantTheme?.theme || fallbackThemeRecord();
    if (!theme.slug.includes("healthcare")) {
        let config: any = {};
        try {
            const base: any = getBuiltinTheme(theme.slug)?.config || JSON.parse(theme.configJson || "{}");
            const overrides = activeTenantTheme?.customConfig ? JSON.parse(activeTenantTheme.customConfig) : {};
            config = { colors: { ...(base.colors || {}), ...(overrides.colors || {}) }, fonts: { ...(base.fonts || {}), ...(overrides.fonts || {}) } };
        } catch {
            config = { colors: {}, fonts: {} };
        }
        return (
            <StoreProductDetail
                product={product}
                tenant={tenant}
                relatedProducts={relatedProducts}
                colors={config.colors || {}}
                fonts={config.fonts || {}}
                variant={theme.slug === "jewellery" ? "jewellery" : theme.slug === "bakery" ? "bakery" : undefined}
            />
        );
    }

    return (
        <ProductDetailClient
            product={product}
            tenant={tenant}
            relatedProducts={relatedProducts}
        />
    );
}
