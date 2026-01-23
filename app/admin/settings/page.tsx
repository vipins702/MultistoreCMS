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
        <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700 pb-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
                <div className="animate-in fade-in slide-in-from-left duration-700">
                    <h1 className="text-4xl font-800 text-slate-900 mb-2 tracking-tight">
                        Store Settings
                    </h1>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        <p className="text-[10px] font-700 text-slate-400 uppercase tracking-widest leading-none">
                            System configuration active
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
                {settingCards.map((card, i) => (
                    <Link
                        key={i}
                        href={card.href}
                        className="group bg-white rounded-2xl p-8 border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-100 transition-all duration-300 flex flex-col h-full overflow-hidden animate-in"
                        style={{ animationDelay: `${i * 50}ms` }}
                    >
                        <div className={`w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-xl mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm`}>
                            {card.icon}
                        </div>

                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-[11px] font-800 text-slate-900 tracking-wider uppercase group-hover:text-indigo-600 transition-colors">{card.title}</h3>
                                <span className="text-[8px] font-800 uppercase tracking-widest px-2.5 py-1 bg-slate-50 text-slate-400 rounded-lg border border-slate-100 group-hover:text-indigo-600 group-hover:border-indigo-100 transition-all">
                                    {card.status}
                                </span>
                            </div>
                            <p className="text-slate-500 font-500 text-xs leading-relaxed">
                                {card.description}
                            </p>
                        </div>

                        <div className="mt-8 pt-6 border-t border-slate-50 flex items-center justify-between">
                            <span className="text-[9px] font-800 text-slate-400 uppercase tracking-widest group-hover:text-indigo-600 transition-colors">Manage Settings</span>
                            <span className="text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all">→</span>
                        </div>
                    </Link>
                ))}
            </div>

            {/* API Integration Card */}
            <div className="relative bg-white rounded-3xl p-12 border border-slate-200 shadow-sm overflow-hidden group">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-50 group-hover:scale-110 transition-transform duration-700" />

                <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
                    <div className="max-w-2xl text-center lg:text-left">
                        <h2 className="text-2xl font-800 text-slate-900 mb-4 tracking-tight uppercase">
                            API & Integration
                        </h2>
                        <p className="text-xs text-slate-500 font-500 leading-loose max-w-xl">
                            Integrate external applications and custom storefront protocols via our developer documentation portal. Secure API access for headless commerce implementations.
                        </p>
                    </div>
                    <button className="px-10 py-4 bg-indigo-600 text-white font-800 rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 hover:scale-105 active:scale-95 transition-all text-[10px] uppercase tracking-widest">
                        Initialize Connection
                    </button>
                </div>
            </div>
        </div>
    );
}
