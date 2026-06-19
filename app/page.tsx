"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";

// ============================================
// PREMIUM SAAS DATA
// ============================================

const features = [
  {
    icon: "grid",
    title: "Multi-Store Architecture",
    desc: "Manage an entire fleet of independent stores from one unified command center.",
    color: "emerald"
  },
  {
    icon: "layout",
    title: "Visual Page Builder",
    desc: "Craft stunning storefronts with our drag-and-drop builder. No coding required.",
    color: "orange"
  },
  {
    icon: "credit-card",
    title: "Global Payments",
    desc: "Accept payments anywhere with built-in Stripe integration and multi-currency support.",
    color: "slate"
  },
  {
    icon: "cpu",
    title: "AI-Powered Studio",
    desc: "Generate professional themes, copy, and product layouts instantly using advanced AI.",
    color: "emerald"
  },
  {
    icon: "trending-up",
    title: "Advanced Analytics",
    desc: "Make data-driven decisions with real-time insights and conversion tracking.",
    color: "orange"
  },
  {
    icon: "shield",
    title: "Enterprise Security",
    desc: "Bank-grade security, automated backups, and 99.99% uptime guarantee.",
    color: "slate"
  },
];

const pricingPlans = [
  {
    name: "Starter",
    price: "Free",
    period: "forever",
    description: "Perfect for exploring the platform and setting up your first store.",
    features: [
      "1 Storefront",
      "Up to 50 Products",
      "Standard Themes",
      "Community Support",
    ],
    cta: "Get Started",
    popular: false,
    buttonStyle: "bg-white text-slate-900 border border-slate-200 hover:border-slate-300 hover:bg-slate-50",
  },
  {
    name: "Professional",
    price: "$39",
    period: "/month",
    description: "Everything you need to scale your growing e-commerce business.",
    features: [
      "Up to 5 Stores",
      "Unlimited Products",
      "Premium Theme Library",
      "AI Image Studio Access",
      "Priority Email Support",
      "Advanced Analytics",
    ],
    cta: "Start 14-Day Trial",
    popular: true,
    buttonStyle: "bg-indigo-600 text-white hover:bg-indigo-700 shadow-md shadow-indigo-500/20",
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "Tailored infrastructure for high-volume merchants and agencies.",
    features: [
      "Unlimited Stores",
      "White-label Solution",
      "Dedicated Success Manager",
      "Custom API Integration",
      "24/7 Phone Support",
      "SLA Guarantee",
    ],
    cta: "Contact Sales",
    popular: false,
    buttonStyle: "bg-slate-900 text-white hover:bg-slate-800",
  },
];

const stats = [
  { value: "50K+", label: "Active Stores" },
  { value: "$2B+", label: "Total Volume" },
  { value: "99.9%", label: "Uptime" },
  { value: "24/7", label: "Expert Support" },
];

function Icon({ name, className = "" }: { name: string, className?: string }) {
  // Simple SVG icon renderer based on name
  const icons: Record<string, React.ReactNode> = {
    grid: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />,
    layout: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />,
    "credit-card": <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />,
    cpu: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m14-6h2m-2 6h2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />,
    "trending-up": <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />,
    shield: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />,
    check: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />,
    arrowRight: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
  };

  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      {icons[name]}
    </svg>
  );
}

// ============================================
// MAIN LANDING PAGE
// ============================================

