"use client";

import { useCart } from '@/contexts/CartContext';
import Link from 'next/link';
import { useState } from 'react';

export { default as AnnouncementBar } from './AnnouncementBar';

export function Header({ config, tenant, slug }: any) {
    const { itemCount } = useCart();

    return (
        <header className="sticky top-0 z-50 bg-white border-b border-gray-100 transition-all duration-300 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 lg:h-20">
                    <Link href={`/store/${slug}`} className="flex-shrink-0">
                        <h1 className="text-2xl lg:text-3xl font-bold tracking-[0.3em] heading-font">
                            {config.logoText || tenant.name}
                        </h1>
                    </Link>

                    <div className="flex items-center space-x-4 lg:space-x-6">
                        <button className="p-2 hover:bg-gray-100 rounded-full transition-colors" aria-label="Search">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </button>
                        <Link href={`/store/${slug}/cart`} className="p-2 hover:bg-gray-100 rounded-full transition-colors relative" aria-label="Cart">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                            </svg>
                            {itemCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-xs rounded-full flex items-center justify-center">
                                    {itemCount}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>
            </div>
        </header>
    );
}

export function HeroSlider({ config }: any) {
    const slides = config.slides || [];
    if (slides.length === 0) return null;

    const firstSlide = slides[0];
    return (
        <section className="relative h-[60vh] sm:h-[70vh] lg:h-[85vh] overflow-hidden bg-gray-100">
            <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent z-10"></div>
            <img
                src={firstSlide.image}
                alt={firstSlide.title}
                className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 z-20 flex items-center">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                    <div className="max-w-xl animate-slide-up">
                        <p className="text-white/80 text-sm uppercase tracking-[0.3em] mb-4">{firstSlide.badge}</p>
                        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white uppercase tracking-[0.2em] heading-font mb-6">
                            {firstSlide.title}
                        </h2>
                        <p className="text-white/90 text-lg mb-8">{firstSlide.subtitle}</p>
                        <button className="btn-primary inline-block bg-white text-black px-8 py-4 text-sm uppercase tracking-[0.2em] font-semibold hover:bg-gray-100 transition-colors">
                            {firstSlide.buttonText}
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}

export function CategoryStrip({ config, categories, slug }: any) {
    const cats = config.categories || categories || [];
    return (
        <section className="py-12 lg:py-16 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-6 lg:gap-10">
                    {cats.slice(0, 5).map((cat: any, i: number) => (
                        <a key={i} href="#" className="category-item relative flex flex-col items-center group">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28 rounded-full overflow-hidden bg-gray-100 mb-4">
                                {cat.image && (
                                    <img
                                        src={cat.image}
                                        alt={cat.name}
                                        className="category-image w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                    />
                                )}
                            </div>
                            <span className="text-xs sm:text-sm uppercase tracking-[0.2em] font-medium">{cat.name}</span>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}

function ProductCard({ product, slug }: any) {
    const { addToCart } = useCart();
    const [added, setAdded] = useState(false);

    const handleAddToCart = () => {
        addToCart(product);
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    return (
        <div className="product-card bg-white group">
            <div className="relative overflow-hidden">
                <Link href={`/store/${slug}/products/${product.slug || product.id}`}>
                    <div className="aspect-square bg-gray-200">
                        {product.images?.[0]?.url && (
                            <img
                                src={product.images[0].url}
                                alt={product.name}
                                className="product-image w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                            />
                        )}
                    </div>
                </Link>
                <button
                    onClick={handleAddToCart}
                    className={`quick-add absolute bottom-4 left-4 right-4 py-3 text-xs uppercase tracking-[0.2em] font-medium opacity-0 transform translate-y-4 transition-all duration-300 group-hover:opacity-100 group-hover:translate-y-0 ${added ? 'bg-green-600' : 'bg-black hover:bg-gray-900'
                        } text-white`}
                >
                    {added ? '✓ Added!' : 'Add to Cart'}
                </button>
            </div>
            <div className="p-4">
                <Link href={`/store/${slug}/products/${product.slug || product.id}`}>
                    <h3 className="text-sm uppercase tracking-[0.2em] font-medium mb-2 heading-font hover:text-gray-600 transition-colors">
                        {product.name}
                    </h3>
                </Link>
                <div className="flex items-center gap-2">
                    <span className="font-semibold">₹{product.price}</span>
                    {product.comparePrice && product.comparePrice > product.price && (
                        <>
                            <span className="text-gray-400 line-through text-sm">₹{product.comparePrice}</span>
                            <span className="text-green-600 text-xs font-medium">
                                {Math.round((1 - product.price / product.comparePrice) * 100)}% OFF
                            </span>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export function ProductGrid({ config, products, slug }: any) {
    return (
        <section className="py-12 lg:py-20 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-[0.2em] heading-font mb-4">
                        {config.title}
                    </h2>
                    {config.subtitle && (
                        <p className="text-gray-600 max-w-2xl mx-auto">{config.subtitle}</p>
                    )}
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
                    {products.slice(0, config.limit || 4).map((product: any) => (
                        <ProductCard key={product.id} product={product} slug={slug} />
                    ))}
                </div>

                <div className="text-center mt-10">
                    <button className="btn-primary inline-block bg-black text-white px-10 py-4 text-sm uppercase tracking-[0.2em] font-medium hover:bg-gray-800 transition-colors">
                        View All Products
                    </button>
                </div>
            </div>

            <style jsx>{`
                .product-card:hover .product-image {
                    transform: scale(1.08);
                }
            `}</style>
        </section>
    );
}

export function ProductSlider({ config, products, slug }: any) {
    return (
        <section className="py-12 lg:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between mb-10">
                    <div>
                        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-[0.2em] heading-font">
                            {config.title}
                        </h2>
                        {config.subtitle && <p className="text-gray-600 mt-2">{config.subtitle}</p>}
                    </div>
                </div>

                <div className="product-slider flex gap-4 lg:gap-6 overflow-x-auto pb-4 scroll-smooth">
                    {products.slice(0, config.limit || 6).map((product: any) => (
                        <div key={product.id} className="flex-shrink-0 w-64 lg:w-72">
                            <ProductCard product={product} slug={slug} />
                        </div>
                    ))}
                </div>
            </div>

            <style jsx>{`
                .product-slider {
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                }
                .product-slider::-webkit-scrollbar {
                    display: none;
                }
            `}</style>
        </section>
    );
}

export function PromoBanner({ config }: any) {
    return (
        <section className="relative py-20 lg:py-32 bg-black overflow-hidden">
            {config.backgroundImage && (
                <div className="absolute inset-0 opacity-40">
                    <img src={config.backgroundImage} alt="" className="w-full h-full object-cover" />
                </div>
            )}
            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                {config.badge && (
                    <p className="text-white/80 text-sm uppercase tracking-[0.3em] mb-4">{config.badge}</p>
                )}
                <h2 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-white uppercase tracking-[0.2em] heading-font mb-6">
                    {config.title}
                </h2>
                <p className="text-white/90 text-lg mb-8 max-w-xl mx-auto">{config.subtitle}</p>
                <button className="btn-primary inline-block bg-white text-black px-10 py-4 text-sm uppercase tracking-[0.2em] font-semibold hover:bg-gray-100 transition-colors">
                    {config.buttonText}
                </button>
            </div>
        </section>
    );
}

export function Features({ config }: any) {
    const features = config.features || [];
    return (
        <section className="py-12 lg:py-20 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-[0.2em] heading-font">
                        {config.title}
                    </h2>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
                    {features.map((feature: any, i: number) => (
                        <div key={i} className="text-center">
                            <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                </svg>
                            </div>
                            <h3 className="text-sm uppercase tracking-[0.2em] font-semibold mb-2 heading-font">
                                {feature.title}
                            </h3>
                            <p className="text-gray-600 text-sm">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function SocialFeed({ config }: any) {
    const images = config.images || [];
    return (
        <section className="py-12 lg:py-20 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-12">
                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-[0.2em] heading-font mb-4">
                        {config.title}
                    </h2>
                    {config.subtitle && <p className="text-gray-600">{config.subtitle}</p>}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 lg:gap-4">
                    {images.map((img: string, i: number) => (
                        <a key={i} href="#" className="social-item relative aspect-square overflow-hidden group">
                            <img src={img} alt="" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                            <div className="social-overlay absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                <svg className="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                </svg>
                            </div>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}

export function Newsletter({ config }: any) {
    return (
        <section className="py-16 lg:py-24 bg-black text-white">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold uppercase tracking-[0.2em] heading-font mb-4">
                    {config.title}
                </h2>
                <p className="text-white/80 mb-8">{config.subtitle}</p>

                <form className="flex flex-col sm:flex-row gap-4 max-w-xl mx-auto">
                    <input
                        type="email"
                        placeholder={config.placeholder}
                        className="newsletter-input flex-1 px-6 py-4 bg-white/10 border border-white/30 text-white placeholder-white/50 text-sm focus:outline-none focus:border-white"
                    />
                    <button type="submit" className="bg-white text-black px-8 py-4 text-sm uppercase tracking-[0.2em] font-semibold hover:bg-gray-200 transition-colors">
                        {config.buttonText}
                    </button>
                </form>
                {config.disclaimer && (
                    <p className="text-white/50 text-xs mt-4">{config.disclaimer}</p>
                )}
            </div>
        </section>
    );
}

export function Footer({ config, tenant }: any) {
    const columns = config.columns || [];
    return (
        <footer className="bg-white border-t border-gray-200">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-12">
                    <div className="col-span-2 lg:col-span-1">
                        <h3 className="text-2xl font-bold tracking-[0.3em] heading-font mb-4">
                            {config.brandName || tenant.name}
                        </h3>
                        <p className="text-gray-600 text-sm mb-6">
                            Premium, cruelty-free cosmetics crafted with love for the modern beauty enthusiast.
                        </p>
                    </div>

                    {columns.map((col: any, i: number) => (
                        <div key={i}>
                            <h4 className="text-sm uppercase tracking-[0.2em] font-semibold mb-4 heading-font">
                                {col.title}
                            </h4>
                            <ul className="space-y-3">
                                {col.links?.map((link: any, j: number) => (
                                    <li key={j}>
                                        <a href={link.url} className="text-gray-600 text-sm hover:text-black transition-colors">
                                            {link.label}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            <div className="border-t border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                        <p className="text-gray-500 text-sm">{config.copyright}</p>
                    </div>
                </div>
            </div>
        </footer>
    );
}
