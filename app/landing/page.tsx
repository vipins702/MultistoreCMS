"use client";

import Link from "next/link";
import { useState } from "react";

const features = [
    { icon: "🛒", title: "Multi-Store Management", desc: "Manage multiple stores from one dashboard" },
    { icon: "🎨", title: "Beautiful Themes", desc: "6+ pre-built themes for any industry" },
    { icon: "💳", title: "Payment Integration", desc: "Stripe, PayPal, UPI, Cash on Delivery" },
    { icon: "📦", title: "Order Management", desc: "Track orders in real-time with status updates" },
    { icon: "🌍", title: "Multi-Currency", desc: "Support for 6+ currencies worldwide" },
    { icon: "📱", title: "Mobile Responsive", desc: "Perfect on all devices and screen sizes" },
    { icon: "🚚", title: "Shipping Zones", desc: "Configure shipping rates by region" },
    { icon: "💰", title: "Tax Management", desc: "Automated tax calculation by country" },
    { icon: "📊", title: "Analytics Dashboard", desc: "Real-time sales and customer insights" },
    { icon: "🔒", title: "Secure & Reliable", desc: "Enterprise-grade security and uptime" },
    { icon: "🎯", title: "SEO Optimized", desc: "Built-in SEO tools for better rankings" },
    { icon: "⚡", title: "Lightning Fast", desc: "Optimized for speed and performance" },
];

const pricingPlans = [
    {
        name: "Starter",
        price: "Free",
        period: "forever",
        features: [
            "1 Store",
            "Up to 50 Products",
            "Basic Themes",
            "Email Support",
            "SSL Certificate",
            "Mobile Responsive",
        ],
        cta: "Start Free",
        popular: false,
    },
    {
        name: "Professional",
        price: "$29",
        period: "/month",
        features: [
            "3 Stores",
            "Unlimited Products",
            "All Premium Themes",
            "Priority Support",
            "Custom Domain",
            "Advanced Analytics",
            "Multi-Currency",
            "Tax Management",
        ],
        cta: "Start 14-Day Trial",
        popular: true,
    },
    {
        name: "Enterprise",
        price: "Custom",
        period: "pricing",
        features: [
            "Unlimited Stores",
            "Unlimited Products",
            "White Label Solution",
            "24/7 Dedicated Support",
            "Custom Development",
            "API Access",
            "Advanced Integrations",
            "SLA Guarantee",
        ],
        cta: "Contact Sales",
        popular: false,
    },
];

const testimonials = [
    {
        name: "Sarah Johnson",
        role: "Founder, FreshMart",
        image: "👩‍💼",
        text: "MetaStore helped us launch our grocery store in just 2 days! The platform is incredibly easy to use and the support team is amazing.",
        rating: 5,
    },
    {
        name: "Michael Chen",
        role: "CEO, TechGadgets",
        image: "👨‍💼",
        text: "We've been using MetaStore for 6 months and our sales have increased by 300%. The analytics and multi-currency support are game-changers!",
        rating: 5,
    },
    {
        name: "Priya Sharma",
        role: "Owner, Fashion Hub",
        image: "👩‍💻",
        text: "The best e-commerce platform I've used! Beautiful themes, easy customization, and excellent payment integration. Highly recommended!",
        rating: 5,
    },
];

