"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";

// ============================================
// MAGIC UI DATA
// ============================================

const features = [
    {
        icon: "🛒",
        title: "Multi-Store Management",
        desc: "Manage unlimited stores from one powerful dashboard with real-time sync",
        gradient: "from-purple-500 to-indigo-500"
    },
    {
        icon: "🎨",
        title: "Beautiful Themes",
        desc: "10+ premium themes designed by experts, fully customizable",
        gradient: "from-pink-500 to-rose-500"
    },
    {
        icon: "💳",
        title: "Payment Integration",
        desc: "Stripe, PayPal, UPI, COD - Accept payments globally",
        gradient: "from-blue-500 to-cyan-500"
    },
    {
        icon: "🤖",
        title: "AI-Powered Studio",
        desc: "Generate stunning product images with AI in seconds",
        gradient: "from-emerald-500 to-teal-500"
    },
    {
        icon: "📦",
        title: "Order Tracking",
        desc: "Real-time order journey with beautiful visual timeline",
        gradient: "from-amber-500 to-orange-500"
    },
    {
        icon: "📊",
        title: "Analytics Dashboard",
        desc: "Comprehensive insights with AI-powered recommendations",
        gradient: "from-violet-500 to-purple-500"
    },
];

const pricingPlans = [
    {
        name: "Starter",
        price: "Free",
        period: "forever",
        features: [
            "1 Store",
            "50 Products",
            "Basic Themes",
            "Email Support",
            "SSL Certificate",
            "Mobile Ready",
        ],
        cta: "Start Free",
        popular: false,
        gradient: "from-gray-600 to-gray-800",
    },
    {
        name: "Professional",
        price: "$29",
        period: "/month",
        features: [
            "5 Stores",
            "Unlimited Products",
            "All Premium Themes",
            "AI Image Studio",
            "Priority Support",
            "Custom Domain",
            "Advanced Analytics",
            "Multi-Currency",
        ],
        cta: "Start 14-Day Trial",
        popular: true,
        gradient: "from-purple-600 via-pink-600 to-orange-500",
    },
    {
        name: "Enterprise",
        price: "Custom",
        period: "pricing",
        features: [
            "Unlimited Everything",
            "White Label Solution",
            "24/7 Dedicated Support",
            "Custom Development",
            "API Access",
            "SLA Guarantee",
            "Team Collaboration",
            "Custom Integrations",
        ],
        cta: "Contact Sales",
        popular: false,
        gradient: "from-gray-800 to-black",
    },
];

const testimonials = [
    {
        name: "Sarah Johnson",
        role: "Founder, FreshMart",
        avatar: "SJ",
        text: "StoreFleet helped us launch our grocery store in just 2 days! The AI studio is a game-changer for product photography.",
        rating: 5,
        gradient: "from-purple-500 to-pink-500"
    },
    {
        name: "Michael Chen",
        role: "CEO, TechGadgets",
        avatar: "MC",
        text: "Our sales increased by 300% in 6 months. The analytics and multi-currency support are absolutely incredible!",
        rating: 5,
        gradient: "from-blue-500 to-cyan-500"
    },
    {
        name: "Priya Sharma",
        role: "Owner, Fashion Hub",
        avatar: "PS",
        text: "The best e-commerce platform I've ever used! Beautiful themes, easy customization, and the support team is amazing.",
        rating: 5,
        gradient: "from-emerald-500 to-teal-500"
    },
];

const stats = [
    { value: "50K+", label: "Active Stores" },
    { value: "$2B+", label: "Total Sales" },
    { value: "99.9%", label: "Uptime" },
    { value: "150+", label: "Countries" },
];

const brands = ["🏪 Shopify", "🛒 WooCommerce", "📱 Etsy", "🌐 BigCommerce", "💼 Magento", "🎯 PrestaShop"];

// ============================================
// ANIMATED COMPONENTS
// ============================================

function FloatingOrb({ className, delay = 0 }: { className?: string; delay?: number }) {
    return (
        <div
            className={`absolute rounded-full blur-3xl opacity-30 animate-pulse ${className}`}
            style={{ animationDelay: `${delay}s` }}
        />
    );
}

function GlowCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={`relative group ${className}`}>
            <div className="absolute -inset-0.5 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 rounded-3xl blur opacity-0 group-hover:opacity-30 transition-opacity duration-500" />
            <div className="relative bg-white/80 backdrop-blur-xl rounded-3xl border border-white/20 shadow-xl">
                {children}
            </div>
        </div>
    );
}

function AnimatedCounter({ value }: { value: string }) {
    const [displayValue, setDisplayValue] = useState("0");
    const ref = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                }
            },
            { threshold: 0.5 }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (isVisible) {
            const numericValue = parseInt(value.replace(/[^0-9]/g, '')) || 0;
            const suffix = value.replace(/[0-9]/g, '');
            let current = 0;
            const step = Math.ceil(numericValue / 50);
            const interval = setInterval(() => {
                current += step;
                if (current >= numericValue) {
                    current = numericValue;
                    clearInterval(interval);
                }
                setDisplayValue(current + suffix);
            }, 30);
            return () => clearInterval(interval);
        }
    }, [isVisible, value]);

    return <div ref={ref}>{displayValue}</div>;
}

// ============================================
// MAIN LANDING PAGE
// ============================================

export default function LandingPage() {
    const [activeFAQ, setActiveFAQ] = useState<number | null>(null);
    const [scrollY, setScrollY] = useState(0);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setScrollY(window.scrollY);
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    return (
        <div className="min-h-screen bg-[#0a0a0f] text-white overflow-x-hidden">
            {/* ============================================ */}
            {/* NAVIGATION - Glassmorphism */}
            {/* ============================================ */}
            <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrollY > 50
                ? 'bg-black/80 backdrop-blur-2xl border-b border-white/10 shadow-2xl'
                : 'bg-transparent'
                }`}>
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        {/* Logo */}
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 rounded-2xl flex items-center justify-center shadow-lg shadow-purple-500/30">
                                <span className="text-2xl">🚀</span>
                            </div>
                            <span className="text-2xl font-black tracking-tight">
                                Meta<span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">Store</span>
                            </span>
                        </div>

                        {/* Desktop Menu */}
                        <div className="hidden md:flex items-center gap-8">
                            <a href="#features" className="text-gray-400 hover:text-white font-medium transition-colors relative group">
                                Features
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 group-hover:w-full transition-all" />
                            </a>
                            <a href="#pricing" className="text-gray-400 hover:text-white font-medium transition-colors relative group">
                                Pricing
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 group-hover:w-full transition-all" />
                            </a>
                            <a href="#testimonials" className="text-gray-400 hover:text-white font-medium transition-colors relative group">
                                Reviews
                                <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-purple-500 to-pink-500 group-hover:w-full transition-all" />
                            </a>
                            <Link
                                href="/login"
                                className="text-gray-400 hover:text-white font-medium transition-colors"
                            >
                                Login
                            </Link>
                            <Link
                                href="/onboarding"
                                className="px-6 py-3 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white font-bold rounded-xl hover:shadow-2xl hover:shadow-purple-500/30 hover:scale-105 transition-all"
                            >
                                Start Free →
                            </Link>
                        </div>

                        {/* Mobile Menu Button */}
                        <button
                            className="md:hidden w-10 h-10 flex items-center justify-center"
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        >
                            <div className="space-y-1.5">
                                <span className={`block w-6 h-0.5 bg-white transition-all ${isMobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
                                <span className={`block w-6 h-0.5 bg-white transition-all ${isMobileMenuOpen ? 'opacity-0' : ''}`} />
                                <span className={`block w-6 h-0.5 bg-white transition-all ${isMobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
                            </div>
                        </button>
                    </div>

                    {/* Mobile Menu */}
                    {isMobileMenuOpen && (
                        <div className="md:hidden py-6 border-t border-white/10">
                            <div className="flex flex-col gap-4">
                                <a href="#features" className="text-gray-400 hover:text-white py-2">Features</a>
                                <a href="#pricing" className="text-gray-400 hover:text-white py-2">Pricing</a>
                                <a href="#testimonials" className="text-gray-400 hover:text-white py-2">Reviews</a>
                                <Link href="/login" className="text-gray-400 hover:text-white py-2">Login</Link>
                                <Link
                                    href="/onboarding"
                                    className="px-6 py-3 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white font-bold rounded-xl text-center"
                                >
                                    Start Free →
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </nav>

            {/* ============================================ */}
            {/* HERO SECTION - Full Screen Magic */}
            {/* ============================================ */}
            <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
                {/* Animated Background */}
                <div className="absolute inset-0">
                    {/* Grid Pattern */}
                    <div
                        className="absolute inset-0 opacity-20"
                        style={{
                            backgroundImage: `
                                linear-gradient(rgba(139, 92, 246, 0.1) 1px, transparent 1px),
                                linear-gradient(90deg, rgba(139, 92, 246, 0.1) 1px, transparent 1px)
                            `,
                            backgroundSize: '100px 100px'
                        }}
                    />

                    {/* Gradient Orbs */}
                    <FloatingOrb className="w-[600px] h-[600px] bg-purple-600 -top-64 -left-64" delay={0} />
                    <FloatingOrb className="w-[800px] h-[800px] bg-pink-600 -bottom-96 -right-64" delay={1} />
                    <FloatingOrb className="w-[400px] h-[400px] bg-blue-600 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" delay={2} />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0a0a0f]/50 to-[#0a0a0f]" />
                </div>

                {/* Content */}
                <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 text-center">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full bg-white/5 backdrop-blur-sm border border-white/10 mb-8 animate-fade-in">
                        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                        <span className="text-sm text-gray-300">🎉 Trusted by 50,000+ stores worldwide</span>
                    </div>

                    {/* Main Headline */}
                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-black leading-tight mb-8">
                        <span className="text-white">Build Your</span>
                        <br />
                        <span className="relative inline-block">
                            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
                                Dream Store
                            </span>
                            {/* Animated underline */}
                            <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" fill="none">
                                <path
                                    d="M2 8C50 2 100 2 150 6C200 10 250 10 298 4"
                                    stroke="url(#gradient)"
                                    strokeWidth="4"
                                    strokeLinecap="round"
                                    className="animate-draw-line"
                                />
                                <defs>
                                    <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                        <stop offset="0%" stopColor="#A855F7" />
                                        <stop offset="50%" stopColor="#EC4899" />
                                        <stop offset="100%" stopColor="#F97316" />
                                    </linearGradient>
                                </defs>
                            </svg>
                        </span>
                    </h1>

                    {/* Subheadline */}
                    <p className="text-xl md:text-2xl text-gray-400 max-w-3xl mx-auto mb-12 leading-relaxed">
                        The most <span className="text-white font-semibold">powerful</span> SaaS platform to create, manage, and scale your online store.
                        <br className="hidden md:block" />
                        <span className="text-white font-semibold">No coding required.</span> Start selling in minutes.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
                        <Link
                            href="/onboarding"
                            className="group relative px-10 py-5 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white text-lg font-bold rounded-2xl overflow-hidden transition-all hover:scale-105 hover:shadow-2xl hover:shadow-purple-500/30"
                        >
                            <span className="relative z-10 flex items-center gap-2">
                                🚀 Start Free Trial
                                <span className="group-hover:translate-x-1 transition-transform">→</span>
                            </span>
                            {/* Shine effect */}
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                        </Link>
                        <a
                            href="#features"
                            className="group px-10 py-5 border-2 border-white/20 text-white text-lg font-bold rounded-2xl hover:border-white/40 hover:bg-white/5 transition-all flex items-center gap-2"
                        >
                            <span className="group-hover:scale-110 transition-transform">▶️</span>
                            Watch Demo
                        </a>
                    </div>

                    {/* Trust Badges */}
                    <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500">
                        <div className="flex items-center gap-2">
                            <span className="text-emerald-400">✓</span>
                            <span>No credit card required</span>
                        </div>
                        <div className="w-1 h-1 bg-gray-600 rounded-full hidden sm:block" />
                        <div className="flex items-center gap-2">
                            <span className="text-emerald-400">✓</span>
                            <span>14-day free trial</span>
                        </div>
                        <div className="w-1 h-1 bg-gray-600 rounded-full hidden sm:block" />
                        <div className="flex items-center gap-2">
                            <span className="text-emerald-400">✓</span>
                            <span>Cancel anytime</span>
                        </div>
                    </div>

                    {/* Hero Image/Dashboard Preview */}
                    <div className="relative mt-20 mx-auto max-w-5xl">
                        <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl shadow-purple-500/10">
                            {/* Browser Chrome */}
                            <div className="bg-gray-900 px-4 py-3 flex items-center gap-2 border-b border-white/10">
                                <div className="flex gap-1.5">
                                    <div className="w-3 h-3 rounded-full bg-red-500" />
                                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                                    <div className="w-3 h-3 rounded-full bg-green-500" />
                                </div>
                                <div className="flex-1 ml-4">
                                    <div className="bg-gray-800 rounded-lg px-4 py-1.5 text-sm text-gray-400 inline-flex items-center gap-2">
                                        <span className="text-emerald-400">🔒</span>
                                        metastore.app/dashboard
                                    </div>
                                </div>
                            </div>
                            {/* Dashboard Preview */}
                            <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-8 aspect-video">
                                <div className="grid grid-cols-3 gap-4 h-full">
                                    {/* Stats Cards */}
                                    <div className="col-span-2 grid grid-cols-3 gap-4">
                                        <div className="bg-gradient-to-br from-purple-600/20 to-purple-800/20 rounded-2xl p-4 border border-purple-500/20">
                                            <div className="text-purple-400 text-xs mb-2">Total Revenue</div>
                                            <div className="text-2xl font-bold text-white">$124,592</div>
                                            <div className="text-emerald-400 text-xs mt-1">↑ 23% this month</div>
                                        </div>
                                        <div className="bg-gradient-to-br from-pink-600/20 to-pink-800/20 rounded-2xl p-4 border border-pink-500/20">
                                            <div className="text-pink-400 text-xs mb-2">Orders</div>
                                            <div className="text-2xl font-bold text-white">1,429</div>
                                            <div className="text-emerald-400 text-xs mt-1">↑ 12% this week</div>
                                        </div>
                                        <div className="bg-gradient-to-br from-blue-600/20 to-blue-800/20 rounded-2xl p-4 border border-blue-500/20">
                                            <div className="text-blue-400 text-xs mb-2">Visitors</div>
                                            <div className="text-2xl font-bold text-white">52.4K</div>
                                            <div className="text-emerald-400 text-xs mt-1">↑ 8% today</div>
                                        </div>
                                    </div>
                                    {/* Chart placeholder */}
                                    <div className="bg-white/5 rounded-2xl border border-white/10 p-4 flex items-end gap-2">
                                        {[40, 60, 35, 75, 55, 80, 65].map((h, i) => (
                                            <div
                                                key={i}
                                                className="flex-1 bg-gradient-to-t from-purple-600 to-pink-600 rounded-t-md"
                                                style={{ height: `${h}%` }}
                                            />
                                        ))}
                                    </div>
                                    {/* Recent Orders */}
                                    <div className="col-span-3 bg-white/5 rounded-2xl border border-white/10 p-4">
                                        <div className="text-sm font-bold text-white mb-3">Recent Orders</div>
                                        <div className="space-y-2">
                                            {['#ORD-001 - $299.99', '#ORD-002 - $149.50', '#ORD-003 - $74.00'].map((order, i) => (
                                                <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                                                    <span className="text-gray-400 text-sm">{order}</span>
                                                    <span className="text-emerald-400 text-xs bg-emerald-400/10 px-2 py-1 rounded-full">Delivered</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Floating Elements */}
                        <div className="absolute -top-8 -right-8 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl p-4 shadow-xl shadow-emerald-500/30 animate-float">
                            <div className="text-2xl">📈</div>
                            <div className="text-xs font-bold mt-1">Sales Up!</div>
                        </div>
                        <div className="absolute -bottom-4 -left-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl p-4 shadow-xl shadow-purple-500/30 animate-float-delayed">
                            <div className="text-2xl">🎉</div>
                            <div className="text-xs font-bold mt-1">New Order</div>
                        </div>
                    </div>
                </div>

                {/* Scroll indicator */}
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
                    <div className="w-8 h-12 rounded-full border-2 border-white/20 flex justify-center pt-2">
                        <div className="w-1.5 h-3 bg-white/50 rounded-full animate-scroll-down" />
                    </div>
                </div>
            </section>

            {/* ============================================ */}
            {/* STATS BAR */}
            {/* ============================================ */}
            <section className="relative py-20 border-y border-white/10 bg-white/5 backdrop-blur-sm">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        {stats.map((stat, index) => (
                            <div key={index} className="text-center">
                                <div className="text-4xl md:text-5xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent mb-2">
                                    <AnimatedCounter value={stat.value} />
                                </div>
                                <div className="text-gray-400 text-sm font-medium uppercase tracking-wider">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ============================================ */}
            {/* FEATURES SECTION */}
            {/* ============================================ */}
            <section id="features" className="relative py-32 overflow-hidden">
                {/* Background */}
                <FloatingOrb className="w-[500px] h-[500px] bg-purple-600 top-0 right-0" delay={0} />

                <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
                    {/* Section Header */}
                    <div className="text-center mb-20">
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-medium mb-6">
                            <span>✨</span> Powerful Features
                        </span>
                        <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
                            Everything You Need to
                            <br />
                            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
                                Succeed Online
                            </span>
                        </h2>
                        <p className="text-gray-400 text-xl max-w-2xl mx-auto">
                            Powerful tools designed to help you sell more, grow faster, and build your empire.
                        </p>
                    </div>

                    {/* Features Grid */}
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className="group relative p-8 rounded-3xl bg-white/5 border border-white/10 hover:border-white/20 backdrop-blur-sm transition-all duration-500 hover:bg-white/10 hover:scale-105"
                            >
                                {/* Glow Effect */}
                                <div className={`absolute inset-0 rounded-3xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-10 transition-opacity duration-500 blur-xl`} />

                                {/* Icon */}
                                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center text-3xl mb-6 group-hover:scale-110 transition-transform shadow-lg`}>
                                    {feature.icon}
                                </div>

                                {/* Content */}
                                <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                                <p className="text-gray-400 leading-relaxed">{feature.desc}</p>

                                {/* Arrow */}
                                <div className="mt-6 flex items-center gap-2 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <span className="text-sm font-medium">Learn more</span>
                                    <span className="group-hover:translate-x-1 transition-transform">→</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ============================================ */}
            {/* PRICING SECTION */}
            {/* ============================================ */}
            <section id="pricing" className="relative py-32">
                {/* Background */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/20 to-transparent" />

                <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
                    {/* Section Header */}
                    <div className="text-center mb-20">
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-pink-500/10 border border-pink-500/20 text-pink-400 text-sm font-medium mb-6">
                            <span>💎</span> Simple Pricing
                        </span>
                        <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
                            Choose Your
                            <br />
                            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
                                Perfect Plan
                            </span>
                        </h2>
                        <p className="text-gray-400 text-xl max-w-2xl mx-auto">
                            Start free, scale when you're ready. No hidden fees, ever.
                        </p>
                    </div>

                    {/* Pricing Cards */}
                    <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                        {pricingPlans.map((plan, index) => (
                            <div
                                key={index}
                                className={`relative rounded-3xl p-8 transition-all duration-500 ${plan.popular
                                    ? 'bg-gradient-to-br from-purple-900/50 to-pink-900/50 border-2 border-purple-500 scale-105 shadow-2xl shadow-purple-500/20'
                                    : 'bg-white/5 border border-white/10 hover:border-white/20'
                                    }`}
                            >
                                {/* Popular Badge */}
                                {plan.popular && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                                        <span className="px-6 py-2 bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white text-sm font-bold rounded-full shadow-lg">
                                            ⭐ MOST POPULAR
                                        </span>
                                    </div>
                                )}

                                {/* Plan Header */}
                                <div className="text-center mb-8">
                                    <h3 className="text-2xl font-bold text-white mb-4">{plan.name}</h3>
                                    <div className="flex items-baseline justify-center gap-1">
                                        <span className="text-5xl font-black text-white">{plan.price}</span>
                                        <span className="text-gray-400">{plan.period}</span>
                                    </div>
                                </div>

                                {/* Features */}
                                <ul className="space-y-4 mb-8">
                                    {plan.features.map((feature, idx) => (
                                        <li key={idx} className="flex items-center gap-3">
                                            <span className="w-5 h-5 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs">✓</span>
                                            <span className="text-gray-300">{feature}</span>
                                        </li>
                                    ))}
                                </ul>

                                {/* CTA Button */}
                                <Link
                                    href="/onboarding"
                                    className={`block w-full py-4 text-center font-bold rounded-xl transition-all ${plan.popular
                                        ? 'bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 text-white hover:shadow-xl hover:scale-105'
                                        : 'bg-white/10 text-white hover:bg-white/20'
                                        }`}
                                >
                                    {plan.cta}
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ============================================ */}
            {/* TESTIMONIALS SECTION */}
            {/* ============================================ */}
            <section id="testimonials" className="relative py-32">
                <FloatingOrb className="w-[400px] h-[400px] bg-pink-600 bottom-0 left-0" delay={1} />

                <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8">
                    {/* Section Header */}
                    <div className="text-center mb-20">
                        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-6">
                            <span>💬</span> Testimonials
                        </span>
                        <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
                            Loved by
                            <br />
                            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
                                Thousands
                            </span>
                        </h2>
                        <p className="text-gray-400 text-xl max-w-2xl mx-auto">
                            Join the community of successful store owners already using StoreFleet.
                        </p>
                    </div>

                    {/* Testimonials Grid */}
                    <div className="grid md:grid-cols-3 gap-8">
                        {testimonials.map((testimonial, index) => (
                            <div
                                key={index}
                                className="group relative p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all duration-500"
                            >
                                {/* Stars */}
                                <div className="flex gap-1 mb-6">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <span key={i} className="text-yellow-400 text-lg">★</span>
                                    ))}
                                </div>

                                {/* Quote */}
                                <p className="text-gray-300 leading-relaxed mb-8 text-lg">
                                    "{testimonial.text}"
                                </p>

                                {/* Author */}
                                <div className="flex items-center gap-4">
                                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${testimonial.gradient} flex items-center justify-center text-white font-bold`}>
                                        {testimonial.avatar}
                                    </div>
                                    <div>
                                        <div className="font-bold text-white">{testimonial.name}</div>
                                        <div className="text-sm text-gray-400">{testimonial.role}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ============================================ */}
            {/* CTA SECTION */}
            {/* ============================================ */}
            <section className="relative py-32 overflow-hidden">
                {/* Gradient Background */}
                <div className="absolute inset-0 bg-gradient-to-r from-purple-900 via-pink-900 to-orange-900" />
                <div
                    className="absolute inset-0 opacity-20"
                    style={{
                        backgroundImage: 'radial-gradient(circle at 20% 50%, rgba(255,255,255,0.1) 1px, transparent 1px), radial-gradient(circle at 80% 50%, rgba(255,255,255,0.1) 1px, transparent 1px)',
                        backgroundSize: '40px 40px'
                    }}
                />

                <div className="relative z-10 max-w-4xl mx-auto px-6 lg:px-8 text-center">
                    <h2 className="text-4xl md:text-6xl font-black text-white mb-6">
                        Ready to Start Your
                        <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-pink-200">
                            E-Commerce Journey?
                        </span>
                    </h2>
                    <p className="text-xl text-white/80 mb-12 max-w-2xl mx-auto">
                        Join 50,000+ successful merchants using StoreFleet. Start your free trial today.
                    </p>

                    <Link
                        href="/onboarding"
                        className="inline-flex items-center gap-3 px-12 py-5 bg-white text-purple-900 text-lg font-black rounded-2xl hover:shadow-2xl hover:scale-105 transition-all"
                    >
                        <span>🚀</span>
                        Start Your Free Store Now
                        <span>→</span>
                    </Link>

                    <p className="mt-8 text-white/60 text-sm">
                        No credit card required • 14-day free trial • Cancel anytime
                    </p>
                </div>
            </section>

            {/* ============================================ */}
            {/* FOOTER */}
            {/* ============================================ */}
            <footer className="relative py-16 border-t border-white/10">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="grid md:grid-cols-5 gap-12 mb-12">
                        {/* Brand */}
                        <div className="md:col-span-2">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 rounded-2xl flex items-center justify-center shadow-lg">
                                    <span className="text-2xl">🚀</span>
                                </div>
                                <span className="text-2xl font-black">
                                    Meta<span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">Store</span>
                                </span>
                            </div>
                            <p className="text-gray-400 leading-relaxed max-w-sm">
                                The ultimate SaaS platform for building and managing your e-commerce empire. Start selling in minutes.
                            </p>
                            {/* Social Links */}
                            <div className="flex gap-4 mt-6">
                                {['𝕏', 'in', 'f', '📸'].map((icon, i) => (
                                    <a key={i} href="#" className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/10 transition-all">
                                        {icon}
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* Links */}
                        {[
                            { title: 'Product', links: ['Features', 'Pricing', 'Themes', 'Integrations', 'API'] },
                            { title: 'Company', links: ['About', 'Blog', 'Careers', 'Press', 'Partners'] },
                            { title: 'Support', links: ['Help Center', 'Documentation', 'Community', 'Contact', 'Status'] },
                        ].map((column, index) => (
                            <div key={index}>
                                <h4 className="font-bold text-white mb-4">{column.title}</h4>
                                <ul className="space-y-3">
                                    {column.links.map((link, i) => (
                                        <li key={i}>
                                            <a href="#" className="text-gray-400 hover:text-white transition-colors">{link}</a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    {/* Bottom Bar */}
                    <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
                        <p className="text-gray-400 text-sm">
                            © 2026 StoreFleet. All rights reserved. Built with ❤️ for entrepreneurs worldwide.
                        </p>
                        <div className="flex gap-6 text-sm text-gray-400">
                            <a href="#" className="hover:text-white transition-colors">Privacy</a>
                            <a href="#" className="hover:text-white transition-colors">Terms</a>
                            <a href="#" className="hover:text-white transition-colors">Cookies</a>
                        </div>
                    </div>
                </div>
            </footer>

            {/* ============================================ */}
            {/* CUSTOM STYLES */}
            {/* ============================================ */}
            <style jsx>{`
                @keyframes float {
                    0%, 100% { transform: translateY(0px); }
                    50% { transform: translateY(-10px); }
                }
                .animate-float {
                    animation: float 3s ease-in-out infinite;
                }
                .animate-float-delayed {
                    animation: float 3s ease-in-out infinite 1.5s;
                }
                @keyframes scroll-down {
                    0% { transform: translateY(0); opacity: 1; }
                    50% { transform: translateY(6px); opacity: 0.5; }
                    100% { transform: translateY(0); opacity: 1; }
                }
                .animate-scroll-down {
                    animation: scroll-down 1.5s ease-in-out infinite;
                }
                @keyframes draw-line {
                    from { stroke-dashoffset: 300; }
                    to { stroke-dashoffset: 0; }
                }
                .animate-draw-line {
                    stroke-dasharray: 300;
                    animation: draw-line 2s ease-out forwards;
                }
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.6s ease-out forwards;
                }
            `}</style>
        </div>
    );
}
