"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";

// ============================================
// STOREFLEET — PREMIUM $10K SAAS LANDING PAGE
// Design System: Inter + Outfit | Indigo→Violet→Pink
// ============================================

const features = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    ),
    title: "Multi-Tenant Architecture",
    desc: "Run many independent stores, each with its own products, theme and orders, from one dashboard.",
    gradient: "from-indigo-500 to-violet-500",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
      </svg>
    ),
    title: "Visual Page Builder",
    desc: "A drag-and-drop canvas editor giving your clients Webflow-level design control.",
    gradient: "from-violet-500 to-pink-500",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
    title: "Instant Commerce",
    desc: "UPI, cards and netbanking through each seller's own Razorpay account, plus cash on delivery.",
    gradient: "from-pink-500 to-rose-500",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.17.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
      </svg>
    ),
    title: "AI Theme Engine",
    desc: "Describe your brand and watch the AI generate an entire premium storefront in seconds.",
    gradient: "from-indigo-500 to-cyan-500",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </svg>
    ),
    title: "Global Edge CDN",
    desc: "Rendered dynamically at the edge. Blazing page speeds for maximum SEO and conversions.",
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
      </svg>
    ),
    title: "Built-in Security",
    desc: "Role-based access, data kept separate for every store, and theme snapshots you can restore.",
    gradient: "from-amber-500 to-orange-500",
  },
];