export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-slate-900 font-sans selection:bg-orange-200 selection:text-orange-900">
      {/* ============================================ */}
      {/* NAVIGATION - Premium Glassmorphism */}
      {/* ============================================ */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrollY > 20
        ? 'bg-white/80 backdrop-blur-md border-b border-slate-200/80 shadow-sm'
        : 'bg-transparent'
        }`}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center shadow-sm">
                <span className="text-xl text-white font-black tracking-tighter">S</span>
              </div>
              <span className="text-2xl font-black tracking-tight text-slate-900">
                Store<span className="text-indigo-600">Fleet</span>
              </span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">Platform</a>
              <a href="#pricing" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">Pricing</a>
              <Link href="/guide" className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors">Guides & Resources</Link>
              
              <div className="flex items-center gap-4 ml-4">
                <Link
                  href="/login"
                  className="text-sm font-semibold text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/admin"
                  className="text-sm font-semibold px-4 py-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors flex items-center gap-2"
                >
                  Admin
                </Link>
                <Link
                  href="/onboarding"
                  className="text-sm font-semibold px-5 py-2.5 bg-slate-900 text-white rounded-lg hover:bg-slate-800 hover:shadow-lg hover:shadow-slate-900/10 transition-all active:scale-95"
                >
                  Start Building
                </Link>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 text-slate-900"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <span className={`block w-5 h-0.5 bg-current transition-all ${isMobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`} />
              <span className={`block w-5 h-0.5 bg-current transition-all ${isMobileMenuOpen ? 'opacity-0' : ''}`} />
              <span className={`block w-5 h-0.5 bg-current transition-all ${isMobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`} />
            </button>
          </div>
        </div>
      </nav>

      {/* ============================================ */}
      {/* HERO SECTION */}
      {/* ============================================ */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        {/* Subtle Background Pattern */}
        <div className="absolute inset-0 z-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '32px 32px' }}></div>
        
        {/* Abstract shapes */}
        <div className="absolute top-0 right-0 -translate-y-12 translate-x-1/3 w-[800px] h-[800px] bg-orange-100/50 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-0 left-0 translate-y-1/3 -translate-x-1/3 w-[600px] h-[600px] bg-emerald-50/60 rounded-full blur-3xl -z-10"></div>

        <div className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-slate-200 text-sm font-medium text-slate-600 mb-8 shadow-sm">
            <span className="flex h-2 w-2 rounded-full bg-indigo-500"></span>
            StoreFleet 2.0 is now live
          </div>
          
          <h1 className="text-5xl md:text-7xl lg:text-[84px] font-black tracking-tight text-slate-900 mb-8 leading-[1.05]">
            Build limitless <br/>
            <span className="relative inline-block">
              <span className="relative z-10">commerce platforms</span>
              <span className="absolute bottom-2 left-0 w-full h-4 bg-indigo-200/60 -z-10 -rotate-1"></span>
            </span>
          </h1>
          
          <p className="text-lg md:text-xl text-slate-600 max-w-3xl mx-auto mb-10 leading-relaxed font-medium">
            The premium multi-tenant SaaS for creating, managing, and scaling independent web stores. 
            Empower your merchants with beautiful themes, drag-and-drop builders, and robust APIs.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/onboarding"
              className="w-full sm:w-auto px-8 py-4 bg-indigo-600 text-white text-base font-bold rounded-xl hover:bg-indigo-700 hover:shadow-xl hover:shadow-indigo-500/20 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
            >
              Start Your Free Trial
              <Icon name="arrowRight" className="w-5 h-5" />
            </Link>
            <Link
              href="/admin"
              className="w-full sm:w-auto px-8 py-4 bg-white border border-slate-200 text-slate-700 text-base font-bold rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-2"
            >
              Explore Dashboard
            </Link>
          </div>
          
          <p className="mt-6 text-sm text-slate-500 font-medium">No credit card required. 14-day free trial.</p>
        </div>

        {/* Dashboard Preview Image Placeholder */}
        <div className="relative max-w-6xl mx-auto mt-20 px-6 lg:px-8">
          <div className="rounded-2xl border border-slate-200/60 bg-white/50 backdrop-blur-sm p-2 shadow-2xl shadow-slate-200/50">
            <div className="rounded-xl overflow-hidden border border-slate-100 bg-slate-50 aspect-[16/9] flex items-center justify-center relative">
              {/* Mock Dashboard UI */}
              <div className="absolute inset-0 bg-white flex flex-col">
                {/* Header */}
                <div className="h-14 border-b border-slate-100 flex items-center px-6 justify-between">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                    <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                    <div className="w-3 h-3 rounded-full bg-slate-200"></div>
                  </div>
                  <div className="w-48 h-6 bg-slate-100 rounded-md"></div>
                  <div className="w-8 h-8 bg-slate-100 rounded-full"></div>
                </div>
                <div className="flex flex-1">
                  {/* Sidebar */}
                  <div className="w-64 border-r border-slate-100 p-6 flex flex-col gap-4 hidden md:flex">
                    <div className="w-3/4 h-5 bg-slate-200 rounded mb-4"></div>
                    <div className="w-full h-4 bg-slate-100 rounded"></div>
                    <div className="w-full h-4 bg-slate-100 rounded"></div>
                    <div className="w-5/6 h-4 bg-slate-100 rounded"></div>
                    <div className="w-full h-4 bg-slate-100 rounded"></div>
                  </div>
                  {/* Main content */}
                  <div className="flex-1 p-8">
                    <div className="flex justify-between mb-8">
                      <div>
                        <div className="w-32 h-6 bg-slate-200 rounded mb-2"></div>
                        <div className="w-48 h-4 bg-slate-100 rounded"></div>
                      </div>
                      <div className="w-32 h-10 bg-emerald-500/10 rounded-lg"></div>
                    </div>
                    {/* Stats row */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
                      {[1,2,3].map(i => (
                         <div key={i} className="h-32 border border-slate-100 rounded-xl p-6 flex flex-col justify-between">
                           <div className="w-12 h-12 bg-slate-50 rounded-full"></div>
                           <div>
                             <div className="w-24 h-4 bg-slate-100 rounded mb-2"></div>
                             <div className="w-16 h-6 bg-slate-200 rounded"></div>
                           </div>
                         </div>
                      ))}
                    </div>
                    {/* Chart area */}
                    <div className="h-64 border border-slate-100 rounded-xl p-6 bg-slate-50/50"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================ */}
      {/* LOGOS SECTION */}
      {/* ============================================ */}
      <section className="py-12 border-y border-slate-200/60 bg-white">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center">
          <p className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-8">Powering the next generation of commerce</p>
          <div className="flex flex-wrap justify-center items-center gap-10 md:gap-20 opacity-40 grayscale">
            {/* Abstract logo shapes */}
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center gap-2 font-black text-2xl text-slate-800">
                <div className="w-8 h-8 bg-slate-800 rounded-md"></div>
                Brand {i}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================ */}
      {/* FEATURES SECTION */}
      {/* ============================================ */}
      <section id="features" className="py-24 lg:py-32 bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="mb-20">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 mb-6 max-w-2xl">
              Everything you need to <span className="text-emerald-500">scale beautifully.</span>
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl font-medium">
              We've engineered a robust platform that removes the friction from managing multiple storefronts, 
              letting you focus on what matters most: growing your business.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {features.map((feature, idx) => (
              <div key={idx} className="group">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-6 
                  ${feature.color === 'emerald' ? 'bg-emerald-100 text-emerald-600' : 
                    feature.color === 'orange' ? 'bg-orange-100 text-orange-600' : 
                    'bg-slate-100 text-slate-700'}`}>
                  <Icon name={feature.icon} className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================ */}
      {/* PRICING SECTION */}
      {/* ============================================ */}
      <section id="pricing" className="py-24 lg:py-32 bg-white border-t border-slate-200/60">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-black tracking-tight text-slate-900 mb-6">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto font-medium">
              Start for free, then choose a plan that scales with your growth. No hidden fees.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingPlans.map((plan, idx) => (
              <div 
                key={idx} 
                className={`relative flex flex-col p-8 rounded-3xl transition-all duration-300 ${
                  plan.popular 
                  ? 'bg-slate-900 text-white shadow-2xl shadow-slate-900/10 scale-100 md:scale-105 z-10' 
                  : 'bg-white text-slate-900 border border-slate-200'
                }`}
              >
                {plan.popular && (
                  <div className="absolute top-0 right-8 -translate-y-1/2">
                    <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider text-white bg-indigo-600 rounded-full shadow-sm">
                      Most Popular
                    </span>
                  </div>
                )}
                
                <div className="mb-8">
                  <h3 className={`text-xl font-bold mb-2 ${plan.popular ? 'text-white' : 'text-slate-900'}`}>{plan.name}</h3>
                  <p className={`text-sm ${plan.popular ? 'text-slate-400' : 'text-slate-500'} h-10`}>{plan.description}</p>
                </div>

                <div className="mb-8">
                  <div className="flex items-baseline gap-1">
                    <span className="text-5xl font-black tracking-tight">{plan.price}</span>
                    <span className={`font-semibold ${plan.popular ? 'text-slate-400' : 'text-slate-500'}`}>{plan.period}</span>
                  </div>
                </div>

                <ul className="flex-1 space-y-4 mb-8">
                  {plan.features.map((feature, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <Icon name="check" className={`w-5 h-5 shrink-0 mt-0.5 ${plan.popular ? 'text-emerald-400' : 'text-emerald-500'}`} />
                      <span className={`font-medium ${plan.popular ? 'text-slate-300' : 'text-slate-600'}`}>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/onboarding"
                  className={`w-full py-4 rounded-xl font-bold text-center transition-all ${plan.buttonStyle}`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================ */}
      {/* CTA SECTION */}
      {/* ============================================ */}
      <section className="py-24 bg-indigo-600 relative overflow-hidden">
        {/* Background shapes */}
        <div className="absolute inset-0 z-0">
          <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-indigo-500/50 rounded-full blur-3xl translate-x-1/3 -translate-y-1/2"></div>
          <div className="absolute bottom-0 left-0 w-[600px] h-[600px] bg-indigo-800/30 rounded-full blur-3xl -translate-x-1/3 translate-y-1/2"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-6">
            Ready to transform your commerce operations?
          </h2>
          <p className="text-xl text-indigo-100 mb-10 font-medium max-w-2xl mx-auto">
            Join the fastest-growing multi-tenant SaaS platform today. Setup takes less than 5 minutes.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/onboarding"
              className="w-full sm:w-auto px-8 py-4 bg-slate-900 text-white text-base font-bold rounded-xl hover:bg-slate-800 hover:shadow-xl hover:-translate-y-0.5 transition-all"
            >
              Get Started for Free
            </Link>
            <Link
              href="/admin"
              className="w-full sm:w-auto px-8 py-4 bg-white/10 text-white border border-white/20 text-base font-bold rounded-xl hover:bg-white/20 transition-all"
            >
              Talk to Sales
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================ */}
      {/* FOOTER */}
      {/* ============================================ */}
      <footer className="bg-slate-900 text-slate-300 py-16 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid md:grid-cols-5 gap-12 mb-16">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
                  <span className="text-lg text-slate-900 font-black tracking-tighter">M</span>
                </div>
                <span className="text-xl font-black tracking-tight text-white">
                  Store<span className="text-indigo-500">Fleet</span>
                </span>
              </div>
              <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-sm">
                The premium multi-tenant SaaS platform designed for ambitious agencies, brands, and creators to build limitless commerce experiences.
              </p>
            </div>
            
            {[
              { title: 'Product', links: ['Features', 'Themes', 'Pricing', 'API Docs', 'Changelog'] },
              { title: 'Resources', links: ['Guides & Tutorials', 'E-commerce Blog', 'Case Studies', 'Help Center'] },
              { title: 'Company', links: ['About Us', 'Careers', 'Contact', 'Partners'] },
              { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Cookie Policy', 'Security'] },
            ].map((col, i) => (
              <div key={i}>
                <h4 className="font-bold text-white mb-4">{col.title}</h4>
                <ul className="space-y-3">
                  {col.links.map((link, j) => (
                    <li key={j}>
                      <a href="#" className="text-sm font-medium text-slate-400 hover:text-white transition-colors">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm font-medium text-slate-500">© 2026 StoreFleet Inc. All rights reserved.</p>
            <div className="flex items-center gap-4">
              <Link href="/admin" className="text-sm font-medium text-slate-500 hover:text-white transition-colors">Admin Portal</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
