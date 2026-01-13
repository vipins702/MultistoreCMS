import prisma from "./prisma";

/**
 * Resolves a tenant based on the hostname.
 * In a real SaaS, you'd check the subdomain or custom domain.
 * For local dev, we'll check the slug or default to our seed tenant.
 */
export async function getTenantByHost(host: string | null) {
    if (!host) return null;

    // Simple resolution logic:
    // 1. Check if host matches a custom domain
    // 2. Check if host is a subdomain (e.g., freshmart.localhost:3000)
    // 3. For local dev, if it's just 'localhost', we return our default seed tenant

    if (host.includes("localhost")) {
        const slug = host.split(".")[0];
        if (slug !== "localhost") {
            return await prisma.tenant.findUnique({
                where: { slug },
                include: {
                    categories: {
                        where: { isActive: true },
                        orderBy: { displayOrder: "asc" },
                    },
                },
            });
        }

        // Default to the first tenant for simple localhost access
        return await prisma.tenant.findFirst({
            where: { isActive: true },
            include: {
                categories: {
                    where: { isActive: true },
                    orderBy: { displayOrder: "asc" },
                },
            },
        });
    }

    return await prisma.tenant.findFirst({
        where: { domain: host, isActive: true },
        include: {
            categories: {
                where: { isActive: true },
                orderBy: { displayOrder: "asc" },
            },
        },
    });
}

export async function getFeaturedProducts(tenantId: string) {
    return await prisma.product.findMany({
        where: {
            tenantId,
            status: "published",
            isActive: true,
            isFeatured: true,
        },
        include: {
            images: {
                where: { isPrimary: true },
            },
            category: true,
        },
        take: 8,
    });
}

export async function getDealsOfTheDay(tenantId: string) {
    // Simple logic for now: products with a comparePrice (discount)
    return await prisma.product.findMany({
        where: {
            tenantId,
            status: "published",
            isActive: true,
            comparePrice: { gt: 0 },
        },
        include: {
            images: {
                where: { isPrimary: true },
            },
            category: true,
        },
        take: 4,
    });
}
