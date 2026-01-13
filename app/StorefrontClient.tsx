"use client";

import Link from "next/link";
import { useCart } from "@/contexts/CartContext";
import { useState, useEffect } from "react";

interface StorefrontClientProps {
    tenant: any;
    products: any[];
    categories: any[];
    themeConfig: any;
}

export default function StorefrontClient({ tenant, products, categories, themeConfig }: StorefrontClientProps) {
    const { itemCount } = useCart();
    const [currentSlide, setCurrentSlide] = useState(0);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Extract theme configuration
    const theme = themeConfig?.theme || {};
    const colors = theme.colors || {};
    const announcement = themeConfig?.announcement || {};
    const navigation = themeConfig?.navigation || {};
    const heroSlides = themeConfig?.heroSlides || [];
    const sections = themeConfig?.sections || [];
    const footer = themeConfig?.footer || {};

    // Hero slider auto-play
    useEffect(() => {
        if (heroSlides.length > 1) {
            const interval = setInterval(() => {
                setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
            }, 5000);
            return () => clearInterval(interval);
        }
    }, [heroSlides.length]);

    return (
        <div className="min-h-screen bg-white">
            {/* Google Fonts */}
            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap');
                
                * {
                    font-family: 'Poppins', sans-serif;
                }
                
                h1, h2, h3, h4, h5, h6, .heading-font {
                    font-family: 'Jost', sans-serif;
                }
                
                .letter-spacing-wide {
                    letter-spacing: 0.2em;
                }
                
                .letter-spacing-wider {
                    letter-spacing: 0.3em;
                }
            `}</style>

            {/* Announcement Bar */}
            {announcement.enabled && (
                <div
                    className="py-2 text-center text-xs tracking-widest uppercase"
                    style={{
                        backgroundColor: announcement.bgColor || '#000',
                        color: announcement.textColor || '#fff'
                    }}
                >
                    <p>{announcement.text}</p>
                </div>
            )}

            {/* Sticky Header */}
            <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16 lg:h-20">

                        {/* Logo */}
                        <Link href="/" className="flex-shrink-0">
                            <h1 className="text-2xl lg:text-3xl font-bold tracking-[0.3em] heading-font">
                                {tenant.name || 'LUXE'}
                            </h1>
                        </Link>

                        {/* Desktop Navigation */}
                        <nav className="hidden lg:flex items-center space-x-8">
                            {navigation.items?.map((item: any, idx: number) => (
                                <div key={idx} className="relative group">
                                    <Link
                                        href={item.href || '#'}
                                        className={`text-sm uppercase letter-spacing-wide font-medium hover:text-gray-600 transition-colors ${item.highlighted ? 'text-red-600' : ''
                                            }`}
                                    >
                                        {item.label}
                                    </Link>

                                    {/* Mega Menu */}
                                    {item.megaMenu?.enabled && (
                                        <div className="absolute top-full left-0 w-64 bg-white shadow-xl border border-gray-100 p-6 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300">
                                            <ul className="space-y-3">
                                                {item.megaMenu.items?.map((subItem: any, subIdx: number) => (
                                                    <li key={subIdx}>
                                                        <Link
                                                            href={subItem.href || '#'}
                                                            className="text-sm text-gray-600 hover:text-black transition-colors"
                                                        >
                                                            {subItem.label}
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </nav>

                        {/* Icons */}
                        <div className="flex items-center space-x-4 lg:space-x-6">
                            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors" aria-label="Search">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </button>
                            <button className="p-2 hover:bg-gray-100 rounded-full transition-colors relative" aria-label="Cart">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                </svg>
                                {itemCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-xs rounded-full flex items-center justify-center">
                                        {itemCount}
                                    </span>
                                )}
                            </button>

                            {/* Mobile Menu Button */}
                            <button
                                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                                className="lg:hidden p-2 hover:bg-gray-100 rounded-full transition-colors"
                                aria-label="Menu"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="lg:hidden bg-white border-t border-gray-100">
                        <nav className="px-4 py-6 space-y-4">
                            {navigation.items?.map((item: any, idx: number) => (
                                <Link
                                    key={idx}
                                    href={item.href || '#'}
                                    className={`block text-sm uppercase letter-spacing-wide font-medium ${item.highlighted ? 'text-red-600' : ''
                                        }`}
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                    </div>
                )}
            </header>

            {/* Hero Slider */}
            {heroSlides.length > 0 && (
                <section className="relative h-[60vh] sm:h-[70vh] lg:h-[85vh] overflow-hidden bg-gray-100">
                    <div className="relative h-full">
                        {heroSlides.map((slide: any, idx: number) => (
                            <div
                                key={slide.id}
                                className={`absolute inset-0 transition-opacity duration-800 ${idx === currentSlide ? 'opacity-100' : 'opacity-0'
                                    }`}
                            >
                                <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent z-10"></div>
                                <img
                                    src={slide.image}
                                    alt={slide.title}
                                    className="w-full h-full object-cover"
                                />
                                <div className="absolute inset-0 z-20 flex items-center">
                                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                                        <div className="max-w-xl">
                                            <p className="text-white/80 text-sm uppercase letter-spacing-wider mb-4">
                                                {slide.subtitle}
                                            </p>
                                            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white uppercase letter-spacing-wide heading-font mb-6">
                                                {slide.title}
                                            </h2>
                                            <p className="text-white/90 text-lg mb-8">
                                                {slide.description}
                                            </p>
                                            <Link
                                                href={slide.cta?.href || '/shop'}
                                                className="inline-block bg-white text-black px-8 py-4 text-sm uppercase letter-spacing-wide font-semibold hover:bg-gray-100 transition-colors"
                                            >
                                                {slide.cta?.text || 'Shop Now'}
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Slider Dots */}
                    {heroSlides.length > 1 && (
                        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-30 flex space-x-3">
                            {heroSlides.map((_: any, idx: number) => (
                                <button
                                    key={idx}
                                    onClick={() => setCurrentSlide(idx)}
                                    className={`w-3 h-3 rounded-full transition-colors ${idx === currentSlide ? 'bg-white' : 'bg-white/50'
                                        }`}
                                    aria-label={`Slide ${idx + 1}`}
                                />
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* Category Strip */}
            {categories.length > 0 && (
                <section className="py-12 lg:py-16 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h3 className="text-3xl font-black text-gray-900 mb-8">Shop by Category</h3>
                        <div className="grid grid-cols-3 sm:grid-cols-5 gap-6 lg:gap-10">
                            {categories.slice(0, 5).map((category) => (
                                <Link
                                    key={category.id}
                                    href={`/category/${category.slug}`}
                                    className="flex flex-col items-center group"
                                >
                                    <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full overflow-hidden bg-gray-100 mb-4">
                                        {category.image ? (
                                            <img
                                                src={category.image}
                                                alt={category.name}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-4xl">
                                                {category.icon || '📦'}
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-xs sm:text-sm uppercase letter-spacing-wide font-medium">
                                        {category.name}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Products - Best Sellers */}
            {products.length > 0 && (
                <section className="py-12 lg:py-20 bg-gray-50">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase letter-spacing-wide heading-font mb-4">
                                Best Sellers
                            </h2>
                            <p className="text-gray-600 max-w-2xl mx-auto">
                                Our most-loved products, handpicked by beauty enthusiasts worldwide
                            </p>
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                            {products.slice(0, 8).map((product) => (
                                <Link
                                    key={product.id}
                                    href={`/store/${tenant.slug}/product/${product.slug}`}
                                    className="bg-white group"
                                >
                                    <div className="relative overflow-hidden">
                                        {product.images?.[0]?.url ? (
                                            <img
                                                src={product.images[0].url}
                                                alt={product.name}
                                                className="w-full aspect-square object-cover group-hover:scale-108 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full aspect-square bg-gray-100 flex items-center justify-center text-6xl">
                                                📦
                                            </div>
                                        )}
                                        <button className="absolute bottom-4 left-4 right-4 bg-black text-white py-3 text-xs uppercase letter-spacing-wide font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            Quick View
                                        </button>
                                    </div>
                                    <div className="p-4">
                                        <h3 className="text-sm uppercase letter-spacing-wide font-medium mb-2 heading-font line-clamp-2">
                                            {product.name}
                                        </h3>
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold">₹{product.price}</span>
                                            {product.compareAtPrice && (
                                                <>
                                                    <span className="text-gray-400 line-through text-sm">
                                                        ₹{product.compareAtPrice}
                                                    </span>
                                                    <span className="text-green-600 text-xs font-medium">
                                                        {Math.round((1 - product.price / product.compareAtPrice) * 100)}% OFF
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        <div className="text-center mt-10">
                            <Link
                                href="/shop"
                                className="inline-block bg-black text-white px-10 py-4 text-sm uppercase letter-spacing-wide font-medium hover:bg-gray-800 transition-colors"
                            >
                                View All Products
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* Product Slider - New Launches */}
            {sections.find((s: any) => s.type === 'product-slider' && s.enabled) && products.length > 0 && (
                <section className="py-12 lg:py-20 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase letter-spacing-wide heading-font">
                                    New Launches
                                </h2>
                                <p className="text-gray-600 mt-2">Fresh arrivals you'll love</p>
                            </div>
                        </div>

                        <div className="flex gap-4 lg:gap-6 overflow-x-auto pb-4 scroll-smooth">
                            {products.slice(0, 6).map((product) => (
                                <Link
                                    key={product.id}
                                    href={`/store/${tenant.slug}/product/${product.slug}`}
                                    className="bg-white flex-shrink-0 w-64 lg:w-72 group"
                                >
                                    <div className="relative overflow-hidden">
                                        <span className="absolute top-3 left-3 z-10 bg-red-500 text-white text-xs uppercase px-3 py-1 tracking-wider">New</span>
                                        {product.images?.[0]?.url ? (
                                            <img
                                                src={product.images[0].url}
                                                alt={product.name}
                                                className="w-full aspect-square object-cover group-hover:scale-108 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full aspect-square bg-gray-100 flex items-center justify-center text-6xl">📦</div>
                                        )}
                                        <button className="absolute bottom-4 left-4 right-4 bg-black text-white py-3 text-xs uppercase letter-spacing-wide font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                            Add to Cart
                                        </button>
                                    </div>
                                    <div className="p-4">
                                        <h3 className="text-sm uppercase letter-spacing-wide font-medium mb-2 heading-font line-clamp-2">
                                            {product.name}
                                        </h3>
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold">₹{product.price}</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Promo Banner */}
            {sections.find((s: any) => s.type === 'promo-banner' && s.enabled) && (
                <section className="relative py-20 lg:py-32 bg-black overflow-hidden">
                    <div className="absolute inset-0 opacity-40">
                        <img
                            src="https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=1920&q=80"
                            alt="Promo"
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <p className="text-white/80 text-sm uppercase letter-spacing-wider mb-4">Limited Time Offer</p>
                        <h2 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white uppercase letter-spacing-wide heading-font mb-6">
                            Flat 40% Off
                        </h2>
                        <p className="text-white/90 text-lg mb-8 max-w-xl mx-auto">
                            On all lip products. Use code LIPS40 at checkout
                        </p>
                        <Link
                            href="/shop"
                            className="inline-block bg-white text-black px-10 py-4 text-sm uppercase letter-spacing-wide font-semibold hover:bg-gray-100 transition-colors"
                        >
                            Shop The Sale
                        </Link>
                    </div>
                </section>
            )}

            {/* Features Section */}
            <section className="py-12 lg:py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase letter-spacing-wide heading-font">
                            Why Choose {tenant.name}
                        </h2>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
                        <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                            </div>
                            <h3 className="text-sm uppercase letter-spacing-wide font-semibold mb-2 heading-font">
                                Cruelty Free
                            </h3>
                            <p className="text-gray-600 text-sm">Never tested on animals</p>
                        </div>

                        <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                            <h3 className="text-sm uppercase letter-spacing-wide font-semibold mb-2 heading-font">
                                Dermatologically Tested
                            </h3>
                            <p className="text-gray-600 text-sm">Safe for all skin types</p>
                        </div>

                        <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <h3 className="text-sm uppercase letter-spacing-wide font-semibold mb-2 heading-font">
                                Premium Quality
                            </h3>
                            <p className="text-gray-600 text-sm">Made with natural extracts</p>
                        </div>

                        <div className="text-center">
                            <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                </svg>
                            </div>
                            <h3 className="text-sm uppercase letter-spacing-wide font-semibold mb-2 heading-font">
                                Free Shipping
                            </h3>
                            <p className="text-gray-600 text-sm">On orders above ₹499</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Instagram Feed */}
            {sections.find((s: any) => s.type === 'instagram-feed' && s.enabled) && (
                <section className="py-12 lg:py-20 bg-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase letter-spacing-wide heading-font mb-4">
                                #LUXEBeauty
                            </h2>
                            <p className="text-gray-600">Tag us on Instagram and get featured</p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 lg:gap-4">
                            {[
                                "https://images.unsplash.com/photo-1588387472419-ceac28917c66?w=300&q=80",
                                "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=300&q=80",
                                "https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=300&q=80",
                                "https://images.unsplash.com/photo-1597225244660-1cd128c64284?w=300&q=80",
                                "https://images.unsplash.com/photo-1583241475880-083f84372725?w=300&q=80",
                                "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=300&q=80"
                            ].map((img, idx) => (
                                <a
                                    key={idx}
                                    href="#"
                                    className="relative aspect-square overflow-hidden group"
                                >
                                    <img
                                        src={img}
                                        alt="Instagram"
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        <span className="text-white text-3xl">📷</span>
                                    </div>
                                </a>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Newsletter */}
            <section className="py-16 lg:py-24 bg-black text-white">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase letter-spacing-wide heading-font mb-4">
                        Join Our Community
                    </h2>
                    <p className="text-white/80 mb-8">
                        Subscribe to get exclusive offers, early access to new launches, and beauty tips delivered to your inbox.
                    </p>

                    <form className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto">
                        <input
                            type="email"
                            placeholder="Enter your email address"
                            className="flex-1 px-6 py-4 bg-white/10 border border-white/30 text-white placeholder-white/50 text-sm"
                        />
                        <button
                            type="submit"
                            className="bg-white text-black px-8 py-4 text-sm uppercase letter-spacing-wide font-semibold hover:bg-gray-200 transition-colors"
                        >
                            Subscribe
                        </button>
                    </form>
                    <p className="text-white/50 text-xs mt-4">
                        By subscribing, you agree to our Privacy Policy and Terms of Service.
                    </p>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white border-t border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
                        {/* Brand Column */}
                        <div className="col-span-2 lg:col-span-1">
                            <h3 className="text-2xl font-bold tracking-[0.3em] heading-font mb-4">
                                {tenant.name || 'LUXE'}
                            </h3>
                            <p className="text-gray-600 text-sm mb-6">
                                {footer.brandDescription || 'Premium quality products'}
                            </p>
                            <div className="flex space-x-4">
                                {footer.social?.map((social: any, idx: number) => (
                                    <Link
                                        key={idx}
                                        href={social.url || '#'}
                                        className="w-10 h-10 bg-black text-white flex items-center justify-center hover:bg-gray-800 transition-colors"
                                        aria-label={social.platform}
                                    >
                                        {social.platform === 'instagram' && '📷'}
                                        {social.platform === 'facebook' && '👤'}
                                        {social.platform === 'twitter' && '🐦'}
                                        {social.platform === 'youtube' && '▶️'}
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Footer Columns */}
                        {footer.columns?.map((column: any, idx: number) => (
                            <div key={idx}>
                                <h4 className="text-sm uppercase letter-spacing-wide font-semibold mb-4 heading-font">
                                    {column.title}
                                </h4>
                                <ul className="space-y-3">
                                    {column.links?.map((link: any, linkIdx: number) => (
                                        <li key={linkIdx}>
                                            <Link
                                                href={link.href || '#'}
                                                className="text-gray-600 text-sm hover:text-black transition-colors"
                                            >
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Copyright Bar */}
                <div className="border-t border-gray-200">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                            <p className="text-gray-500 text-sm">
                                {footer.copyright || `© ${new Date().getFullYear()} ${tenant.name}. All rights reserved.`}
                            </p>
                            <div className="flex items-center gap-4">
                                <span className="text-gray-400 text-xs">💳 Visa • Mastercard • PayPal</span>
                            </div>
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
}