export default function LandingPage() {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-[#06060a] text-slate-100 overflow-x-hidden relative" style={{ fontFamily: "'Inter', 'Outfit', sans-serif" }}>
      
      {/* ─── AMBIENT BACKGROUND ─── */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-15%] right-[-10%] w-[70%] h-[50%] rounded-full bg-indigo-600/8 blur-[160px]" />
        <div className="absolute top-[30%] left-[-15%] w-[50%] h-[40%] rounded-full bg-violet-600/6 blur-[140px]" />
        <div className="absolute bottom-[-10%] right-[10%] w-[40%] h-[40%] rounded-full bg-pink-600/5 blur-[120px]" />
        <div className="absolute top-[60%] left-[30%] w-[30%] h-[30%] rounded-full bg-cyan-600/4 blur-[100px]" />
      </div>

      {/* ─── NAVIGATION ─── */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 ${scrollY > 30 ? 'bg-[#06060a]/80 backdrop-blur-2xl border-b border-white/5 shadow-2xl shadow-black/20' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:shadow-indigo-500/40 transition-shadow duration-300">
              <span className="text-xl text-white font-black tracking-tighter" style={{ fontFamily: "'Outfit', sans-serif" }}>S</span>
            </div>
            <span className="text-2xl font-bold tracking-tight text-white" style={{ fontFamily: "'Outfit', sans-serif" }}>
              Store<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Fleet</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            <a href="#features" className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-white/5">Platform</a>
            <Link href="/guide" className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-white/5">Resources</Link>
            <div className="w-px h-5 bg-white/10 mx-2" />
            <Link href="/login" className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors rounded-lg hover:bg-white/5">Sign In</Link>
            <Link href="/onboarding" className="ml-2 px-6 py-2.5 text-sm font-semibold bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl hover:from-indigo-400 hover:to-violet-400 transition-all duration-300 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:-translate-y-0.5">
              Start Free Trial
            </Link>
          </div>
          <Link href="/onboarding" className="md:hidden px-4 py-2 text-sm font-semibold bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl shadow-lg shadow-indigo-500/20">
            Start Free Trial
          </Link>
        </div>
      </nav>

      {/* ─── HERO SECTION ─── */}
      <section className="relative pt-36 pb-20 lg:pt-48 lg:pb-32">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-5xl mx-auto">
            <motion.div initial={{ y: 20 }} animate={{ y: 0 }} transition={{ duration: 0.6 }}>
              <span className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full bg-white/[0.04] border border-white/[0.08] text-[13px] font-medium text-slate-400 mb-8 backdrop-blur-sm">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                StoreFleet 2.0 — Now with AI Theme Engine
              </span>
            </motion.div>
            
            <motion.h1 initial={{ y: 20 }} animate={{ y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
              className="text-[clamp(2.5rem,6vw,5.5rem)] font-extrabold tracking-tight text-white leading-[1.05] mb-8"
              style={{ fontFamily: "'Outfit', sans-serif" }}
            >
              Build your own{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-violet-400 to-pink-400 animate-gradient">
                Shopify competitor
              </span>
              <br />in an afternoon.
            </motion.h1>
            
            <motion.p initial={{ y: 20 }} animate={{ y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-12 leading-relaxed font-normal"
            >
              The white-label, multi-tenant e-commerce platform for agencies. Visual builder, AI-powered themes, and a powerful administration dashboard.
            </motion.p>

            <motion.div initial={{ y: 20 }} animate={{ y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row items-center justify-center gap-4"
            >
              <Link href="/onboarding" className="group w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-indigo-500 to-violet-500 text-white text-base font-semibold rounded-2xl hover:from-indigo-400 hover:to-violet-400 transition-all duration-300 shadow-xl shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:-translate-y-0.5 flex items-center justify-center gap-2.5">
                Deploy Your First Store
                <svg className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </Link>
              <Link href="/login" className="w-full sm:w-auto px-8 py-4 bg-white/[0.04] border border-white/[0.08] text-slate-300 text-base font-semibold rounded-2xl hover:bg-white/[0.08] hover:border-white/[0.12] transition-all duration-300 flex items-center justify-center gap-2.5 backdrop-blur-sm">
                Seller Sign In
              </Link>
            </motion.div>
          </div>

          {/* Dashboard Preview */}
          <motion.div initial={{ y: 40 }} animate={{ y: 0 }} transition={{ duration: 0.8, delay: 0.5 }}
            className="relative max-w-5xl mx-auto mt-20"
          >
            <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/20 via-violet-500/20 to-pink-500/20 rounded-[2rem] blur-3xl opacity-40" />
            <div className="relative rounded-2xl border border-white/[0.08] bg-white/[0.02] backdrop-blur-sm p-2 shadow-2xl">
              <div className="rounded-xl overflow-hidden border border-white/[0.06]">
                <Image
                  src="/images/dashboard-hero.png"
                  alt="StoreFleet Dashboard"
                  width={1200}
                  height={675}
                  className="w-full h-auto"
                  priority
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section id="features" className="py-32 relative">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
          <div className="text-center mb-20">
            <motion.div initial={{ y: 20 }} whileInView={{ y: 0 }} viewport={{ once: true }}>
              <span className="text-sm font-semibold text-indigo-400 uppercase tracking-widest mb-4 block">Platform</span>
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white mb-6" style={{ fontFamily: "'Outfit', sans-serif" }}>
                Everything agencies need.
              </h2>
              <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                We abstracted away the complex backend infrastructure so you can focus on building beautiful storefronts.
              </p>
            </motion.div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map((feature, idx) => (
              <motion.div key={idx} initial={{ y: 20 }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ delay: idx * 0.08 }}
                className="group relative bg-white/[0.02] backdrop-blur-sm p-8 rounded-2xl border border-white/[0.06] hover:border-white/[0.12] transition-all duration-500 hover:-translate-y-1"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-5 shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                  style={{ boxShadow: `0 8px 24px rgba(99, 102, 241, 0.15)` }}
                >
                  <div className="text-white">{feature.icon}</div>
                </div>
                <h3 className="text-lg font-semibold text-white mb-2.5 tracking-tight">{feature.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>

          {/* Features Illustration */}
          <motion.div initial={false} viewport={{ once: true }} transition={{ duration: 1 }}
            className="mt-20 relative max-w-4xl mx-auto"
          >
            <div className="absolute -inset-8 bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-pink-500/10 rounded-3xl blur-3xl" />
            <div className="relative rounded-2xl overflow-hidden border border-white/[0.06]">
              <Image
                src="/images/features-illustration.png"
                alt="Platform Architecture"
                width={1200}
                height={675}
                className="w-full h-auto"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── CTA ─── */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/8 rounded-full blur-[200px]" />
        <div className="max-w-3xl mx-auto px-6 lg:px-8 text-center relative z-10">
          <motion.div initial={{ y: 20 }} whileInView={{ y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-6" style={{ fontFamily: "'Outfit', sans-serif" }}>
              Ready to claim your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">independence?</span>
            </h2>
            <p className="text-lg text-slate-400 mb-10 max-w-xl mx-auto">
              Stop paying high monthly subscriptions per client store. Consolidate your ecommerce empire today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/onboarding" className="w-full sm:w-auto px-10 py-4 bg-gradient-to-r from-indigo-500 via-violet-500 to-pink-500 text-white text-base font-semibold rounded-2xl hover:opacity-90 hover:-translate-y-0.5 transition-all duration-300 shadow-xl shadow-indigo-500/20">
                Get Started Free
              </Link>
              <Link href="/login" className="w-full sm:w-auto px-10 py-4 bg-white/[0.04] border border-white/[0.08] text-slate-300 text-base font-semibold rounded-2xl hover:bg-white/[0.08] transition-all duration-300 backdrop-blur-sm">
                Sign In
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── FOOTER ─── */}
      <footer className="border-t border-white/[0.04] bg-[#06060a]">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-16">
          <div className="grid md:grid-cols-4 gap-12 mb-16">
            <div className="md:col-span-1">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <span className="text-white font-bold text-sm" style={{ fontFamily: "'Outfit', sans-serif" }}>S</span>
                </div>
                <span className="text-xl font-bold tracking-tight text-white" style={{ fontFamily: "'Outfit', sans-serif" }}>
                  Store<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Fleet</span>
                </span>
              </div>
              <p className="text-sm text-slate-500 leading-relaxed">
                The multi-tenant e-commerce platform built for agencies and enterprise.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Platform</h4>
              <ul className="space-y-3">
                <li><a href="#features" className="text-sm text-slate-500 hover:text-white transition-colors">Features</a></li>
                <li><Link href="/login" className="text-sm text-slate-500 hover:text-white transition-colors">Seller Sign In</Link></li>
                <li><Link href="/onboarding" className="text-sm text-slate-500 hover:text-white transition-colors">Get Started</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Resources</h4>
              <ul className="space-y-3">
                <li><Link href="/guide" className="text-sm text-slate-500 hover:text-white transition-colors">Guide</Link></li>
                <li><Link href="/contact" className="text-sm text-slate-500 hover:text-white transition-colors">Contact</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">Company</h4>
              <ul className="space-y-3">
                <li><Link href="/about" className="text-sm text-slate-500 hover:text-white transition-colors">About</Link></li>
                <li><Link href="/privacy" className="text-sm text-slate-500 hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="text-sm text-slate-500 hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link href="/refund-policy" className="text-sm text-slate-500 hover:text-white transition-colors">Refund Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-white/[0.04] flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-600">&copy; {new Date().getFullYear()} StoreFleet. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <Link href="/login" className="text-sm text-slate-500 hover:text-white transition-colors">Sign In</Link>
              <Link href="/contact" className="text-sm text-slate-500 hover:text-white transition-colors">Contact</Link>
              <Link href="/guide" className="text-sm text-slate-500 hover:text-white transition-colors">Guides</Link>
            </div>
          </div>
        </div>
      </footer>

      <style jsx global>{`
        @keyframes gradient {
          0%, 100% { background-size: 200% 200%; background-position: 0% 50%; }
          50% { background-size: 200% 200%; background-position: 100% 50%; }
        }
        .animate-gradient {
          animation: gradient 6s ease infinite;
          background-size: 200% 200%;
        }
      `}</style>
    </div>
  );
}