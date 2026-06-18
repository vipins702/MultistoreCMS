export const dynamic = "force-dynamic";

import { headers } from "next/headers";
import Link from "next/link";
import { getTenantByHost } from "@/lib/tenant-server";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;

    const headersList = await headers();
    const host = headersList.get("host");
    let tenant = await getTenantByHost(host);

    // For development on localhost, get the most recently created tenant
    if (!tenant) {
        tenant = await prisma.tenant.findFirst({
            orderBy: { createdAt: "desc" },
            include: { categories: true },
        });
    }

    if (!tenant) {
        notFound();
    }

    // Get the category
    const category = await prisma.category.findFirst({
        where: {
            slug: slug,
            tenantId: tenant.id,
        },
    });

    if (!category) {
        notFound();
    }

    // Get products in this category
    const products = await prisma.product.findMany({
        where: {
            categoryId: category.id,
            tenantId: tenant.id,
            isActive: true,
        },
        include: {
            images: true,
            category: true,
        },
        orderBy: { createdAt: "desc" },
    });

    // Get active theme
    const activeTenantTheme = await prisma.tenantTheme.findFirst({
        where: { tenantId: tenant.id, isActive: true },
        include: { theme: true }
    });

    const themeConfig = activeTenantTheme?.theme?.configJson
        ? JSON.parse(activeTenantTheme.theme.configJson)
        : {
            colors: {
                primary: tenant.primaryColor,
                background: "#F8FAF9"
            }
        };

    const colors = themeConfig.colors;
    const isBeautyTheme = activeTenantTheme?.theme?.slug === 'beauty-wellness';

    return (
        <div className="min-h-screen" style={{ backgroundColor: colors.background, fontFamily: themeConfig.fonts?.body || 'inherit' }}>
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        <Link href="/" className="text-2xl font-black text-gray-900 uppercase italic tracking-tighter">
                            {tenant.logo ? (
                                <img src={tenant.logo} alt={tenant.name} className="h-10" />
                            ) : (
                                <span className="flex items-center gap-2">
                                    <span className="w-10 h-10 flex items-center justify-center rounded-xl text-white shadow-lg" style={{ backgroundColor: colors.primary }}>
                                        {tenant.name.charAt(0)}
                                    </span>
                                    <span style={{ color: colors.primary }}>{tenant.name}</span>
                                </span>
                            )}
                        </Link>
                        <nav className="hidden md:flex items-center gap-10">
                            <Link href="/" className="text-gray-500 hover:text-gray-900 font-bold text-xs uppercase tracking-widest transition-colors">Home</Link>
                            <Link href="/shop" className="text-gray-500 hover:text-gray-900 font-bold text-xs uppercase tracking-widest transition-colors">Shop</Link>
                            <Link href="/categories" className="text-gray-900 font-black text-xs uppercase tracking-widest border-b-2 border-gray-900 pb-1">Categories</Link>
                        </nav>
                        <div className="flex items-center gap-4">
                            <button className="w-12 h-12 flex items-center justify-center hover:bg-gray-100 rounded-2xl transition-all">
                                <span className="text-xl">🔍</span>
                            </button>
                            <button className="w-12 h-12 flex items-center justify-center bg-gray-900 text-white rounded-2xl shadow-xl hover:scale-105 transition-all">
                                <span className="text-xl">🛒</span>
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Category Header */}
            <div className="py-24 relative overflow-hidden" style={{
                background: isBeautyTheme
                    ? `radial-gradient(circle at top right, ${colors.primary}10, transparent), radial-gradient(circle at bottom left, ${colors.accent || '#FFB6C1'}10, transparent)`
                    : `linear-gradient(135deg, ${colors.primary}05 0%, white 100%)`
            }}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                    <div className="inline-block px-4 py-1.5 mb-6 text-[10px] font-black uppercase tracking-[0.4em] bg-white border border-gray-100 text-gray-400 rounded-full shadow-sm">
                        Department / Catalog
                    </div>
                    <h1 className="text-7xl font-black text-gray-900 mb-6 tracking-tighter uppercase italic" style={{ fontFamily: themeConfig.fonts?.heading || 'inherit' }}>
                        {category.name}
                    </h1>
                    {category.description && (
                        <p className="text-xl text-gray-500 max-w-2xl mx-auto font-medium leading-relaxed">{category.description}</p>
                    )}
                    <div className="mt-10 flex items-center justify-center gap-4">
                        <span className="h-px w-8 bg-gray-300" />
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{products.length} Units Available</span>
                        <span className="h-px w-8 bg-gray-300" />
                    </div>
                </div>
                {isBeautyTheme && (
                    <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-pink-50 rounded-full blur-[100px] opacity-50" />
                        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-50 rounded-full blur-[80px] opacity-50" />
                    </div>
                )}
            </div>

            {/* Products Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
                {products.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-16">
                        {products.map((product) => {
                            const primaryImage = product.images.find((img) => img.isPrimary) || product.images[0];
                            const discount = product.comparePrice
                                ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
                                : 0;

                            return (
                                <Link
                                    key={product.id}
                                    href={`/store/${tenant.slug}/product/${product.slug}`}
                                    className="group flex flex-col"
                                >
                                    <div className="relative aspect-[3/4] bg-white rounded-[3rem] overflow-hidden shadow-sm group-hover:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.12)] transition-all duration-700 p-4 border border-gray-100 flex items-center justify-center">
                                        <div className="w-full h-full relative rounded-[2.2rem] overflow-hidden bg-gray-50/50 flex items-center justify-center">
                                            {primaryImage?.url ? (
                                                primaryImage.url.startsWith('http') || primaryImage.url.startsWith('/') ? (
                                                    <img
                                                        src={primaryImage.url}
                                                        alt={product.name}
                                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
                                                    />
                                                ) : (
                                                    <div className="text-9xl group-hover:scale-125 transition-transform duration-1000 select-none drop-shadow-xl">{primaryImage.url}</div>
                                                )
                                            ) : (
                                                <div className="text-9xl opacity-20 group-hover:scale-125 transition-transform duration-1000 select-none">📦</div>
                                            )}

                                            {discount > 0 && (
                                                <div className="absolute top-5 left-5 px-3 py-1 bg-gray-900 text-white text-[8px] font-black uppercase tracking-widest rounded-full shadow-lg z-10">
                                                    {discount}% OFF
                                                </div>
                                            )}

                                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 flex items-end p-6">
                                                <span className="w-full py-3 bg-white text-gray-900 text-[10px] font-black uppercase tracking-widest rounded-xl text-center shadow-2xl translate-y-4 group-hover:translate-y-0 transition-transform duration-500">Discover Unit</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mt-8 px-2">
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex flex-col">
                                                <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1 italic">
                                                    {category.name}
                                                </span>
                                                <h3 className="font-black text-gray-900 text-sm leading-tight uppercase tracking-tight group-hover:text-gray-500 transition-colors line-clamp-1">
                                                    {product.name}
                                                </h3>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <span className="text-lg font-black text-gray-900">
                                                    ${product.price.toFixed(2)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    /* Empty State */
                    <div className="text-center py-40 bg-white rounded-[4rem] border-2 border-dashed border-gray-100 shadow-inner">
                        <div className="text-[12rem] mb-12 filter grayscale opacity-20 grayscale transform hover:rotate-12 transition-transform duration-500">🗂️</div>
                        <h2 className="text-4xl font-black text-gray-900 mb-6 uppercase tracking-tighter italic">
                            Catalog Offline
                        </h2>
                        <p className="text-gray-400 font-bold mb-12 uppercase tracking-widest text-[10px] max-w-sm mx-auto">
                            The "{category.name}" department is currently being curated. Check back soon for the exclusive launch.
                        </p>
                        <div className="flex items-center justify-center gap-6">
                            <Link
                                href="/admin/products/new"
                                className="px-10 py-5 bg-gray-900 text-white font-black rounded-2xl shadow-2xl hover:scale-105 transition-all uppercase tracking-widest text-[10px]"
                            >
                                Populate Archive
                            </Link>
                            <Link
                                href="/"
                                className="px-10 py-5 bg-white text-gray-900 border border-gray-200 font-black rounded-2xl hover:bg-gray-50 transition-all uppercase tracking-widest text-[10px]"
                            >
                                Return Home
                            </Link>
                        </div>
                    </div>
                )}
            </div>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-24 mt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <div className="text-2xl font-black italic tracking-tighter mb-8">{tenant.name}</div>
                    <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.4em]">© 2026. Established with Excellence.</p>
                </div>
            </footer>
        </div>
    );
}
