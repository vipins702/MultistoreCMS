export const dynamic = "force-dynamic";

import { headers } from "next/headers";
import Link from "next/link";
import { getTenantByHost } from "@/lib/tenant-server";
import prisma from "@/lib/prisma";
import { notFound } from "next/navigation";

export default async function ShopPage() {
    const headersList = await headers();
    const host = headersList.get("host");
    let tenant = await getTenantByHost(host);

    if (!tenant) {
        tenant = await prisma.tenant.findFirst({
            orderBy: { createdAt: "desc" },
            include: { categories: true },
        });
    }

    if (!tenant) {
        notFound();
    }

    // Get all products
    const products = await prisma.product.findMany({
        where: {
            tenantId: tenant.id,
            isActive: true,
        },
        include: {
            images: true,
            category: true,
        },
        orderBy: { createdAt: "desc" },
    });

    // Get all categories for filtering
    const categories = await prisma.category.findMany({
        where: { tenantId: tenant.id, isActive: true },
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
                            <Link href="/shop" className="text-gray-900 font-black text-xs uppercase tracking-widest border-b-2 border-gray-900 pb-1">Shop</Link>
                            <Link href="/categories" className="text-gray-500 hover:text-gray-900 font-bold text-xs uppercase tracking-widest transition-colors">Categories</Link>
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

            {/* Shop Header */}
            <div className="py-24 relative overflow-hidden bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                    <h1 className="text-6xl font-black text-gray-900 mb-6 tracking-tighter uppercase italic" style={{ fontFamily: themeConfig.fonts?.heading || 'inherit' }}>
                        Full <span className="text-gray-300">Catalog</span>
                    </h1>
                    <p className="text-xl text-gray-500 max-w-2xl mx-auto font-medium leading-relaxed">
                        Explore our complete collection of handcrafted goods and curated selections designed for excellence.
                    </p>
                </div>
            </div>

            {/* Main Shop Area */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="flex flex-col lg:flex-row gap-16">
                    {/* Filters Sidebar */}
                    <div className="lg:w-64 shrink-0 space-y-12">
                        <div>
                            <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.3em] mb-8 border-b border-gray-100 pb-4">Categories</h3>
                            <div className="space-y-4">
                                {categories.map((cat) => (
                                    <Link
                                        key={cat.id}
                                        href={`/category/${cat.slug}`}
                                        className="block text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-900 transition-colors"
                                    >
                                        {cat.name}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="text-xs font-black text-gray-900 uppercase tracking-[0.3em] mb-8 border-b border-gray-100 pb-4">Price Range</h3>
                            <div className="space-y-4">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <div className="w-4 h-4 border-2 border-gray-200 rounded group-hover:border-gray-900 transition-all" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-gray-900">$0 - $100</span>
                                </label>
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <div className="w-4 h-4 border-2 border-gray-200 rounded group-hover:border-gray-900 transition-all" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-gray-900">$100 - $500</span>
                                </label>
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <div className="w-4 h-4 border-2 border-gray-200 rounded group-hover:border-gray-900 transition-all" />
                                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 group-hover:text-gray-900">$500+</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Products Grid */}
                    <div className="flex-1">
                        <div className="flex items-center justify-between mb-12">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{products.length} Units Found</p>
                            <select className="bg-transparent border-none text-[10px] font-black uppercase tracking-widest text-gray-900 focus:ring-0 cursor-pointer">
                                <option>Newest Arrivals</option>
                                <option>Price: Low to High</option>
                                <option>Price: High to Low</option>
                                <option>Most Relevant</option>
                            </select>
                        </div>

                        {products.length > 0 ? (
                            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-16">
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
                                            <div className="relative aspect-[3/4] bg-white rounded-[3.5rem] overflow-hidden shadow-sm group-hover:shadow-[0_32px_64px_-16px_rgba(0,0,0,0.12)] transition-all duration-700 p-4 border border-gray-100 flex items-center justify-center">
                                                <div className="w-full h-full relative rounded-[2.8rem] overflow-hidden bg-gray-50/50 flex items-center justify-center">
                                                    {primaryImage?.url ? (
                                                        primaryImage.url.startsWith('http') || primaryImage.url.startsWith('/') ? (
                                                            <img
                                                                src={primaryImage.url}
                                                                alt={product.name}
                                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000 ease-out"
                                                            />
                                                        ) : (
                                                            <div className="text-8xl group-hover:scale-125 transition-transform duration-1000 select-none drop-shadow-xl">{primaryImage.url}</div>
                                                        )
                                                    ) : (
                                                        <div className="text-8xl opacity-20 group-hover:scale-125 transition-transform duration-1000 select-none">📦</div>
                                                    )}

                                                    {discount > 0 && (
                                                        <div className="absolute top-5 left-5 px-3 py-1 bg-gray-900 text-white text-[8px] font-black uppercase tracking-widest rounded-full shadow-lg z-10">
                                                            {discount}% OFF
                                                        </div>
                                                    )}

                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700 flex items-end p-6">
                                                        <span className="w-full py-3 bg-white text-gray-900 text-[10px] font-black uppercase tracking-widest rounded-2xl text-center shadow-2xl translate-y-4 group-hover:translate-y-0 transition-transform duration-500">View Unit</span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="mt-8 px-2">
                                                <div className="flex items-center justify-between gap-4">
                                                    <div className="flex flex-col">
                                                        <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1 italic">
                                                            {product.category?.name || 'Exclusive'}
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
                            <div className="text-center py-40 bg-white rounded-[4rem] border-2 border-dashed border-gray-100">
                                <div className="text-9xl mb-12 filter grayscale opacity-20">📦</div>
                                <h3 className="text-4xl font-black text-gray-900 mb-6 uppercase tracking-tighter italic">Archive Offline</h3>
                                <p className="text-gray-400 font-bold mb-12 uppercase tracking-widest text-[10px] max-w-sm mx-auto">We are currently curating our newest collection. Subscribe to get notified first.</p>
                            </div>
                        )}
                    </div>
                </div>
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