export default function LandingPage() {
    const [activeFAQ, setActiveFAQ] = useState<number | null>(null);

    return (
        <div className="min-h-screen bg-white">
            {/* Navigation */}
            <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-lg border-b border-gray-100 z-50 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-2">
                            <div className="text-3xl">🚀</div>
                            <span className="text-2xl font-bold">
                                Meta<span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Store</span>
                            </span>
                        </div>
                        <div className="hidden md:flex items-center gap-8">
                            <a href="#features" className="text-gray-600 hover:text-purple-600 font-medium">Features</a>
                            <a href="#pricing" className="text-gray-600 hover:text-purple-600 font-medium">Pricing</a>
                            <a href="#testimonials" className="text-gray-600 hover:text-purple-600 font-medium">Testimonials</a>
                            <Link
                                href="/onboarding"
                                className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-full hover:shadow-lg hover:scale-105 transition-all"
                            >
                                Start Free Trial →
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="pt-32 pb-20 bg-gradient-to-br from-purple-50 via-white to-pink-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-4xl mx-auto">
                        <div className="inline-block mb-6">
                            <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold">
                                🎉 Launch Your Store in Minutes, Not Months
                            </span>
                        </div>
                        <h1 className="text-6xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
                            Build Your Dream
                            <br />
                            <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 bg-clip-text text-transparent">
                                E-Commerce Store
                            </span>
                        </h1>
                        <p className="text-xl md:text-2xl text-gray-600 mb-10 leading-relaxed">
                            The most powerful SaaS platform to create, manage, and scale your online store.
                            <br />No coding required. Start selling in minutes.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link
                                href="/onboarding"
                                className="px-10 py-5 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-lg font-bold rounded-full hover:shadow-2xl hover:scale-105 transition-all"
                            >
                                🚀 Start Free Trial
                            </Link>
                            <a
                                href="#features"
                                className="px-10 py-5 border-2 border-gray-300 text-gray-700 text-lg font-bold rounded-full hover:border-purple-600 hover:text-purple-600 transition-all"
                            >
                                📖 Learn More
                            </a>
                        </div>
                        <div className="mt-12 flex items-center justify-center gap-8 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                                <span className="text-green-500 text-xl">✓</span>
                                <span>No credit card required</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-green-500 text-xl">✓</span>
                                <span>14-day free trial</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-green-500 text-xl">✓</span>
                                <span>Cancel anytime</span>
                            </div>
                        </div>
                    </div>

                    {/* Hero Image/Animation */}
                    <div className="mt-20 relative">
                        <div className="relative bg-gradient-to-br from-purple-100 to-pink-100 rounded-3xl p-8 shadow-2xl">
                            <div className="grid md:grid-cols-3 gap-6">
                                <div className="bg-white rounded-xl p-6 shadow-lg transform hover:scale-105 transition-all">
                                    <div className="text-5xl mb-4">🛒</div>
                                    <h3 className="font-bold text-gray-900 mb-2">Easy Setup</h3>
                                    <p className="text-gray-600 text-sm">Launch in 5 minutes</p>
                                </div>
                                <div className="bg-white rounded-xl p-6 shadow-lg transform hover:scale-105 transition-all">
                                    <div className="text-5xl mb-4">💳</div>
                                    <h3 className="font-bold text-gray-900 mb-2">Secure Payments</h3>
                                    <p className="text-gray-600 text-sm">Multiple gateways</p>
                                </div>
                                <div className="bg-white rounded-xl p-6 shadow-lg transform hover:scale-105 transition-all">
                                    <div className="text-5xl mb-4">📊</div>
                                    <h3 className="font-bold text-gray-900 mb-2">Analytics</h3>
                                    <p className="text-gray-600 text-sm">Real-time insights</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section id="features" className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-5xl font-bold text-gray-900 mb-4">
                            Everything You Need to Succeed
                        </h2>
                        <p className="text-xl text-gray-600">
                            Powerful features to help you sell more and grow faster
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className="p-6 bg-gradient-to-br from-gray-50 to-white border border-gray-100 rounded-2xl hover:shadow-xl hover:scale-105 transition-all"
                            >
                                <div className="text-5xl mb-4">{feature.icon}</div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">{feature.title}</h3>
                                <p className="text-gray-600">{feature.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Pricing Section */}
            <section id="pricing" className="py-20 bg-gradient-to-br from-purple-50 to-pink-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-5xl font-bold text-gray-900 mb-4">
                            Simple, Transparent Pricing
                        </h2>
                        <p className="text-xl text-gray-600">
                            Choose the perfect plan for your business
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {pricingPlans.map((plan, index) => (
                            <div
                                key={index}
                                className={`relative bg-white rounded-3xl p-8 ${plan.popular
                                        ? "border-4 border-purple-600 shadow-2xl scale-105"
                                        : "border border-gray-200 shadow-lg"
                                    }`}
                            >
                                {plan.popular && (
                                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                                        <span className="px-4 py-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-bold rounded-full">
                                            ⭐ MOST POPULAR
                                        </span>
                                    </div>
                                )}
                                <div className="text-center mb-8">
                                    <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                                    <div className="flex items-baseline justify-center gap-2">
                                        <span className="text-5xl font-bold text-gray-900">{plan.price}</span>
                                        <span className="text-gray-600">{plan.period}</span>
                                    </div>
                                </div>
                                <ul className="space-y-4 mb-8">
                                    {plan.features.map((feature, idx) => (
                                        <li key={idx} className="flex items-center gap-3">
                                            <span className="text-green-500 text-xl">✓</span>
                                            <span className="text-gray-700">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                                <Link
                                    href="/onboarding"
                                    className={`block w-full py-4 text-center font-bold rounded-xl transition-all ${plan.popular
                                            ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:shadow-xl hover:scale-105"
                                            : "bg-gray-100 text-gray-900 hover:bg-gray-200"
                                        }`}
                                >
                                    {plan.cta}
                                </Link>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Testimonials */}
            <section id="testimonials" className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-5xl font-bold text-gray-900 mb-4">
                            Loved by Thousands of Merchants
                        </h2>
                        <p className="text-xl text-gray-600">
                            See what our customers have to say
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {testimonials.map((testimonial, index) => (
                            <div
                                key={index}
                                className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 hover:shadow-xl transition-all"
                            >
                                <div className="flex items-center gap-1 mb-4">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <span key={i} className="text-yellow-400 text-xl">⭐</span>
                                    ))}
                                </div>
                                <p className="text-gray-700 mb-6 italic">"{testimonial.text}"</p>
                                <div className="flex items-center gap-3">
                                    <div className="text-4xl">{testimonial.image}</div>
                                    <div>
                                        <div className="font-bold text-gray-900">{testimonial.name}</div>
                                        <div className="text-sm text-gray-600">{testimonial.role}</div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-20 bg-gradient-to-r from-purple-600 to-pink-600">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-5xl font-bold text-white mb-6">
                        Ready to Start Selling?
                    </h2>
                    <p className="text-2xl text-purple-100 mb-10">
                        Join thousands of successful merchants using MetaStore
                    </p>
                    <Link
                        href="/onboarding"
                        className="inline-block px-12 py-5 bg-white text-purple-600 text-lg font-bold rounded-full hover:shadow-2xl hover:scale-105 transition-all"
                    >
                        🚀 Create Your Store Now - It's Free!
                    </Link>
                    <p className="text-purple-100 mt-6">
                        No credit card required • 14-day free trial • Cancel anytime
                    </p>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-900 text-white py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-4 gap-8 mb-8">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <div className="text-3xl">🚀</div>
                                <span className="text-2xl font-bold">MetaStore</span>
                            </div>
                            <p className="text-gray-400">
                                The ultimate SaaS platform for building and managing your e-commerce empire.
                            </p>
                        </div>
                        <div>
                            <h4 className="font-bold mb-4">Product</h4>
                            <ul className="space-y-2 text-gray-400">
                                <li><a href="#features" className="hover:text-white">Features</a></li>
                                <li><a href="#pricing" className="hover:text-white">Pricing</a></li>
                                <li><a href="#" className="hover:text-white">Themes</a></li>
                                <li><a href="#" className="hover:text-white">Integrations</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold mb-4">Company</h4>
                            <ul className="space-y-2 text-gray-400">
                                <li><a href="#" className="hover:text-white">About Us</a></li>
                                <li><a href="#" className="hover:text-white">Blog</a></li>
                                <li><a href="#" className="hover:text-white">Careers</a></li>
                                <li><a href="#" className="hover:text-white">Contact</a></li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-bold mb-4">Support</h4>
                            <ul className="space-y-2 text-gray-400">
                                <li><a href="#" className="hover:text-white">Help Center</a></li>
                                <li><a href="#" className="hover:text-white">Documentation</a></li>
                                <li><a href="#" className="hover:text-white">API Reference</a></li>
                                <li><a href="#" className="hover:text-white">Status</a></li>
                            </ul>
                        </div>
                    </div>
                    <div className="border-t border-gray-800 pt-8 text-center text-gray-400">
                        <p>© 2026 MetaStore. All rights reserved. Built with ❤️ for entrepreneurs worldwide.</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
