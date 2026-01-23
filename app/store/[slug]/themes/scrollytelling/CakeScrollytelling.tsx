"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useMotionValue, useMotionValueEvent } from 'framer-motion';
import { cakes, Product } from './data';
import ScrollytellingCanvas from './ScrollytellingCanvas';
import ScrollytellingText from './ScrollytellingText';
import Navbar from './Navbar';
import Footer from './Footer';
import { ChevronRight, ChevronLeft, ShoppingCart } from 'lucide-react';

/**
 * ScrollytellingSection - Creates the scroll tracking for the 500vh section
 * and passes scrollProgress to both Canvas and Text components.
 * 
 * "NANO BANANA" ARCHITECTURE:
 * - 500vh outer wrapper
 * - Sticky inner wrapper
 * - Pure MotionValue animation (no React state on scroll)
 */
function ScrollytellingSection({ activeCake }: { activeCake: any }) {
    const sectionRef = useRef<HTMLDivElement>(null);

    // 1. Tracks scroll progress of this specific section relative to the viewport
    // offset: ["start start", "end end"] -> 
    //   0% = Top of section hits top of viewport
    //   100% = Bottom of section hits bottom of viewport
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start start", "end end"]
    });

    // Debug: Log progress without triggering re-renders
    const [debugPercent, setDebugPercent] = useState(0);
    useMotionValueEvent(scrollYProgress, "change", (latest: number) => {
        // Only update debug state if strictly needed (throttle or dev only)
        // For production smoothness, we typically avoid this, but it's helpful for now.
        // We wrap in requestAnimationFrame to not block the main thread.
        requestAnimationFrame(() => {
            setDebugPercent(Math.round(latest * 100));
        });
    });

    return (
        <div ref={sectionRef} className="relative h-[500vh]">
            {/* Debug overlay */}
            <div className="fixed top-20 left-4 z-[100] bg-black/80 text-white px-3 py-2 rounded text-xs font-mono pointer-events-none">
                Scroll: {debugPercent}%
            </div>

            {/* Sticky inner container - STICKY DEBUG MODE */}
            <div className="sticky top-0 h-screen w-full overflow-hidden bg-black border-4 border-green-500 box-border">
                <div className="absolute top-0 right-0 bg-green-500 text-black font-black px-2 py-1 z-[1000]">
                    STICKY CONTAINER BOUNDS
                </div>
                {/* Canvas renders the frame sequence */}
                <ScrollytellingCanvas
                    folderPath={activeCake.folderPath}
                    totalFrames={activeCake.animation?.end || 200}
                    fileNamePrefix={activeCake.animation?.prefix || "ezgif-frame-"}
                    extension={activeCake.animation?.extension || "jpg"}
                    scrollProgress={scrollYProgress}
                    scrollPercent={debugPercent}
                />

                {/* Text overlays - positioned above canvas */}
                <div className="absolute inset-0 z-20 pointer-events-none">
                    <ScrollytellingText
                        sections={[
                            activeCake.section1,
                            activeCake.section2,
                            activeCake.section3,
                            activeCake.section4
                        ]}
                        scrollProgress={scrollYProgress}
                    />
                </div>
            </div>
        </div>
    );
}

