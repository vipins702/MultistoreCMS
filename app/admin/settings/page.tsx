"use client";

import Link from "next/link";
import { useTenant } from "@/contexts/TenantContext";

export default function AdminSettingsPage() {
    const { selectedTenantId } = useTenant();

    if (!selectedTenantId) {
        return (
            <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="text-7xl mb-6 text-slate-200">⚙️</div>
                <h3 className="text-2xl font-black text-slate-300 uppercase tracking-tighter">No Tenant Selected</h3>
                <p className="text-slate-400 font-medium mt-2">Please select a store to manage its settings</p>
            </div>
        );
    }

    const settingCards = [
        {
            title: "General Information",
            description: "Store name, contact info, and business branding settings.",
            icon: "🏪",
            href: "/admin/settings/general",
            color: "bg-blue-50 text-blue-600",
            status: "Complete"
        },
        {
            title: "Storefront Theme",
            description: "Visual identity, colors, typography and layout builder.",
            icon: "🎨",
            href: "/admin/themes",
            color: "bg-purple-50 text-purple-600",
            status: "Managed"
        },
        {
            title: "Payment Methods",
            description: "Configure Stripe, PayPal, Razorpay and COD options.",
            icon: "💳",
            href: "/admin/settings/payment",
            color: "bg-emerald-50 text-emerald-600",
            status: "Required"
        },
        {
            title: "Shipping & Delivery",
            description: "Shipping zones, carrier rates, and weight-based rules.",
            icon: "🚚",
            href: "/admin/settings/shipping",
            color: "bg-orange-50 text-orange-600",
            status: "Setup"
        },
        {
            title: "Taxes & Regional",
            description: "Country-specific tax rates and currency formatting.",
            icon: "💰",
            href: "/admin/settings/tax",
            color: "bg-rose-50 text-rose-600",
            status: "Active"
        },
        {
            title: "Staff & Permissions",
            description: "Manage who can access and edit this tenant store.",
            icon: "👥",
            href: "/admin/settings/staff",
            color: "bg-slate-50 text-slate-600",
            status: "2 Active"
        },
        {
            title: "CMS Whitelabeling",
            description: "Personalize your dashboard theme, brand colors, and font.",
            icon: "💎",
            href: "/admin/settings/whitelabel",
            color: "bg-indigo-50 text-indigo-600",
            status: "New"
        }
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-1000 pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-5xl font-black text-[var(--admin-text-primary)] mb-4 tracking-tighter uppercase italic leading-none">
                        Command <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Deck</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                        <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-60">System Operational Parameters Active</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {settingCards.map((card, i) => (
                    <Link
                        key={i}
                        href={card.href}
                        className="group relative bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border border-[var(--admin-border)] shadow-2xl hover:shadow-indigo-500/5 transition-all duration-700 hover:-translate-y-3 flex flex-col h-full overflow-hidden"
                    >
                        {/* Background Ornament */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--admin-primary)] opacity-[0.03] -mr-16 -mt-16 rounded-full blur-3xl group-hover:opacity-[0.08] transition-opacity duration-700" />

                        <div className={`w-16 h-16 ${card.color.split(' ')[0].replace('bg-', 'bg-')}/10 border border-${card.color.split(' ')[0].replace('bg-', '')}/20 rounded-2xl flex items-center justify-center text-3xl mb-8 group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 shadow-inner`}>
                            <span className="filter grayscale group-hover:grayscale-0 transition-all duration-500">{card.icon}</span>
                        </div>

                        <div className="flex-1 relative z-10">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-black text-[var(--admin-text-primary)] tracking-tight uppercase italic leading-none">{card.title}</h3>
                                <span className="text-[8px] font-black uppercase tracking-[0.2em] px-3 py-1 bg-[var(--admin-border)]/20 text-[var(--admin-text-muted)] rounded-lg border border-[var(--admin-border)] opacity-60 group-hover:opacity-100 transition-opacity">
                                    {card.status}
                                </span>
                            </div>
                            <p className="text-[var(--admin-text-muted)] font-black text-[11px] leading-relaxed uppercase tracking-widest opacity-40 group-hover:opacity-60 transition-opacity italic">
                                {card.description}
                            </p>
                        </div>

                        <div className="mt-10 pt-8 border-t border-[var(--admin-border)] flex items-center justify-between relative z-10">
                            <span className="text-[9px] font-black text-[var(--admin-primary)] uppercase tracking-[0.3em] group-hover:translate-x-2 transition-transform duration-500 italic">Access Protocol</span>
                            <span className="text-2xl opacity-20 group-hover:opacity-100 group-hover:translate-x-1 transition-all duration-500 text-[var(--admin-primary)]">→</span>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Global Telemetry Control */}
            <div className="relative bg-[var(--admin-bg-surface)] rounded-[4rem] p-12 border border-[var(--admin-border)] shadow-2xl overflow-hidden mt-16 group">
                <div className="absolute inset-0 pattern-bg opacity-5 pointer-events-none" />
                <div className="absolute top-0 right-0 w-[40rem] h-[40rem] bg-indigo-500/5 -mr-80 -mt-80 rounded-full blur-[100px] pointer-events-none group-hover:opacity-20 transition-opacity duration-1000" />

                <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
                    <div className="max-w-2xl text-center lg:text-left">
                        <h2 className="text-4xl font-black text-[var(--admin-text-primary)] mb-6 tracking-tighter uppercase italic leading-none">
                            Nexus <span className="text-[var(--admin-text-muted)] font-400 opacity-50">API Terminal</span>
                        </h2>
                        <p className="text-[12px] text-[var(--admin-text-muted)] font-black uppercase tracking-[0.25em] leading-loose opacity-60 italic">
                            Integrate external neural networks and custom storefront protocols via our high-bandwidth documentation portal.
                        </p>
                    </div>
                    <button className="group relative px-14 py-6 bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] font-black rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-[11px] tracking-[0.4em] uppercase overflow-hidden italic">
                        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        Initialize Connection
                    </button>
                </div>
            </div>
        </div>
    );
}
