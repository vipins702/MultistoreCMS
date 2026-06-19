"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ============================================
// STOREFLEET SAAS LANDING PAGE (VIOLET/GREEN/ORANGE)
// ============================================

const features = [
  {
    icon: "grid",
    title: "Multi-Tenant Architecture",
    desc: "Deploy, manage, and scale thousands of independent stores from a single codebase and database.",
    color: "violet"
  },
  {
    icon: "layout",
    title: "Drag-and-Drop Builder",
    desc: "A completely visual, code-free canvas editor that gives your clients Webflow-level control.",
    color: "emerald"
  },
  {
    icon: "credit-card",
    title: "Instant Commerce",
    desc: "Pre-integrated with Stripe and regional payment gateways. Start accepting money on day one.",
    color: "orange"
  },
  {
    icon: "cpu",
    title: "AI Theme Generation",
    desc: "Type a prompt and watch the AI generate an entire premium storefront complete with copy and assets.",
    color: "violet"
  },
  {
    icon: "trending-up",
    title: "Global Edge Network",
    desc: "Rendered dynamically at the edge. Blazing fast page speeds for maximum SEO and conversions.",
    color: "emerald"
  },
  {
    icon: "shield",
    title: "Enterprise Grade",
    desc: "Role-based access control, isolated tenant data, and automated daily database snapshots.",
    color: "orange"
  },
];

function Icon({ name, className = "" }: { name: string, className?: string }) {
  const icons: Record<string, React.ReactNode> = {
    grid: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />,
    layout: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />,
    "credit-card": <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />,
    cpu: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m14-6h2m-2 6h2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />,
    "trending-up": <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />,
    shield: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />,
    arrowRight: <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
  };

  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      {icons[name]}
    </svg>
  );
}

