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
    dark: "#002D44",
    light: "#F0F9FF",
    accent: "#10B981",
    emerald: "#10B981",
    ice: "#F0F9FF",
    glass: "rgba(255, 255, 255, 0.7)"
};

// =========================================
// TOP INFO BAR
// =========================================
export function TopInfoBar({ config }: { config: any }) {
    return (
        <div className="bg-[#002D44] text-white/80 py-2.5 text-[10px] font-black uppercase tracking-[0.2em] border-b border-white/5">
            <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="flex items-center gap-8">
                    {config?.phone && (
                        <span className="flex items-center gap-2 group cursor-pointer hover:text-white transition-colors">
                            <i className="fas fa-phone-alt text-[#00A6A6]"></i>
                            <a href={`tel:${config.phone}`}>
                                {config.phone}
                            </a>
                        </span>
                    )}
                    {config?.email && (
                        <span className="hidden md:flex items-center gap-2 group cursor-pointer hover:text-white transition-colors">
                            <i className="fas fa-envelope text-[#00A6A6]"></i>
                            <a href={`mailto:${config.email}`}>
                                {config.email}
                            </a>
                        </span>
                    )}
                </div>
                <div className="flex items-center gap-6">
                    {config?.exportText && (
                        <span className="hidden lg:flex items-center gap-2 text-white/40">
                            <i className="fas fa-globe text-[#00A6A6]"></i> {config.exportText}
                        </span>
                    )}
                    <div className="flex items-center gap-4 ml-4">
                        {config?.socialLinks?.map((link: any, idx: number) => (
                            <a key={idx} href={link.url} className="hover:text-[#00A6A6] transition-all transform hover:scale-110">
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
export function HealthcareHeader({ config, tenant, slug, menu }: { config: any; tenant: any; slug: string; menu?: any }) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [loginModalOpen, setLoginModalOpen] = useState(false);

    return (
        <>
            <header className="bg-white/80 backdrop-blur-xl sticky top-0 z-50 border-b border-gray-100/50 transition-all duration-300">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex justify-between items-center py-5">
                        {/* Logo */}
                        <Link href={`/store/${slug}`} className="flex items-center gap-4 group">
                            <div
                                className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl shadow-[#0066B3]/20 relative overflow-hidden group-hover:rotate-6 transition-transform duration-500"
                                style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                            >
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20"></div>
                                <i className="fas fa-plus-circle text-white text-3xl z-10"></i>
                            </div>
                            <div>
                                <h1 className="text-2xl font-black text-[#002D44] leading-tight tracking-tighter">
                                    {config?.logoText || tenant?.name}
                                </h1>
                                {config?.logoSubtext && (
                                    <p className="text-[10px] text-[#00A6A6] font-black uppercase tracking-[0.2em] mt-0.5">{config.logoSubtext}</p>
                                )}
                            </div>
                        </Link>

                        {/* Desktop Navigation */}
                        <nav className="hidden xl:flex items-center gap-10">
                            {(menu?.items || config?.navLinks || []).map((link: any, idx: number) => (
                                <a
                                    key={idx}
                                    href={link.href || link.url}
                                    className="nav-link text-xs font-black text-[#002D44]/70 hover:text-[#0066B3] transition-all relative group uppercase tracking-widest"
                                >
                                    {link.label || link.title}
                                    {link.hasDropdown && <i className="fas fa-chevron-down text-[8px] ml-1.5 opacity-40"></i>}
                                    <span className="absolute bottom-[-6px] left-0 w-0 h-[2px] bg-gradient-to-r from-[#0066B3] to-[#00A6A6] group-hover:w-full transition-all duration-500 rounded-full"></span>
                                </a>
                            ))}
                        </nav>

                        {/* Right Actions */}
                        <div className="flex items-center gap-6">
                            {config?.showLogin && (
                                <button
                                    onClick={() => setLoginModalOpen(true)}
                                    className="hidden md:flex items-center gap-2 text-xs font-black text-[#002D44]/60 hover:text-[#0066B3] uppercase tracking-widest transition-colors"
                                >
                                    <i className="fas fa-user-circle text-lg"></i>
                                    <span>Client Portal</span>
                                </button>
                            )}
                            <a
                                href={config?.ctaButton?.href || "#solutions"}
                                className="text-white px-8 py-3.5 rounded-full font-black text-[10px] uppercase tracking-[0.2em] shadow-2xl shadow-[#0066B3]/30 transition-all hover:-translate-y-1 hover:shadow-[#0066B3]/40 active:scale-95"
                                style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                            >
                                {config?.ctaButton?.text || "Request Intelligence"}
                            </a>
                            <button
                                className="xl:hidden w-10 h-10 flex items-center justify-center bg-gray-50 rounded-xl text-[#002D44]"
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            >
                                <i className={`fas ${mobileMenuOpen ? 'fa-times' : 'fa-bars'} text-xl`}></i>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="xl:hidden bg-white border-t border-gray-100 py-4">
                        <div className="max-w-7xl mx-auto px-4 space-y-3">
                            {(menu?.items || config?.navLinks || []).map((link: any, idx: number) => (
                                <a
                                    key={idx}
                                    href={link.href || link.url}
                                    className="block py-2 text-gray-700 font-medium hover:text-[#0066B3]"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    {link.label || link.title}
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
    // Calculate overlay opacity
    const overlayOpacity = config?.overlayOpacity ?? 0.7;
    const heroImage = config?.backgroundImage || "/themes/healthcare/lab-hero.png";

    return (
        <section className="relative min-h-[90vh] flex items-center overflow-hidden">
            {/* Background Image & Layers */}
            <div className="absolute inset-0">
                <img
                    src={heroImage}
                    alt="Healthcare Intelligence"
                    className="w-full h-full object-cover scale-105"
                />
                <div
                    className="absolute inset-0 transition-opacity duration-1000"
                    style={{ background: `linear-gradient(135deg, rgba(0, 45, 68, ${overlayOpacity}) 0%, rgba(0, 102, 179, ${overlayOpacity * 0.8}) 50%, rgba(0, 166, 166, ${overlayOpacity * 0.6}) 100%)` }}
                ></div>

                {/* Advanced Light Leak Effects */}
                <div className="absolute top-0 right-0 w-[50%] h-full bg-teal-400/10 blur-[150px] -skew-x-12 translate-x-1/2"></div>
                <div className="absolute bottom-0 left-0 w-[30%] h-[50%] bg-[#0066B3]/20 blur-[120px] rounded-full -translate-x-1/3"></div>

                {/* Geometric Pattern Overlay */}
                <div className="absolute inset-0 opacity-[0.03] bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]"></div>
            </div>

            <div className="relative max-w-7xl mx-auto px-6 py-24 lg:py-32">
                <div className="max-w-4xl">
                    {config?.badge && (
                        <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-full px-5 py-2.5 text-white/90 text-xs font-black uppercase tracking-[0.3em] mb-8 border border-white/10 shadow-xl">
                            <span className="w-2.5 h-2.5 bg-[#00A6A6] rounded-full animate-ping"></span>
                            {config.badge}
                        </div>
                    )}

                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-white leading-[0.9] mb-10 tracking-tighter">
                        {config?.title?.split(config?.titleHighlight)?.[0]}
                        <span className="text-[#00A6A6] block md:inline drop-shadow-2xl">{config?.titleHighlight}</span>
                        {config?.title?.split(config?.titleHighlight)?.[1]}
                    </h1>

                    {config?.subtitle && (
                        <p className="text-xl md:text-2xl text-white/70 mb-12 leading-relaxed max-w-2xl font-light">
                            {config.subtitle}
                        </p>
                    )}

                    <div className="flex flex-wrap gap-6 mb-16">
                        {config?.primaryCta && (
                            <a
                                href={config.primaryCta.href || "#products"}
                                className="text-white px-10 py-5 rounded-full font-black text-xs uppercase tracking-[0.2em] inline-flex items-center gap-3 shadow-[0_20px_50px_rgba(0,102,179,0.3)] transition-all hover:-translate-y-2 hover:shadow-[0_25px_60px_rgba(0,102,179,0.5)] active:scale-95 group"
                                style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                            >
                                <i className={`fas fa-${config.primaryCta.icon || "box-open"} group-hover:rotate-12 transition-transform`}></i>
                                {config.primaryCta.text}
                            </a>
                        )}
                        {config?.secondaryCta && (
                            <a
                                href={config.secondaryCta.href || "#solutions"}
                                className="bg-white/5 backdrop-blur-xl text-white px-10 py-5 rounded-full font-black text-xs uppercase tracking-[0.2em] inline-flex items-center gap-3 hover:bg-white/10 transition-all border border-white/10 shadow-xl"
                            >
                                <i className={`fas fa-${config.secondaryCta.icon || "file-invoice"}`}></i>
                                {config.secondaryCta.text}
                            </a>
                        )}
                    </div>

                    {/* Hero Stats */}
                    <div className="flex flex-wrap gap-12 lg:gap-20">
                        {config?.stats?.map((stat: any, idx: number) => (
                            <div key={idx} className="relative group">
                                <div className="text-4xl lg:text-5xl font-black text-white group-hover:text-[#00A6A6] transition-colors duration-500 tracking-tighter">{stat.value}</div>
                                <div className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em] mt-2 ml-1">{stat.label}</div>
                                <div className="absolute -left-4 top-1 w-0.5 h-full bg-gradient-to-b from-[#00A6A6] to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Bottom Gradient Fade */}
            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-[#F0F9FF] to-transparent"></div>

            {/* Scroll Indicator */}
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 transition-all">
                <div className="w-6 h-10 border-2 border-white/20 rounded-full flex justify-center p-2 backdrop-blur-sm">
                    <div className="w-1 h-2 bg-[#00A6A6] rounded-full animate-bounce"></div>
                </div>
            </div>
        </section>
    );
}

// =========================================
// TRUST STRIP
// =========================================
export function TrustStrip({ config }: { config: any }) {
    return (
        <section
            className="py-12 relative overflow-hidden"
            style={{ background: "linear-gradient(90deg, #F0F9FF 0%, #ffffff 50%, #F0F9FF 100%)" }}
        >
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#0066B3]/10 to-transparent"></div>
            <div className="max-w-7xl mx-auto px-6">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12 backdrop-blur-sm">
                    {config?.items?.map((item: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-4 justify-center group">
                            <div className="w-14 h-14 rounded-2xl bg-white shadow-lg shadow-[#0066B3]/5 flex items-center justify-center text-[#0066B3] transition-all duration-500 group-hover:bg-[#0066B3] group-hover:text-white group-hover:rotate-6">
                                <i className={`fas fa-${item.icon} text-xl`}></i>
                            </div>
                            <div>
                                <div className="font-black text-[#002D44] text-[10px] uppercase tracking-[0.1em]">{item.title}</div>
                                <div className="text-[10px] text-[#002D44]/40 font-bold uppercase tracking-widest mt-0.5">{item.subtitle}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#0066B3]/10 to-transparent"></div>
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
        <section id="products" className="py-24 bg-white relative overflow-hidden">
            <div className="absolute top-0 left-1/4 w-[50%] h-[50%] bg-[#0066B3]/5 blur-[120px] rounded-full"></div>

            <div className="max-w-7xl mx-auto px-6 relative">
                <div className="text-center mb-20">
                    {config?.badge && (
                        <span className="inline-block bg-[#F0F9FF] text-[#0066B3] text-[10px] font-black uppercase tracking-[0.3em] px-5 py-2 rounded-full mb-6 border border-[#0066B3]/10">
                            {config.badge}
                        </span>
                    )}
                    <h2 className="text-4xl md:text-5xl font-black text-[#002D44] mb-6 tracking-tighter">{config?.title || "Surgical Intelligence"}</h2>
                    {config?.subtitle && <p className="text-[#002D44]/60 max-w-2xl mx-auto font-medium">{config.subtitle}</p>}
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-10">
                    {displayCategories.map((cat: any, idx: number) => (
                        <Link
                            key={idx}
                            href={`/store/${slug}/products?category=${cat.slug || cat.name.toLowerCase().replace(/\s+/g, '-')}`}
                            className="group relative bg-white rounded-[2.5rem] overflow-hidden shadow-2xl shadow-gray-200/50 hover:shadow-[#0066B3]/20 transition-all duration-700 hover:-translate-y-4 border border-gray-100"
                        >
                            <div className="relative h-64 overflow-hidden bg-[#F0F9FF]">
                                {cat.image ? (
                                    <img
                                        src={cat.image}
                                        alt={cat.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-8xl grayscale opacity-20 group-hover:opacity-100 transition-all duration-700">{cat.icon || "🔬"}</div>
                                )}
                                <div className="absolute inset-0 bg-gradient-to-t from-[#002D44]/80 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition-opacity"></div>
                                <div className="absolute bottom-6 left-8 text-white">
                                    <h3 className="text-2xl font-black tracking-tight">{cat.name}</h3>
                                    <div className="w-8 h-1 bg-[#00A6A6] mt-2 group-hover:w-20 transition-all duration-500 rounded-full"></div>
                                </div>
                            </div>
                            <div className="p-10">
                                {cat.description && (
                                    <p className="text-[#002D44]/50 text-xs font-bold uppercase tracking-widest leading-loose mb-6 line-clamp-2">{cat.description}</p>
                                )}
                                <div className="flex items-center justify-between">
                                    <div className="flex flex-col">
                                        <span className="text-[10px] font-black text-[#0066B3] uppercase tracking-[0.2em]">Inventory</span>
                                        <span className="text-sm font-black text-[#002D44] mt-1">
                                            {cat.productCount || cat._count?.products || "120"}+ Units
                                        </span>
                                    </div>
                                    <div className="w-12 h-12 rounded-2xl bg-[#F0F9FF] text-[#0066B3] flex items-center justify-center group-hover:bg-[#0066B3] group-hover:text-white transition-all duration-500 transform group-hover:rotate-[360deg]">
                                        <i className="fas fa-arrow-right"></i>
                                    </div>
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

    const filters = config?.filters || ["All Products", "Diagnostic", "Surgical", "PPE"];

    return (
        <section className="py-24 bg-[#F0F9FF] relative overflow-hidden">
            <div className="absolute bottom-0 right-0 w-[40%] h-[40%] bg-[#00A6A6]/5 blur-[150px] rounded-full"></div>

            <div className="max-w-7xl mx-auto px-6 relative">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-16 gap-8">
                    <div>
                        <span className="inline-block bg-white text-[#00A6A6] text-[10px] font-black px-5 py-2 rounded-full mb-6 shadow-sm border border-[#00A6A6]/10 tracking-[0.3em] uppercase">
                            {config?.badge || "PRO-GRADE EQUIPMENT"}
                        </span>
                        <h2 className="text-4xl md:text-5xl font-black text-[#002D44] tracking-tighter">{config?.title || "Bestselling Intelligence"}</h2>
                    </div>
                    {config?.showFilters && (
                        <div className="flex flex-wrap gap-2 p-1.5 bg-gray-200/50 backdrop-blur-md rounded-2xl border border-white/40">
                            {filters.map((filter: string) => (
                                <button
                                    key={filter}
                                    onClick={() => setActiveFilter(filter)}
                                    className={`px-6 py-3 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all duration-500 ${activeFilter === filter
                                        ? "bg-[#0066B3] text-white shadow-xl shadow-[#0066B3]/30 translate-y-[-2px]"
                                        : "text-[#002D44]/50 hover:text-[#002D44] hover:bg-white/50"
                                        }`}
                                >
                                    {filter}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {products?.slice(0, config?.limit || 8).map((product: any, idx: number) => (
                        <div
                            key={product.id || idx}
                            className="bg-white rounded-[2rem] border border-white overflow-hidden shadow-2xl shadow-gray-200/40 hover:shadow-[#0066B3]/10 transition-all duration-500 hover:-translate-y-3 group"
                        >
                            <Link href={`/store/${slug}/product/${product.slug}`} className="relative h-72 block overflow-hidden bg-gray-50/50 p-6">
                                <div className="w-full h-full relative z-10 flex items-center justify-center">
                                    {product.images?.[0]?.url ? (
                                        <img
                                            src={product.images[0].url}
                                            alt={product.name}
                                            className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700 drop-shadow-2xl"
                                        />
                                    ) : (
                                        <div className="text-6xl grayscale group-hover:grayscale-0 transition-all duration-700">📦</div>
                                    )}
                                </div>

                                {/* Hover Gradient Overlay */}
                                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0066B3]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>

                                {product.isFeatured && (
                                    <div className="absolute top-4 left-4 bg-[#002D44] text-white text-[9px] font-black px-3 py-1.5 rounded-lg tracking-[0.2em] z-20 shadow-xl shadow-black/20 uppercase">
                                        ESSENTIAL
                                    </div>
                                )}
                            </Link>
                            <div className="p-8">
                                <div className="text-[10px] text-[#00A6A6] font-black mb-2 uppercase tracking-[0.2em]">
                                    {product.brand ? `${product.brand} • ` : ""}{product.category?.name || "Medical Systems"}
                                </div>
                                <Link href={`/store/${slug}/product/${product.slug}`}>
                                    <h3 className="font-black text-[#002D44] text-lg mb-2 hover:text-[#0066B3] transition-colors leading-tight tracking-tight">{product.name}</h3>
                                </Link>
                                <div className="flex items-baseline gap-2 mb-6">
                                    <span className="text-[#0066B3] font-black text-2xl tracking-tighter">₹{product.price}</span>
                                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">per unit</span>
                                </div>

                                <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                                    <div className="text-[10px] font-black text-[#002D44]/40 uppercase tracking-widest">
                                        {config?.showMOQ && product.moq ? `MOQ: ${product.moq}` : "INSTOCK"}
                                    </div>
                                    <div className="flex gap-2">
                                        <Link
                                            href={`/store/${slug}/product/${product.slug}`}
                                            className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center text-[#002D44] hover:bg-gray-100 transition-colors"
                                        >
                                            <i className="fas fa-expand text-sm"></i>
                                        </Link>
                                        <button className="w-10 h-10 rounded-xl bg-[#0066B3] text-white flex items-center justify-center hover:bg-[#002D44] hover:shadow-xl hover:shadow-[#002D44]/20 transition-all active:scale-90">
                                            <i className="fas fa-shopping-cart text-sm"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div className="text-center mt-20">
                    <Link
                        href={`/store/${slug}/products`}
                        className="group relative inline-flex items-center gap-4 bg-[#002D44] text-white px-10 py-5 rounded-full font-black text-xs uppercase tracking-[0.3em] overflow-hidden transition-all hover:-translate-y-2 hover:shadow-2xl shadow-black/10"
                    >
                        <span className="relative z-10 font-black">Open Complete Catalog</span>
                        <i className="fas fa-chevron-right relative z-10 group-hover:translate-x-2 transition-transform"></i>
                        <div className="absolute inset-0 bg-gradient-to-r from-[#0066B3] to-[#00A6A6] opacity-0 group-hover:opacity-100 transition-opacity"></div>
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
        <section id="about" className="py-24 bg-white relative overflow-hidden">
            <div className="absolute top-1/2 right-0 w-[60%] h-[60%] bg-[#F0F9FF] blur-[200px] rounded-full -translate-y-1/2"></div>

            <div className="max-w-7xl mx-auto px-6 relative">
                <div className="grid lg:grid-cols-2 gap-24 items-center">
                    <div>
                        <span className="inline-block bg-[#F0F9FF] text-[#0066B3] text-[10px] font-black uppercase tracking-[0.3em] px-5 py-2 rounded-full mb-8 border border-[#0066B3]/10">
                            {config?.badge || "OPERATIONAL EXCELLENCE"}
                        </span>
                        <h2 className="text-4xl md:text-5xl font-black text-[#002D44] mb-8 tracking-tighter leading-tight">{config?.title}</h2>
                        <p className="text-[#002D44]/60 mb-12 leading-relaxed font-medium text-lg">{config?.description}</p>

                        <div className="grid sm:grid-cols-2 gap-8">
                            {config?.features?.map((feature: any, idx: number) => (
                                <div key={idx} className="group relative p-8 rounded-[2rem] bg-white shadow-xl shadow-gray-100 hover:shadow-[#0066B3]/10 transition-all duration-500 border border-gray-50 overflow-hidden">
                                    <div className="absolute top-0 right-0 w-24 h-24 bg-[#F0F9FF] rounded-bl-full -mr-12 -mt-12 transition-all group-hover:bg-[#0066B3] group-hover:scale-[3] duration-700"></div>

                                    <div
                                        className="w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-6 relative z-10 shadow-lg"
                                        style={{ backgroundColor: feature.color || colors.primary }}
                                    >
                                        <i className={`fas fa-${feature.icon} text-lg`}></i>
                                    </div>
                                    <h4 className="font-black text-[#002D44] mb-3 relative z-10 group-hover:text-white transition-colors duration-500">{feature.title}</h4>
                                    <p className="text-[#002D44]/50 text-xs font-bold leading-relaxed relative z-10 group-hover:text-white/80 transition-colors duration-500 uppercase tracking-widest">{feature.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative">
                        <div className="relative rounded-[3rem] overflow-hidden shadow-2xl shadow-[#002D44]/20 border-[12px] border-white">
                            <img
                                src={config?.images?.[0] || "/themes/healthcare/lab-hero.png"}
                                alt="Excellence"
                                className="w-full h-full object-cover aspect-[4/5] hover:scale-110 transition-transform duration-1000"
                            />

                            {/* Floating Stats Card */}
                            <div className="absolute bottom-10 left-10 right-10 bg-white/10 backdrop-blur-2xl p-8 rounded-[2rem] border border-white/20 shadow-2xl">
                                <div className="flex items-center gap-4 mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-[#00A6A6] flex items-center justify-center text-white shadow-lg">
                                        <i className="fas fa-microscope text-xl"></i>
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-black text-white/60 uppercase tracking-widest">Global Precision</div>
                                        <div className="text-lg font-black text-white">Advanced Diagnostics</div>
                                    </div>
                                </div>
                                <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-[#00A6A6] w-[88%] animate-pulse"></div>
                                </div>
                            </div>
                        </div>

                        {/* Decorative Elements */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-[#0066B3] to-[#00A6A6] rounded-full blur-3xl opacity-20"></div>
                        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-[#00A6A6] rounded-full blur-[100px] opacity-10"></div>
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
        <section id="quality" className="py-24 bg-[#F0F9FF] relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 relative">
                <div className="text-center mb-20">
                    <span className="inline-block bg-white text-[#10B981] text-[10px] font-black uppercase tracking-[0.3em] px-5 py-2 rounded-full mb-6 shadow-sm border border-[#10B981]/10">
                        {config?.badge || "CERTIFIED PRECISION"}
                    </span>
                    <h2 className="text-4xl md:text-5xl font-black text-[#002D44] mb-6 tracking-tighter leading-tight">{config?.title}</h2>
                    <p className="text-[#002D44]/50 max-w-2xl mx-auto font-bold uppercase tracking-widest text-sm">{config?.subtitle}</p>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {config?.certifications?.map((cert: any, idx: number) => (
                        <div
                            key={idx}
                            className="group bg-white rounded-[2.5rem] p-10 text-center shadow-xl shadow-gray-200/50 hover:shadow-[#10B981]/10 transition-all duration-500 hover:-translate-y-2 border border-white"
                        >
                            <div className="w-24 h-24 bg-[#F0F9FF] rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner relative group-hover:rotate-[360deg] transition-transform duration-1000">
                                <div className="absolute inset-0 rounded-full border-2 border-dashed border-[#10B981]/20 group-hover:border-[#10B981] transition-colors"></div>
                                {cert.logo === "iso" && <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/e/e0/ISO_Logo_%28Red_square%29.svg/100px-ISO_Logo_%28Red_square%29.svg.png" alt="ISO" className="w-14 h-14 object-contain relative z-10" />}
                                {cert.logo === "ce" && <span className="text-3xl font-black text-[#0066B3] relative z-10">CE</span>}
                                {cert.logo === "who" && <span className="text-2xl font-black text-[#10B981] relative z-10">WHO</span>}
                                {cert.logo === "fda" && <span className="text-2xl font-black text-[#00A6A6] relative z-10">FDA</span>}
                            </div>
                            <h4 className="font-black text-[#002D44] text-lg mb-3 tracking-tight">{cert.name}</h4>
                            <p className="text-[#002D44]/40 text-[10px] font-black uppercase tracking-[0.15em] leading-loose">{cert.description}</p>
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
            className="py-24 relative overflow-hidden"
            style={{ background: `linear-gradient(135deg, #002D44 0%, #0066B3 100%)` }}
        >
            {/* Animated Background Layers */}
            <div className="absolute top-0 right-0 w-[60%] h-full bg-[#00A6A6]/10 blur-[150px] -skew-x-12 translate-x-1/2"></div>

            <div className="max-w-7xl mx-auto px-6 relative">
                <div className="grid lg:grid-cols-2 gap-20 items-center">
                    <div className="text-white">
                        <span className="inline-block bg-white/10 backdrop-blur-md text-[#00A6A6] text-[10px] font-black uppercase tracking-[0.3em] px-5 py-2 rounded-full mb-8 border border-white/10 shadow-2xl">
                            {config?.badge || "GLOBAL LOGISTICS NETWORK"}
                        </span>
                        <h2 className="text-4xl md:text-6xl font-black mb-10 tracking-tighter leading-tight">
                            {config?.title} <span className="text-[#00A6A6] block">{config?.titleHighlight}</span>
                        </h2>
                        <p className="text-white/60 mb-12 leading-relaxed font-medium text-lg max-w-xl">{config?.description}</p>

                        <div className="grid sm:grid-cols-2 gap-6 mb-12">
                            {config?.features?.map((feature: any, idx: number) => (
                                <div key={idx} className="bg-white/5 backdrop-blur-xl rounded-[2rem] p-8 border border-white/10 hover:bg-white/10 transition-colors group">
                                    <div className="w-14 h-14 rounded-2xl bg-[#00A6A6]/20 flex items-center justify-center text-[#00A6A6] mb-6 group-hover:scale-110 transition-transform">
                                        <i className={`fas fa-${feature.icon} text-2xl`}></i>
                                    </div>
                                    <h4 className="font-black mb-2 tracking-tight">{feature.title}</h4>
                                    <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.1em] leading-relaxed">{feature.description}</p>
                                </div>
                            ))}
                        </div>

                        <button className="group relative inline-flex items-center gap-4 bg-white text-[#002D44] px-10 py-5 rounded-full font-black text-xs uppercase tracking-[0.3em] overflow-hidden transition-all hover:-translate-y-2 hover:shadow-[0_20px_50px_rgba(255,255,255,0.2)]">
                            <span className="relative z-10">{config?.ctaButton?.text || "Distributor Enrollment"}</span>
                            <i className={`fas fa-${config?.ctaButton?.icon || "globe-americas"} relative z-10 group-hover:rotate-12 transition-transform`}></i>
                            <div className="absolute inset-0 bg-[#00A6A6] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                        </button>
                    </div>

                    <div className="relative">
                        <div className="bg-white/5 backdrop-blur-3xl rounded-[3rem] p-12 border border-white/10 shadow-2xl relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-[#00A6A6]/10 via-transparent to-transparent"></div>

                            {/* World Map Visual with Pulsing Points */}
                            <svg viewBox="0 0 800 400" className="w-full h-auto relative z-10">
                                <defs>
                                    <radialGradient id="nodeGradient">
                                        <stop offset="0%" stopColor="#00A6A6" />
                                        <stop offset="100%" stopColor="transparent" />
                                    </radialGradient>
                                </defs>
                                <ellipse cx="400" cy="200" rx="380" ry="180" fill="none" stroke="white" strokeWidth="0.5" opacity="0.1" />
                                <ellipse cx="400" cy="200" rx="280" ry="130" fill="none" stroke="white" strokeWidth="0.5" opacity="0.1" />

                                <circle cx="180" cy="160" r="4" fill="#00A6A6">
                                    <animate attributeName="r" values="4;8;4" dur="2s" repeatCount="indefinite" />
                                    <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite" />
                                </circle>
                                <circle cx="320" cy="140" r="4" fill="#00A6A6">
                                    <animate attributeName="r" values="4;8;4" dur="3s" repeatCount="indefinite" />
                                </circle>
                                <g className="hq-node">
                                    <circle cx="420" cy="180" r="12" fill="#00A6A6" opacity="0.2">
                                        <animate attributeName="r" values="12;24;12" dur="4s" repeatCount="indefinite" />
                                    </circle>
                                    <circle cx="420" cy="180" r="6" fill="#10B981" />
                                    <text x="435" y="185" fill="white" fontSize="12" fontWeight="900" className="uppercase tracking-widest opacity-60">HQ System</text>
                                </g>
                                <circle cx="520" cy="150" r="4" fill="#00A6A6" />
                                <circle cx="600" cy="220" r="5" fill="#00A6A6">
                                    <animate attributeName="opacity" values="1;0.2;1" dur="2.5s" repeatCount="indefinite" />
                                </circle>
                            </svg>

                            <div className="mt-12 flex flex-wrap justify-center gap-3 relative z-10">
                                {config?.countries?.map((country: string, idx: number) => (
                                    <span key={idx} className="bg-white/5 backdrop-blur-md text-white/60 text-[8px] font-black uppercase tracking-widest px-4 py-2 rounded-lg border border-white/5 hover:bg-white/20 hover:text-white transition-all cursor-default">
                                        {country}
                                    </span>
                                ))}
                                <span className="bg-[#00A6A6] text-white text-[8px] font-black uppercase tracking-widest px-4 py-2 rounded-lg shadow-lg">+24 GLOBAL NODES</span>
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
export function QuoteForm({ config, tenant }: { config: any; tenant: any }) {
    const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("sending");
        setTimeout(() => setStatus("success"), 1500);
    };

    return (
        <section id="contact" className="py-24 bg-white relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-[0.02]"></div>

            <div className="max-w-7xl mx-auto px-6 relative">
                <div className="grid lg:grid-cols-2 gap-24 items-center">
                    <div>
                        <span className="inline-block bg-[#F0F9FF] text-[#0066B3] text-[10px] font-black uppercase tracking-[0.3em] px-6 py-2.5 rounded-full mb-8 border border-[#0066B3]/10">
                            {config?.badge || "GLOBAL PROCUREMENT"}
                        </span>
                        <h2 className="text-4xl md:text-6xl font-black text-[#002D44] mb-10 tracking-tighter leading-tight">
                            {config?.title || "Request Wholesale Intelligence"}
                        </h2>
                        <p className="text-[#002D44]/60 mb-12 leading-relaxed font-medium text-lg max-w-xl">
                            {config?.description || "Connect with our enterprise logistics team for high-volume surgical and diagnostic supply chains."}
                        </p>

                        <div className="space-y-8">
                            {config?.contactInfo?.map((info: any, idx: number) => (
                                <div key={idx} className="flex items-center gap-6 group">
                                    <div className="w-14 h-14 rounded-2xl bg-[#F0F9FF] text-[#0066B3] flex items-center justify-center shadow-lg group-hover:bg-[#0066B3] group-hover:text-white transition-all duration-500 transform group-hover:-rotate-6">
                                        <i className={`fas fa-${info.icon} text-lg`}></i>
                                    </div>
                                    <div>
                                        <div className="text-[10px] font-black text-[#0066B3] uppercase tracking-[0.2em] mb-1">{info.label}</div>
                                        <div className="text-lg font-black text-[#002D44] tracking-tight">{info.value}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="relative">
                        <div className="bg-[#002D44] rounded-[3rem] p-12 shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-[#00A6A6]/10 blur-[100px] -mr-32 -mt-32"></div>

                            {status === "success" ? (
                                <div className="py-20 text-center animate-in fade-in zoom-in duration-700">
                                    <div className="w-24 h-24 bg-[#10B981] rounded-full flex items-center justify-center mx-auto mb-8 shadow-2xl shadow-[#10B981]/40">
                                        <i className="fas fa-check text-4xl text-white"></i>
                                    </div>
                                    <h3 className="text-3xl font-black text-white mb-4 tracking-tighter">Intelligence Logged</h3>
                                    <p className="text-white/60 font-medium tracking-wide">Our procurement specialists will contact you within 4 hours.</p>
                                    <button
                                        onClick={() => setStatus("idle")}
                                        className="mt-10 text-[10px] font-black uppercase tracking-[0.3em] px-8 py-4 border border-white/20 rounded-full text-white hover:bg-white/10 transition-colors"
                                    >
                                        Log New Request
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Full Name</label>
                                            <input
                                                type="text"
                                                required
                                                placeholder="John Doe"
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-white/20 focus:outline-none focus:border-[#00A6A6] focus:bg-white/10 transition-all font-medium"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Corporate Email</label>
                                            <input
                                                type="email"
                                                required
                                                placeholder="john@hospital.com"
                                                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-white/20 focus:outline-none focus:border-[#00A6A6] focus:bg-white/10 transition-all font-medium"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Volume Requirement</label>
                                        <select className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white focus:outline-none focus:border-[#00A6A6] focus:bg-white/10 transition-all font-medium appearance-none">
                                            <option className="bg-[#002D44]">Standard Wholesale</option>
                                            <option className="bg-[#002D44]">Export Logistics</option>
                                            <option className="bg-[#002D44]">Clinical Supply Chain</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-black text-white/40 uppercase tracking-widest ml-1">Message Detail</label>
                                        <textarea
                                            required
                                            rows={4}
                                            placeholder="Specify SKUs and Logistics requirements..."
                                            className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-white/20 focus:outline-none focus:border-[#00A6A6] focus:bg-white/10 transition-all font-medium resize-none"
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={status === "sending"}
                                        className="w-full h-16 bg-gradient-to-r from-[#00A6A6] to-[#0066B3] text-white rounded-full font-black text-xs uppercase tracking-[0.3em] flex items-center justify-center gap-3 shadow-2xl shadow-blue-500/20 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 group mt-4"
                                    >
                                        {status === "sending" ? (
                                            <i className="fas fa-circle-notch animate-spin"></i>
                                        ) : (
                                            <>
                                                <span>Transmit Request</span>
                                                <i className="fas fa-paper-plane group-hover:translate-x-2 group-hover:-translate-y-2 transition-transform"></i>
                                            </>
                                        )}
                                    </button>
                                </form>
                            )}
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
        <section className="py-24 bg-[#002D44] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-white/5"></div>

            <div className="max-w-7xl mx-auto px-6">
                <div className="text-center mb-20">
                    <span className="inline-block bg-white/5 backdrop-blur-md text-[#00A6A6] text-[10px] font-black uppercase tracking-[0.3em] px-6 py-2.5 rounded-full mb-8 border border-white/10">
                        {config?.badge || "GLOBAL INTELLIGENCE FEEDBACK"}
                    </span>
                    <h2 className="text-4xl md:text-5xl font-black text-white mb-6 tracking-tighter leading-tight">Trusted by Medical Leaders</h2>
                </div>

                <div className="grid md:grid-cols-3 gap-10">
                    {config?.testimonials?.map((t: any, idx: number) => (
                        <div key={idx} className="group bg-white/5 backdrop-blur-xl p-10 rounded-[3rem] border border-white/10 shadow-2xl hover:bg-white/10 transition-all duration-500 hover:-translate-y-2 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-[#00A6A6]/20 to-transparent rounded-bl-full"></div>

                            <div className="flex text-[#00A6A6] gap-1 mb-8">
                                <i className="fas fa-star text-xs"></i>
                                <i className="fas fa-star text-xs"></i>
                                <i className="fas fa-star text-xs"></i>
                                <i className="fas fa-star text-xs"></i>
                                <i className="fas fa-star text-xs"></i>
                            </div>

                            <p className="text-white/70 italic text-lg leading-relaxed mb-10 group-hover:text-white transition-colors">"{t.quote}"</p>

                            <div className="flex items-center gap-4 pt-8 border-t border-white/5">
                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#0066B3] to-[#00A6A6] flex items-center justify-center text-white font-black text-xl shadow-lg">
                                    {t.author[0]}
                                </div>
                                <div className="text-left">
                                    <div className="font-black text-white uppercase tracking-wider text-xs">{t.author}</div>
                                    <div className="text-[10px] font-black text-[#00A6A6] uppercase tracking-[0.2em] mt-1">{t.position}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="absolute bottom-0 left-0 w-full h-[1px] bg-white/5"></div>
        </section>
    );
}

// =========================================
// HEALTHCARE FOOTER
// =========================================
export function HealthcareFooter({ config, tenant, menu }: { config: any; tenant: any; menu?: any }) {
    return (
        <footer id="contact" className="bg-[#001D2C] text-white pt-24 pb-12 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-[#00A6A6]/20 to-transparent"></div>

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-16 mb-20">
                    {/* Company Info */}
                    <div className="lg:col-span-2">
                        <div className="flex items-center gap-4 mb-8">
                            <div
                                className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl relative overflow-hidden"
                                style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                            >
                                <div className="absolute inset-0 bg-[#002D44]/20"></div>
                                <i className="fas fa-plus-circle text-white text-2xl relative z-10"></i>
                            </div>
                            <div>
                                <h2 className="text-2xl font-black tracking-tighter">{config?.logoText || tenant?.name}</h2>
                                <p className="text-[10px] text-[#00A6A6] font-black uppercase tracking-[0.2em] mt-0.5">{config?.logoSubtext || "Global Logistics & Intelligence"}</p>
                            </div>
                        </div>
                        <p className="text-white/40 mb-10 max-w-sm leading-relaxed font-medium text-sm">
                            {config?.description || "Empowering healthcare institutions worldwide with precision-engineered clinical supplies and advanced logistics intelligence."}
                        </p>
                        <div className="flex gap-4">
                            {config?.socialLinks?.map((link: any, idx: number) => (
                                <a
                                    key={idx}
                                    href={link.url}
                                    className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center hover:bg-[#0066B3] hover:shadow-xl hover:shadow-blue-500/20 transition-all duration-500"
                                >
                                    <i className={`fab fa-${link.platform} text-lg`}></i>
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Dynamic Menu Column (Primary) */}
                    {menu && (
                        <div>
                            <h3 className="text-[10px] font-black text-[#00A6A6] uppercase tracking-[0.3em] mb-8">{menu.name}</h3>
                            <ul className="space-y-4">
                                {menu.items?.map((link: any, linkIdx: number) => (
                                    <li key={linkIdx}>
                                        <a href={link.url} className="text-white/40 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest flex items-center gap-2 group">
                                            <span className="w-1 h-1 bg-[#00A6A6] rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></span>
                                            {link.title}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}

                    {/* Link Columns */}
                    {config?.columns?.map((column: any, idx: number) => (
                        <div key={idx}>
                            <h3 className="text-[10px] font-black text-[#00A6A6] uppercase tracking-[0.3em] mb-8">{column.title}</h3>
                            <ul className="space-y-4">
                                {column.links?.map((link: any, linkIdx: number) => (
                                    <li key={linkIdx}>
                                        <a href={link.url} className="text-white/40 hover:text-white transition-colors text-xs font-bold uppercase tracking-widest flex items-center gap-2 group">
                                            <span className="w-1 h-1 bg-[#00A6A6] rounded-full opacity-0 group-hover:opacity-100 transition-opacity"></span>
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}

                    {/* Contact Detail */}
                    <div>
                        <h3 className="text-[10px] font-black text-[#00A6A6] uppercase tracking-[0.3em] mb-8">HQ & Support</h3>
                        <ul className="space-y-6">
                            <li className="flex items-start gap-4">
                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[#00A6A6] shrink-0">
                                    <i className="fas fa-map-marker-alt text-xs"></i>
                                </div>
                                <span className="text-white/40 text-xs font-medium leading-loose break-words">{config?.contact?.address || "Global Tech Park, \nBangalore, KA 560103"}</span>
                            </li>
                            <li className="flex items-center gap-4 group">
                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[#00A6A6] shrink-0 group-hover:bg-[#00A6A6] group-hover:text-white transition-colors">
                                    <i className="fas fa-phone-alt text-xs"></i>
                                </div>
                                <a href={`tel:${config?.contact?.phone}`} className="text-white font-black text-xs tracking-widest">{config?.contact?.phone || "+91 80 4567 8900"}</a>
                            </li>
                            <li className="flex items-center gap-4 group">
                                <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-[#00A6A6] shrink-0 group-hover:bg-[#00A6A6] group-hover:text-white transition-colors">
                                    <i className="fas fa-envelope text-xs"></i>
                                </div>
                                <a href={`mailto:${config?.contact?.email}`} className="text-white/40 hover:text-white transition-colors text-xs font-bold tracking-widest">{config?.contact?.email || "intelligence@lumina.com"}</a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="text-[10px] font-black text-white/20 uppercase tracking-[0.2em]">
                        {config?.copyright || `© ${new Date().getFullYear()} ${tenant?.name}. SYSTEM OPERATIONAL.`}
                    </div>
                    <div className="flex gap-8 text-[10px] font-black uppercase tracking-widest">
                        {config?.bottomLinks?.map((link: any, idx: number) => (
                            <a key={idx} href={link.url} className="text-white/20 hover:text-[#00A6A6] transition-colors uppercase">
                                {link.label}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}
