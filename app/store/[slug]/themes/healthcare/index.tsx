"use client";

import Link from "next/link";
import { useState } from "react";

// =========================================
// HEALTHCARE THEME COMPONENTS
// Professional B2B Medical Supplies Theme
// =========================================

// Color palette
const colors = {
    primary: "#0066B3",
    teal: "#00A6A6",
    dark: "#003D6B",
    light: "#E8F4FC",
    accent: "#00B894"
};

// =========================================
// TOP INFO BAR
// =========================================
export function TopInfoBar({ config }: { config: any }) {
    return (
        <div className="bg-gray-900 text-white py-2 text-sm">
            <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-2">
                <div className="flex items-center gap-6">
                    {config?.phone && (
                        <span className="flex items-center gap-2">
                            <i className="fas fa-phone-alt text-teal-400"></i>
                            <a href={`tel:${config.phone}`} className="hover:text-teal-400 transition">
                                {config.phone}
                            </a>
                        </span>
                    )}
                    {config?.email && (
                        <span className="hidden md:flex items-center gap-2">
                            <i className="fas fa-envelope text-teal-400"></i>
                            <a href={`mailto:${config.email}`} className="hover:text-teal-400 transition">
                                {config.email}
                            </a>
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-4">
                    {config?.exportText && (
                        <span className="hidden lg:flex items-center gap-2 text-gray-400">
                            <i className="fas fa-globe"></i> {config.exportText}
                        </span>
                    )}
                    <div className="flex items-center gap-3 ml-4">
                        {config?.socialLinks?.map((link: any, idx: number) => (
                            <a key={idx} href={link.url} className="hover:text-teal-400 transition">
                                <i className={`fab fa-${link.platform}`}></i>
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

// =========================================
// HEALTHCARE HEADER
// =========================================
export function HealthcareHeader({ config, tenant, slug }: { config: any; tenant: any; slug: string }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [loginModalOpen, setLoginModalOpen] = useState(false);

    return (
        <>
            <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="flex justify-between items-center py-4">
                        {/* Logo */}
                        <Link href={`/store/${slug}`} className="flex items-center gap-3">
                            <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
                                style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                            >
                                <i className="fas fa-plus-circle text-white text-2xl"></i>
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900 leading-tight">
                                    {config?.logoText || tenant?.name}
                                </h1>
                                {config?.logoSubtext && (
                                    <p className="text-xs text-gray-500 font-medium">{config.logoSubtext}</p>
                                )}
                            </div>
                        </Link>

                        {/* Desktop Navigation */}
                        <nav className="hidden xl:flex items-center gap-8">
                            {config?.navLinks?.map((link: any, idx: number) => (
                                <a
                                    key={idx}
                                    href={link.href}
                                    className="nav-link font-medium text-gray-700 hover:text-[#0066B3] transition relative group"
                                >
                                    {link.label}
                                    {link.hasDropdown && <i className="fas fa-chevron-down text-xs ml-1"></i>}
                                    <span className="absolute bottom-[-4px] left-0 w-0 h-[2px] bg-gradient-to-r from-[#0066B3] to-[#00A6A6] group-hover:w-full transition-all duration-300"></span>
                                </a>
                            ))}
                        </nav>

                        {/* Right Actions */}
                        <div className="flex items-center gap-3">
                            {config?.showLogin && (
                                <button
                                    onClick={() => setLoginModalOpen(true)}
                                    className="hidden md:flex items-center gap-2 text-gray-600 hover:text-[#0066B3] font-medium transition"
                                >
                                    <i className="fas fa-user-circle"></i>
                                    <span>Login</span>
                                </button>
                            )}
                            <a
                                href={config?.ctaButton?.href || "#solutions"}
                                className="text-white px-6 py-2.5 rounded-full font-semibold text-sm shadow-lg transition-all hover:-translate-y-0.5"
                                style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                            >
                                {config?.ctaButton?.text || "Get Quote"}
                            </a>
                            <button
                                className="xl:hidden p-2 text-gray-600"
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            >
                                <i className="fas fa-bars text-xl"></i>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="xl:hidden bg-white border-t border-gray-100 py-4">
                        <div className="max-w-7xl mx-auto px-4 space-y-3">
                            {config?.navLinks?.map((link: any, idx: number) => (
                                <a
                                    key={idx}
                                    href={link.href}
                                    className="block py-2 text-gray-700 font-medium hover:text-[#0066B3]"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    {link.label}
                                </a>
                            ))}
                            <button
                                onClick={() => { setLoginModalOpen(true); setMobileMenuOpen(false); }}
                                className="block py-2 text-[#0066B3] font-medium"
                            >
                                Login / Register
                            </button>
                        </div>
                    </div>
                )}
            </header>

            {/* Login Modal */}
            {loginModalOpen && (
                <div className="fixed inset-0 z-[60]">
                    <div
                        className="absolute inset-0 bg-[#003D6B]/60 backdrop-blur-sm"
                        onClick={() => setLoginModalOpen(false)}
                    ></div>
                    <div className="relative min-h-screen flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative animate-fade-in">
                            <button
                                onClick={() => setLoginModalOpen(false)}
                                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
                            >
                                <i className="fas fa-times text-xl"></i>
                            </button>
                            <div className="p-8">
                                <div className="text-center mb-8">
                                    <div
                                        className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                                        style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                                    >
                                        <i className="fas fa-user text-white text-2xl"></i>
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-900">Welcome Back</h2>
                                    <p className="text-gray-500 mt-1">Sign in to your account</p>
                                </div>

                                <form className="space-y-5">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                        <input
                                            type="email"
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0066B3] focus:border-transparent outline-none transition"
                                            placeholder="your@email.com"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                                        <input
                                            type="password"
                                            className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0066B3] focus:border-transparent outline-none transition"
                                            placeholder="••••••••"
                                        />
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <label className="flex items-center gap-2 text-sm text-gray-600">
                                            <input type="checkbox" className="rounded text-[#0066B3]" />
                                            Remember me
                                        </label>
                                        <a href="#" className="text-sm text-[#0066B3] hover:underline">Forgot password?</a>
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full text-white py-3 rounded-xl font-semibold transition-all hover:-translate-y-0.5"
                                        style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                                    >
                                        Sign In
                                    </button>
                                </form>

                                <div className="mt-6 text-center">
                                    <p className="text-gray-500 text-sm">
                                        Don't have an account?
                                        <a href="#" className="text-[#0066B3] font-semibold hover:underline ml-1">Register as Distributor</a>
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

// =========================================
// HERO BANNER
// =========================================
export function HealthcareHero({ config }: { config: any }) {
    // Calculate overlay opacity - default is 0.6 (60%), can be adjusted 0-1
    const overlayOpacity = config?.overlayOpacity ?? 0.6;
    const opacityHigh = overlayOpacity;
    const opacityMid = overlayOpacity * 0.85;
    const opacityLow = overlayOpacity * 0.7;

    return (
        <section className="relative min-h-[90vh] flex items-center">
            <div className="absolute inset-0">
                {config?.backgroundImage ? (
                    <img
                        src={config.backgroundImage}
                        alt="Healthcare"
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full bg-[#003D6B]" />
                )}
                <div
                    className="absolute inset-0"
                    style={{ background: `linear-gradient(135deg, rgba(0, 61, 107, ${opacityHigh}) 0%, rgba(0, 102, 179, ${opacityMid}) 50%, rgba(0, 166, 166, ${opacityLow}) 100%)` }}
                ></div>
            </div>
            <div className="relative max-w-7xl mx-auto px-4 py-20 lg:py-32">
                <div className="max-w-3xl">
                    {config?.badge && (
                        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-white text-sm mb-6">
                            <span className="w-2 h-2 bg-teal-400 rounded-full animate-pulse"></span>
                            {config.badge}
                        </div>
                    )}
                    <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6">
                        {config?.title?.split(config?.titleHighlight)?.[0]}
                        <span className="text-teal-300">{config?.titleHighlight}</span>
                        {config?.title?.split(config?.titleHighlight)?.[1]}
                    </h1>
                    {config?.subtitle && (
                        <p className="text-xl text-white/90 mb-8 leading-relaxed max-w-2xl">
                            {config.subtitle}
                        </p>
                    )}
                    <div className="flex flex-wrap gap-4 mb-12">
                        {config?.primaryCta && (
                            <a
                                href={config.primaryCta.href || "#products"}
                                className="text-white px-8 py-4 rounded-full font-semibold inline-flex items-center gap-2 shadow-xl transition-all hover:-translate-y-0.5 hover:shadow-2xl"
                                style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                            >
                                <i className={`fas fa-${config.primaryCta.icon || "box-open"}`}></i>
                                {config.primaryCta.text}
                            </a>
                        )}
                        {config?.secondaryCta && (
                            <a
                                href={config.secondaryCta.href || "#solutions"}
                                className="bg-white text-[#0066B3] px-8 py-4 rounded-full font-semibold inline-flex items-center gap-2 hover:bg-gray-100 transition shadow-xl"
                            >
                                <i className={`fas fa-${config.secondaryCta.icon || "file-invoice"}`}></i>
                                {config.secondaryCta.text}
                            </a>
                        )}
                    </div>
                    {/* Hero Stats */}
                    <div className="flex flex-wrap gap-8 lg:gap-12">
                        {config?.stats?.map((stat: any, idx: number) => (
                            <div key={idx} className="text-center">
                                <div className="text-3xl lg:text-4xl font-bold text-white">{stat.value}</div>
                                <div className="text-white/70 text-sm">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            {/* Scroll Indicator */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 animate-bounce">
                <i className="fas fa-chevron-down text-2xl"></i>
            </div>
        </section>
    );
}

// =========================================
// TRUST STRIP
// =========================================
export function TrustStrip({ config }: { config: any }) {
    const colorMap: { [key: string]: string } = {
        blue: "bg-blue-100 text-[#0066B3]",
        teal: "bg-teal-100 text-[#00A6A6]",
        green: "bg-green-100 text-green-600",
        purple: "bg-purple-100 text-purple-600",
        red: "bg-red-100 text-red-500"
    };

    return (
        <section
            className="py-8 border-b border-gray-200"
            style={{ background: "linear-gradient(90deg, #E8F4FC 0%, #ffffff 50%, #E8F4FC 100%)" }}
        >
            <div className="max-w-7xl mx-auto px-4">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-6 lg:gap-8">
                    {config?.items?.map((item: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-3 justify-center">
                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorMap[item.color] || colorMap.blue}`}>
                                <i className={`fas fa-${item.icon} text-xl`}></i>
                            </div>
                            <div>
                                <div className="font-semibold text-gray-800 text-sm">{item.title}</div>
                                <div className="text-xs text-gray-500">{item.subtitle}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// =========================================
// CATEGORY CARDS
// =========================================
export function HealthcareCategoryCards({ config, categories, slug }: { config: any; categories: any[]; slug: string }) {
    const displayCategories = categories || [];

    if (displayCategories.length === 0) return null;

    return (
        <section id="products" className="py-20 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4">
                <div className="text-center mb-16">
                    {config?.badge && (
                        <span className="inline-block bg-blue-100 text-[#0066B3] text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                            {config.badge}
                        </span>
                    )}
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{config?.title || "Product Categories"}</h2>
                    {config?.subtitle && <p className="text-gray-600 max-w-2xl mx-auto">{config.subtitle}</p>}
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {displayCategories.map((cat: any, idx: number) => (
                        <Link
                            key={idx}
                            href={`/store/${slug}/products?category=${cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-')}`}
                            className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-400 hover:-translate-y-2 group"
                        >
                            <div className="relative h-48 overflow-hidden bg-gray-100 flex items-center justify-center">
                                {cat.image ? (
                                    <img
                                        src={cat.image}
                                        alt={cat.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="text-6xl">{cat.icon || "📁"}</div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                                <div className="absolute bottom-4 left-4 text-white">
                                    <h3 className="text-xl font-bold">{cat.name}</h3>
                                    {(cat.subtitle || cat.description) && (
                                        <p className="text-sm text-white/80 line-clamp-1">{cat.subtitle || cat.description}</p>
                                    )}
                                </div>
                            </div>
                            <div className="p-6">
                                {cat.description && (
                                    <p className="text-gray-600 text-sm mb-4 line-clamp-2">{cat.description}</p>
                                )}
                                <div className="flex items-center justify-between">
                                    <span className="text-xs text-gray-500">
                                        <i className="fas fa-box mr-1"></i> {cat.productCount || cat._count?.products || "10+"}+ Products
                                    </span>
                                    <span className="text-[#0066B3] font-semibold text-sm group-hover:underline">View Category →</span>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

// =========================================
// HEALTHCARE PRODUCT GRID
// =========================================
export function HealthcareProductGrid({ config, products, slug }: { config: any; products: any[]; slug: string }) {
    const [activeFilter, setActiveFilter] = useState("All Products");

    const filters = config?.filters || ["All Products", "Gloves", "Masks", "PPE"];

    return (
        <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-12 gap-6">
                    <div>
                        <span className="inline-block bg-teal-100 text-[#00A6A6] text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                            {config?.badge || "FEATURED PRODUCTS"}
                        </span>
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900">{config?.title || "Best Selling Products"}</h2>
                    </div>
                    {config?.showFilters && (
                        <div className="flex flex-wrap gap-3">
                            {filters.map((filter: string) => (
                                <button
                                    key={filter}
                                    onClick={() => setActiveFilter(filter)}
                                    className={`px-5 py-2 rounded-full font-medium text-sm transition ${activeFilter === filter
                                        ? "bg-[#0066B3] text-white"
                                        : "bg-gray-100 text-gray-600 hover:bg-blue-50"
                                        }`}
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {products?.slice(0, config?.limit || 8).map((product: any, idx: number) => (
                        <div
                            key={product.id || idx}
                            className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 group"
                        >
                            <Link href={`/store/${slug}/product/${product.slug}`} className="relative h-80 block overflow-hidden bg-gray-50">
                                {product.images?.[0]?.url ? (
                                    <img
                                        src={product.images[0].url}
                                        alt={product.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-5xl">📦</div>
                                )}
                                {product.isFeatured && (
                                    <div className="absolute top-3 left-3 bg-[#0066B3] text-white text-xs font-bold px-2 py-1 rounded">
                                        BESTSELLER
                                    </div>
                                )}
                            </Link>
                            <div className="p-5">
                                <div className="text-xs text-[#00A6A6] font-semibold mb-1 uppercase tracking-wide">
                                    {product.brand ? `${product.brand} • ` : ""}{product.category?.name || "Medical Supplies"}
                                </div>
                                <Link href={`/store/${slug}/product/${product.slug}`}>
                                    <h3 className="font-bold text-gray-900 mb-1 hover:text-[#0066B3] transition cursor-pointer">{product.name}</h3>
                                </Link>
                                <div className="text-[#0066B3] font-bold text-lg mb-3">
                                    ₹{product.price}
                                </div>
                                {(product.shortDesc || product.description) && (
                                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">{product.shortDesc || product.description}</p>
                                )}
                                <div className="flex items-center justify-between">
                                    <div className="text-xs text-gray-400">
                                        {config?.showMOQ && product.moq && `MOQ: ${product.moq} units`}
                                    </div>
                                    <div className="flex gap-2">
                                        <Link
                                            href={`/store/${slug}/product/${product.slug}`}
                                            className="w-9 h-9 rounded-lg border border-gray-200 flex items-center justify-center text-gray-500 hover:border-[#0066B3] hover:text-[#0066B3] transition"
                                        >
                                            <i className="fas fa-eye text-sm"></i>
                                        </Link>
                                        <button className="w-9 h-9 rounded-lg bg-[#0066B3] text-white flex items-center justify-center hover:bg-[#00A6A6] transition">
                                            <i className="fas fa-file-invoice text-sm"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="text-center mt-12">
                    <Link
                        href={`/store/${slug}/products`}
                        className="text-white px-8 py-4 rounded-full font-semibold inline-flex items-center gap-2 shadow-lg transition-all hover:-translate-y-0.5"
                        style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                    >
                        View Complete Catalog <i className="fas fa-arrow-right"></i>
                    </Link>
                </div>
            </div>
        </section>
    );
}

// =========================================
// WHY CHOOSE US
// =========================================
export function WhyChooseUs({ config }: { config: any }) {
    return (
        <section id="about" className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
            <div className="max-w-7xl mx-auto px-4">
                <div className="grid lg:grid-cols-2 gap-16 items-center">
                    <div>
                        <span className="inline-block bg-blue-100 text-[#0066B3] text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                            {config?.badge || "WHY CHOOSE US"}
                        </span>
                        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-6">{config?.title}</h2>
                        <p className="text-gray-600 mb-8 leading-relaxed">{config?.description}</p>

                        <div className="space-y-6">
                            {config?.features?.map((feature: any, idx: number) => (
                                <div key={idx} className="flex items-start gap-4">
                                    <div
                                        className="w-12 h-12 rounded-xl flex items-center justify-center text-white flex-shrink-0"
                                        style={{ backgroundColor: feature.color || colors.primary }}
                                    >
                                        <i className={`fas fa-${feature.icon}`}></i>
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-900 mb-1">{feature.title}</h4>
                                        <p className="text-gray-600 text-sm">{feature.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative">
                        <div className="absolute -top-4 -left-4 w-72 h-72 bg-blue-200/30 rounded-full blur-3xl"></div>
                        <div className="absolute -bottom-4 -right-4 w-72 h-72 bg-teal-200/30 rounded-full blur-3xl"></div>
                        <div className="relative grid grid-cols-2 gap-4">
                            {config?.images?.map((img: string, idx: number) => (
                                <img
                                    key={idx}
                                    src={img}
                                    alt="Feature"
                                    className={`rounded-2xl shadow-xl ${idx % 2 === 1 ? (idx === 1 ? 'mt-8' : '-mt-8') : ''}`}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// =========================================
// COMPLIANCE SECTION
// =========================================
export function ComplianceSection({ config }: { config: any }) {
    return (
        <section id="quality" className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4">
                <div className="text-center mb-16">
                    <span className="inline-block bg-green-100 text-green-600 text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                        {config?.badge || "QUALITY & COMPLIANCE"}
                    </span>
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{config?.title}</h2>
                    <p className="text-gray-600 max-w-2xl mx-auto">{config?.subtitle}</p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {config?.certifications?.map((cert: any, idx: number) => (
                        <div
                            key={idx}
                            className="rounded-2xl p-8 text-center shadow-md hover:shadow-lg transition"
                            style={{ background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)" }}
                        >
                            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                                {cert.logo === "iso" && <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/ISO_Logo_%28Red_square%29.svg/100px-ISO_Logo_%28Red_square%29.svg.png" alt="ISO" className="w-12 h-12 object-contain" />}
                                {cert.logo === "ce" && <span className="text-2xl font-bold text-[#0066B3]">CE</span>}
                                {cert.logo === "who" && <span className="text-xl font-bold text-green-600">WHO-GMP</span>}
                                {cert.logo === "fda" && <span className="text-xl font-bold text-[#00A6A6]">FDA</span>}
                            </div>
                            <h4 className="font-bold text-gray-900 mb-2">{cert.name}</h4>
                            <p className="text-gray-500 text-sm">{cert.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// =========================================
// GLOBAL EXPORT SECTION
// =========================================
export function GlobalExportSection({ config }: { config: any }) {
    return (
        <section
            id="export"
            className="py-20 relative overflow-hidden"
            style={{ background: `linear-gradient(135deg, ${colors.dark} 0%, ${colors.primary} 100%)` }}
        >
            <div className="max-w-7xl mx-auto px-4 relative">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    <div className="text-white">
                        <span className="inline-block bg-white/20 backdrop-blur-sm text-white text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                            {config?.badge || "GLOBAL REACH"}
                        </span>
                        <h2 className="text-3xl md:text-4xl font-bold mb-6">
                            {config?.title} <span className="text-teal-300">{config?.titleHighlight}</span>
                        </h2>
                        <p className="text-white/80 mb-8 leading-relaxed">{config?.description}</p>

                        <div className="grid sm:grid-cols-2 gap-6 mb-8">
                            {config?.features?.map((feature: any, idx: number) => (
                                <div key={idx} className="bg-white/10 backdrop-blur-sm rounded-xl p-5">
                                    <i className={`fas fa-${feature.icon} text-teal-300 text-2xl mb-3`}></i>
                                    <h4 className="font-bold mb-1">{feature.title}</h4>
                                    <p className="text-white/70 text-sm">{feature.description}</p>
                                </div>
                            ))}
                        </div>

                        <button className="bg-white text-[#0066B3] px-8 py-4 rounded-full font-semibold inline-flex items-center gap-2 hover:bg-teal-300 transition shadow-xl">
                            <i className={`fas fa-${config?.ctaButton?.icon || "handshake"}`}></i>
                            {config?.ctaButton?.text || "Become a Distributor"}
                        </button>
                    </div>

                    <div className="relative">
                        <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-8">
                            {/* World Map Visual */}
                            <svg viewBox="0 0 800 400" className="w-full h-auto">
                                <ellipse cx="500" cy="250" rx="400" ry="200" fill="none" stroke="white" strokeWidth="1" opacity="0.3" />
                                <ellipse cx="500" cy="250" rx="300" ry="150" fill="none" stroke="white" strokeWidth="1" opacity="0.2" />
                                <ellipse cx="500" cy="250" rx="200" ry="100" fill="none" stroke="white" strokeWidth="1" opacity="0.15" />
                                <circle cx="180" cy="160" r="6" fill="#00A6A6" className="animate-pulse" />
                                <circle cx="320" cy="140" r="6" fill="#00A6A6" className="animate-pulse" style={{ animationDelay: "0.3s" }} />
                                <circle cx="420" cy="180" r="8" fill="#00B894" className="animate-pulse" style={{ animationDelay: "0.5s" }} />
                                <circle cx="520" cy="150" r="6" fill="#00A6A6" className="animate-pulse" style={{ animationDelay: "0.7s" }} />
                                <circle cx="600" cy="200" r="6" fill="#00A6A6" className="animate-pulse" style={{ animationDelay: "0.9s" }} />
                                <circle cx="420" cy="180" r="15" fill="none" stroke="#00B894" strokeWidth="2" opacity="0.5" />
                                <text x="430" y="175" fill="white" fontSize="10" fontWeight="bold">HQ</text>
                            </svg>

                            <div className="mt-6 flex flex-wrap justify-center gap-3">
                                {config?.countries?.map((country: string, idx: number) => (
                                    <span key={idx} className="bg-white/20 text-white text-xs px-3 py-1 rounded-full">
                                        {country}
                                    </span>
                                ))}
                                <span className="bg-white/20 text-white text-xs px-3 py-1 rounded-full">+18 more</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// =========================================
// QUOTE FORM
// =========================================
export function QuoteForm({ config }: { config: any }) {
    return (
        <section id="solutions" className="py-20 bg-gray-50">
            <div className="max-w-5xl mx-auto px-4">
                <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                    <div className="grid lg:grid-cols-2">
                        <div className="p-10 lg:p-12">
                            <span className="inline-block bg-blue-100 text-[#0066B3] text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                                {config?.badge || "REQUEST A QUOTE"}
                            </span>
                            <h2 className="text-3xl font-bold text-gray-900 mb-4">{config?.title}</h2>
                            <p className="text-gray-600 mb-8">{config?.subtitle}</p>

                            <form className="space-y-5">
                                <div className="grid sm:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                                        <input type="text" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0066B3] focus:border-transparent outline-none transition" placeholder="Your name" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
                                        <input type="text" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0066B3] focus:border-transparent outline-none transition" placeholder="Your company" />
                                    </div>
                                </div>
                                <div className="grid sm:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                                        <input type="email" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0066B3] focus:border-transparent outline-none transition" placeholder="email@company.com" />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                                        <input type="tel" className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0066B3] focus:border-transparent outline-none transition" placeholder="+91 98765 43210" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Product Interest *</label>
                                    <select className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0066B3] focus:border-transparent outline-none transition">
                                        <option value="">Select product category</option>
                                        {config?.productCategories?.map((cat: string, idx: number) => (
                                            <option key={idx}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                                    <textarea rows={4} className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#0066B3] focus:border-transparent outline-none transition resize-none" placeholder="Tell us about your requirements..."></textarea>
                                </div>
                                <button
                                    type="submit"
                                    className="w-full text-white py-4 rounded-xl font-semibold text-lg transition-all hover:-translate-y-0.5"
                                    style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                                >
                                    Submit Quote Request <i className="fas fa-arrow-right ml-2"></i>
                                </button>
                            </form>
                        </div>
                        <div
                            className="p-10 lg:p-12 text-white flex flex-col justify-center"
                            style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                        >
                            <h3 className="text-2xl font-bold mb-6">Why Partner With Us?</h3>
                            <div className="space-y-5">
                                {config?.benefits?.map((benefit: any, idx: number) => (
                                    <div key={idx} className="flex items-start gap-4">
                                        <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center flex-shrink-0">
                                            <i className="fas fa-check"></i>
                                        </div>
                                        <div>
                                            <h4 className="font-semibold mb-1">{benefit.title}</h4>
                                            <p className="text-white/80 text-sm">{benefit.description}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-10 pt-8 border-t border-white/20">
                                <p className="text-sm text-white/70 mb-2">Need immediate assistance?</p>
                                <a href={`tel:${config?.phone}`} className="text-xl font-bold flex items-center gap-2">
                                    <i className="fas fa-phone-alt"></i> {config?.phone}
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// =========================================
// TESTIMONIALS
// =========================================
export function HealthcareTestimonials({ config }: { config: any }) {
    return (
        <section className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4">
                <div className="text-center mb-16">
                    <span className="inline-block bg-blue-100 text-[#0066B3] text-sm font-semibold px-4 py-1.5 rounded-full mb-4">
                        {config?.badge || "TESTIMONIALS"}
                    </span>
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">{config?.title}</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                    {config?.items?.map((item: any, idx: number) => (
                        <div key={idx} className="bg-gray-50 rounded-2xl p-8 shadow-md">
                            <div className="flex items-center gap-1 text-yellow-400 mb-4">
                                {[...Array(Math.floor(item.rating || 5))].map((_, i) => (
                                    <i key={i} className="fas fa-star"></i>
                                ))}
                                {(item.rating % 1 !== 0) && <i className="fas fa-star-half-alt"></i>}
                            </div>
                            <p className="text-gray-600 mb-6 leading-relaxed">"{item.content}"</p>
                            <div className="flex items-center gap-4">
                                <div
                                    className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
                                    style={{ backgroundColor: item.color || colors.primary }}
                                >
                                    {item.initials}
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-900">{item.author}</h4>
                                    <p className="text-sm text-gray-500">{item.role}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// =========================================
// HEALTHCARE FOOTER
// =========================================
export function HealthcareFooter({ config, tenant }: { config: any; tenant: any }) {
    return (
        <footer id="contact" className="bg-gray-900 text-white pt-20 pb-8">
            <div className="max-w-7xl mx-auto px-4">
                <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-12 mb-16">
                    {/* Company Info */}
                    <div className="lg:col-span-2">
                        <div className="flex items-center gap-3 mb-6">
                            <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center"
                                style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                            >
                                <i className="fas fa-plus-circle text-white text-2xl"></i>
                            </div>
                            <div>
                                <h1 className="text-xl font-bold">{config?.logoText || tenant?.name}</h1>
                                <p className="text-xs text-gray-400">{config?.logoSubtext}</p>
                            </div>
                        </div>
                        <p className="text-gray-400 mb-6 max-w-sm leading-relaxed">{config?.description}</p>
                        <div className="flex gap-3">
                            {config?.socialLinks?.map((link: any, idx: number) => (
                                <a
                                    key={idx}
                                    href={link.url}
                                    className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center hover:bg-[#0066B3] transition"
                                >
                                    <i className={`fab fa-${link.platform}`}></i>
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Link Columns */}
                    {config?.columns?.map((column: any, idx: number) => (
                        <div key={idx}>
                            <h3 className="font-bold text-lg mb-6">{column.title}</h3>
                            <ul className="space-y-3">
                                {column.links?.map((link: any, linkIdx: number) => (
                                    <li key={linkIdx}>
                                        <a href={link.url} className="text-gray-400 hover:text-[#00A6A6] transition">
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}

                    {/* Contact */}
                    <div>
                        <h3 className="font-bold text-lg mb-6">Contact Us</h3>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <i className="fas fa-map-marker-alt text-[#00A6A6] mt-1"></i>
                                <span className="text-gray-400 whitespace-pre-line">{config?.contact?.address}</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <i className="fas fa-phone-alt text-[#00A6A6]"></i>
                                <a href={`tel:${config?.contact?.phone}`} className="text-gray-400 hover:text-white transition">
                                    {config?.contact?.phone}
                                </a>
                            </li>
                            <li className="flex items-center gap-3">
                                <i className="fas fa-envelope text-[#00A6A6]"></i>
                                <a href={`mailto:${config?.contact?.email}`} className="text-gray-400 hover:text-white transition">
                                    {config?.contact?.email}
                                </a>
                            </li>
                            <li className="flex items-center gap-3">
                                <i className="fas fa-clock text-[#00A6A6]"></i>
                                <span className="text-gray-400">{config?.contact?.hours}</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Certifications */}
                <div className="border-t border-gray-800 pt-8 mb-8">
                    <div className="flex flex-wrap justify-center items-center gap-8">
                        {config?.certifications?.map((cert: string, idx: number) => (
                            <div key={idx} className="bg-white/10 rounded-lg px-6 py-3 text-center">
                                <span className="text-sm font-semibold">{cert}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Copyright */}
                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-gray-500 text-sm">{config?.copyright}</p>
                    <div className="flex gap-6 text-sm">
                        {config?.bottomLinks?.map((link: any, idx: number) => (
                            <a key={idx} href={link.url} className="text-gray-500 hover:text-[#00A6A6] transition">
                                {link.label}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}