export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-violet-200 selection:text-violet-900 overflow-x-hidden">
      
      {/* NAVIGATION */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrollY > 20 ? 'bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm py-4' : 'bg-transparent py-6'}`}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-violet-600 rounded-xl flex items-center justify-center shadow-lg shadow-violet-600/20">
              <span className="text-xl text-white font-black tracking-tighter">S</span>
            </div>
            <span className="text-2xl font-black tracking-tight text-slate-900">
              Store<span className="text-violet-600">Fleet</span>
            </span>
          </div>

          <div className="hidden md:flex items-center gap-10">
            <a href="#features" className="text-sm font-bold text-slate-600 hover:text-violet-600 transition-colors">Platform</a>
            <Link href="/guide" className="text-sm font-bold text-slate-600 hover:text-violet-600 transition-colors">Resources</Link>
            <Link href="/login" className="text-sm font-bold text-slate-600 hover:text-violet-600 transition-colors">Sign In</Link>
            <Link href="/onboarding" className="text-sm font-bold px-6 py-3 bg-slate-900 text-white rounded-full hover:bg-violet-600 hover:shadow-lg hover:shadow-violet-600/25 transition-all">
              Start Free Trial
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative pt-40 pb-20 lg:pt-56 lg:pb-32 overflow-hidden">
        {/* Violet/Orange/Green Glow Orbs */}
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-violet-200/50 rounded-full blur-[100px] translate-x-1/3 -translate-y-1/3 -z-10" />
        <div className="absolute top-40 left-0 w-[600px] h-[600px] bg-orange-100/60 rounded-full blur-[100px] -translate-x-1/3 -z-10" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-emerald-100/40 rounded-full blur-[100px] translate-y-1/3 -z-10" />

        <div className="max-w-7xl mx-auto px-6 lg:px-8 text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 shadow-sm text-sm font-bold text-slate-600 mb-8">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              StoreFleet 2.0 is now live
            </span>
          </motion.div>
          
          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="text-6xl md:text-8xl font-black tracking-tighter text-slate-900 mb-8 leading-[1.05] max-w-5xl mx-auto">
            Build your own <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 via-orange-500 to-emerald-500">Shopify competitor</span> in an afternoon.
          </motion.h1>
          
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="text-xl md:text-2xl text-slate-600 max-w-3xl mx-auto mb-12 font-medium leading-relaxed">
            The white-label, multi-tenant e-commerce platform for agencies. Give your clients a world-class visual builder, AI themes, and a massive dashboard.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }} className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/onboarding" className="w-full sm:w-auto px-10 py-5 bg-violet-600 text-white text-lg font-bold rounded-full hover:bg-violet-700 hover:shadow-2xl hover:shadow-violet-600/30 hover:-translate-y-1 transition-all flex items-center justify-center gap-2">
              Deploy Your First Store
              <Icon name="arrowRight" className="w-5 h-5" />
            </Link>
            <Link href="/admin" className="w-full sm:w-auto px-10 py-5 bg-white border-2 border-slate-200 text-slate-700 text-lg font-bold rounded-full hover:border-slate-300 hover:bg-slate-50 transition-all flex items-center justify-center gap-2">
              View Admin Demo
            </Link>
          </motion.div>
        </div>

        {/* Dashboard Preview Image */}
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.5 }} className="relative max-w-6xl mx-auto mt-24 px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200/60 bg-white/50 backdrop-blur-xl p-3 shadow-2xl shadow-violet-900/5">
            <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 aspect-[16/9] relative">
              <div className="absolute inset-0 bg-slate-900 flex flex-col">
                <div className="h-16 border-b border-slate-800 flex items-center px-6 gap-6">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                  </div>
                  <div className="h-6 w-64 bg-slate-800 rounded-md"></div>
                </div>
                <div className="flex flex-1">
                  <div className="w-64 border-r border-slate-800 p-6 space-y-4">
                    <div className="w-full h-8 bg-indigo-500/20 rounded-lg border border-indigo-500/30"></div>
                    <div className="w-3/4 h-5 bg-slate-800 rounded"></div>
                    <div className="w-5/6 h-5 bg-slate-800 rounded"></div>
                    <div className="w-full h-5 bg-slate-800 rounded"></div>
                  </div>
                  <div className="flex-1 p-10 space-y-8">
                    <div className="w-48 h-8 bg-slate-800 rounded-lg"></div>
                    <div className="grid grid-cols-3 gap-6">
                      <div className="h-32 bg-slate-800/50 rounded-xl border border-slate-800"></div>
                      <div className="h-32 bg-slate-800/50 rounded-xl border border-slate-800"></div>
                      <div className="h-32 bg-slate-800/50 rounded-xl border border-slate-800"></div>
                    </div>
                    <div className="h-64 bg-slate-800/30 rounded-xl border border-slate-800"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-32 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl md:text-6xl font-black tracking-tight text-slate-900 mb-6">
              The Engine for <span className="text-orange-500">Agencies</span>.
            </h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto font-medium">
              We abstracted away the complex backend infrastructure so you can focus on building beautiful storefronts for your clients.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
            {features.map((feature, idx) => (
              <div key={idx} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-sm
                  ${feature.color === 'violet' ? 'bg-violet-100 text-violet-600' : 
                    feature.color === 'orange' ? 'bg-orange-100 text-orange-600' : 
                    'bg-emerald-100 text-emerald-600'}`}>
                  <Icon name={feature.icon} className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4 tracking-tight">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed font-medium">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-32 bg-slate-900 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-violet-600/30 rounded-full blur-[120px] -z-10"></div>
        <div className="max-w-4xl mx-auto px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-5xl md:text-7xl font-black tracking-tight text-white mb-8">
            Ready to claim your <span className="text-emerald-400">independence?</span>
          </h2>
          <p className="text-2xl text-slate-300 mb-12 font-medium max-w-2xl mx-auto">
            Stop paying $299/mo per client store to other platforms. Consolidate your empire today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/onboarding" className="w-full sm:w-auto px-10 py-5 bg-emerald-500 text-slate-900 text-lg font-black rounded-full hover:bg-emerald-400 hover:scale-105 transition-all">
              Get Started For Free
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white py-16 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-black">S</span>
            </div>
            <span className="text-xl font-black tracking-tight text-slate-900">
              Store<span className="text-violet-600">Fleet</span>
            </span>
          </div>
          <p className="text-slate-500 font-medium font-sm">© 2026 StoreFleet Inc. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/admin" className="text-sm font-bold text-slate-400 hover:text-slate-900">Admin Login</Link>
            <Link href="/guide" className="text-sm font-bold text-slate-400 hover:text-slate-900">Guides</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}