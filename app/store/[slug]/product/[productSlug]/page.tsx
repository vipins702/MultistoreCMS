export const dynamic = "force-dynamic";

import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import ProductDetailClient from "./ProductDetailClient";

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

    return (
        <ProductDetailClient
            product={product}
            tenant={tenant}
            relatedProducts={relatedProducts}
        />
    );
}