export default function CakeScrollytelling({ tenant, config, products = [], categories = [] }: { tenant: any; config?: any; products?: any[]; categories?: any[] }) {
    // Path Fallback: If DB config is stale, redirect to our verified local assets
    const displayCakes = (config?.cakes || cakes).map((cake: any) => {
        // Force the path to the manually moved folder and set correct animation meta
        return {
            ...cake,
            folderPath: "/themes/caketheme_images",
            animation: {
                start: 1,
                end: 120, // Reduced from 200 to save memory (Nano Banana spec says 120)
                prefix: "ezgif-frame-",
                extension: "jpg"
            }
        };
    });

    const [currentIndex, setCurrentIndex] = useState(0);
    const activeCake = displayCakes[currentIndex];

    // Reset scroll when changing flavor
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [currentIndex]);

    const nextCake = () => setCurrentIndex((prev) => (prev + 1) % displayCakes.length);
    const prevCake = () => setCurrentIndex((prev) => (prev - 1 + displayCakes.length) % displayCakes.length);

    return (
        <div className="relative min-h-screen overflow-x-clip font-['Outfit'] select-none">
            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800;900&display=swap');
                
                html {
                    scroll-behavior: smooth;
                    background: #000;
                }

                body {
                    background: #000;
                    margin: 0;
                    padding: 0;
                    overflow-x: hidden;
                    font-family: 'Outfit', sans-serif !important;
                }

                ::selection {
                    background: #fff;
                    color: ${activeCake.themeColor};
                }

                /* Custom Scrollbar */
                ::-webkit-scrollbar {
                    width: 4px;
                }
                ::-webkit-scrollbar-track {
                    background: rgba(0,0,0,0.1);
                }
                ::-webkit-scrollbar-thumb {
                    background: rgba(255,255,255,0.2);
                    border-radius: 10px;
                }
            `}</style>

            {/* Cinematic Noise/Grain Overlay */}
            <div className="fixed inset-0 pointer-events-none opacity-[0.03] mix-blend-overlay z-[100] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

            <Navbar cake={activeCake} />

            {/* CRITICAL: ScrollytellingSection MUST be OUTSIDE AnimatePresence/motion.main */}
            {/* Framer Motion transforms break position:sticky */}
            <ScrollytellingSection activeCake={activeCake} />

            <AnimatePresence mode="wait">
                <motion.main
                    key={activeCake.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.8 }}
                >
                    {/* Detailed Product Info Section */}
                    <section className="relative bg-white text-slate-900 py-32 px-6">
                        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-20 items-center">
                            <div className="space-y-8">
                                <div
                                    className="w-20 h-2 bg-indigo-600 rounded-full"
                                    style={{ backgroundColor: activeCake.themeColor }}
                                />
                                <h2 className="text-5xl md:text-7xl font-black uppercase tracking-tighter leading-none">
                                    {activeCake.detailsSection.title}
                                </h2>
                                <p className="text-xl text-slate-600 leading-relaxed font-medium">
                                    {activeCake.detailsSection.description}
                                </p>

                                <div className="grid grid-cols-3 gap-8 pt-8 border-t border-slate-100">
                                    {activeCake.stats.map((stat: any, i: number) => (
                                        <div key={i}>
                                            <p className="text-3xl font-black tracking-tight mb-1">{stat.val}</p>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{stat.label}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="relative aspect-square rounded-[3rem] overflow-hidden shadow-2xl group">
                                <div
                                    className="absolute inset-0 opacity-10 animate-pulse"
                                    style={{ backgroundColor: activeCake.themeColor }}
                                />
                                <div className="absolute inset-0 flex items-center justify-center text-9xl grayscale opacity-20 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-1000">
                                    🎂
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Freshness/Craft Section */}
                    <section className="relative bg-slate-50 text-slate-900 py-32 px-6 overflow-hidden">
                        <div className="max-w-4xl mx-auto text-center">
                            <h2 className="text-4xl md:text-6xl font-black mb-8 uppercase tracking-tight">
                                {activeCake.freshnessSection.title}
                            </h2>
                            <p className="text-xl text-slate-500 leading-relaxed font-medium">
                                {activeCake.freshnessSection.description}
                            </p>
                        </div>
                    </section>

                    {/* Buy Now Section */}
                    <section className="relative bg-white text-slate-900 py-32 px-6 border-t border-slate-100">
                        <div className="max-w-7xl mx-auto">
                            <div className="bg-slate-900 rounded-[3rem] p-12 md:p-20 text-white flex flex-col md:flex-row justify-between items-center gap-12 relative overflow-hidden">
                                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />

                                <div className="space-y-6 text-center md:text-left">
                                    <h3 className="text-4xl md:text-6xl font-black tracking-tighter">
                                        GET YOUR {activeCake.name.toUpperCase()}
                                    </h3>
                                    <p className="text-white/60 font-medium uppercase tracking-[0.2em] text-sm">
                                        {activeCake.buyNowSection.unit} • {activeCake.buyNowSection.deliveryPromise}
                                    </p>
                                    <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                                        {activeCake.buyNowSection.processingParams.map((p: any, i: number) => (
                                            <span key={i} className="px-4 py-1.5 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">
                                                {p}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="text-center md:text-right space-y-6">
                                    <p className="text-5xl md:text-7xl font-black tracking-tighter">
                                        {activeCake.buyNowSection.price}
                                    </p>
                                    <button
                                        className="px-12 py-5 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl transition-all hover:-translate-y-2 active:scale-95 flex items-center gap-3 mx-auto md:ml-auto"
                                    >
                                        <ShoppingCart size={18} />
                                        Order Now
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Flavor Switcher Bottom */}
                    <section
                        className="relative py-48 text-center text-white cursor-pointer group"
                        onClick={nextCake}
                        style={{ background: activeCake.gradient }}
                    >
                        <div className="max-w-4xl mx-auto space-y-4">
                            <p className="text-xs font-black uppercase tracking-[0.4em] opacity-40 group-hover:opacity-100 transition-opacity">Discover Next Flavor</p>
                            <h2 className="text-6xl md:text-9xl font-black uppercase tracking-tight group-hover:scale-110 transition-transform duration-700">
                                {displayCakes[(currentIndex + 1) % displayCakes.length].name}
                            </h2>
                            <div className="pt-8 flex justify-center gap-4">
                                <div className="w-12 h-12 rounded-full border border-white/20 flex items-center justify-center group-hover:bg-white group-hover:text-slate-900 transition-all">
                                    <ChevronRight size={24} />
                                </div>
                            </div>
                        </div>
                    </section>
                </motion.main>
            </AnimatePresence>

            {/* Flavor Navigation Arrows */}
            <div className="fixed left-10 top-1/2 -translate-y-1/2 z-40 hidden lg:block">
                <button
                    onClick={prevCake}
                    className="w-14 h-14 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-slate-900 transition-all backdrop-blur-md"
                >
                    <ChevronLeft size={24} />
                </button>
            </div>
            <div className="fixed right-10 top-1/2 -translate-y-1/2 z-40 hidden lg:block">
                <button
                    onClick={nextCake}
                    className="w-14 h-14 rounded-full border border-white/20 flex items-center justify-center text-white hover:bg-white hover:text-slate-900 transition-all backdrop-blur-md"
                >
                    <ChevronRight size={24} />
                </button>
            </div>

            {/* Categories Section */}
            {categories.length > 0 && (
                <section className="relative bg-slate-50 py-24 px-6 border-t border-slate-200">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex items-end justify-between mb-12">
                            <div>
                                <p className="text-xs font-black uppercase tracking-[0.4em] opacity-40 mb-2">Collection</p>
                                <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">Categories</h2>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                            {categories.map((category: any) => (
                                <button
                                    key={category.id}
                                    className="group relative h-48 rounded-2xl overflow-hidden bg-white border border-slate-100 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1"
                                >
                                    <div className="absolute inset-x-0 bottom-0 p-6 z-10">
                                        <p className="text-sm font-black uppercase tracking-widest text-slate-900 group-hover:text-indigo-600 transition-colors">
                                            {category.name}
                                        </p>
                                    </div>
                                    <div className="absolute top-4 right-4 text-2xl opacity-20 group-hover:opacity-100 group-hover:scale-125 transition-all">
                                        🍰
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* Products Grid Section */}
            {products.length > 0 && (
                <section className="relative bg-white py-24 px-6">
                    <div className="max-w-7xl mx-auto">
                        <div className="flex items-end justify-between mb-12">
                            <div>
                                <p className="text-xs font-black uppercase tracking-[0.4em] opacity-40 mb-2">Our Menu</p>
                                <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tight">Best Sellers</h2>
                            </div>
                            <button className="text-xs font-black uppercase tracking-widest text-slate-400 hover:text-slate-900 transition-colors">View All Products →</button>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {products.map((product: any) => (
                                <div key={product.id} className="group cursor-pointer">
                                    <div className="aspect-[4/5] rounded-[2rem] overflow-hidden bg-slate-50 mb-6 relative shadow-sm border border-slate-100 group-hover:shadow-2xl group-hover:-translate-y-2 transition-all duration-500">
                                        <div className="absolute inset-0 flex items-center justify-center text-7xl opacity-10 group-hover:opacity-40 transition-opacity">
                                            🎂
                                        </div>
                                        {/* Badges */}
                                        <div className="absolute top-6 left-6 flex flex-col gap-2">
                                            {product.isFeatured && (
                                                <span className="px-3 py-1 bg-indigo-600 text-white text-[8px] font-black uppercase tracking-widest rounded-full">Featured</span>
                                            )}
                                            {product.stock <= 5 && product.stock > 0 && (
                                                <span className="px-3 py-1 bg-amber-500 text-white text-[8px] font-black uppercase tracking-widest rounded-full">Limited Stock</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex items-start justify-between">
                                            <h3 className="text-xl font-bold text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">{product.name}</h3>
                                            <p className="text-xl font-black text-slate-900">₹{product.price}</p>
                                        </div>
                                        <p className="text-xs text-slate-400 font-medium uppercase tracking-widest">{product.category?.name}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            <div className="fixed bottom-10 left-1/2 -translate-x-1/2 z-40">
                <div className="bg-black/20 backdrop-blur-2xl border border-white/10 rounded-full p-2 flex gap-2">
                    {displayCakes.map((cake: any, i: number) => (
                        <button
                            key={cake.id}
                            onClick={() => setCurrentIndex(i)}
                            className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${currentIndex === i
                                ? "bg-white text-slate-900"
                                : "text-white/40 hover:text-white"
                                }`}
                        >
                            {cake.id}
                        </button>
                    ))}
                </div>
            </div>

            <Footer />
        </div>
    );
}
