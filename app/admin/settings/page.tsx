"use client";

import Link from "next/link";
import { useTenant } from "@/contexts/TenantContext";

export default function AdminSettingsPage() {
    const { selectedTenantId } = useTenant();

    if (!selectedTenantId) {
        return (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm">
                <div className="text-7xl mb-6 opacity-20">⚙️</div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">No Workspace Selected</h3>
                <p className="text-slate-500 font-medium mt-4">Please select a workspace to manage its settings</p>
            </div>
        );
    }

    const settingCards = [
        {
            title: "General Information",
            description: "Store name, contact info, and business branding settings.",
            icon: "🏪",
            href: "/admin/settings/general",
            status: "Complete"
        },
        {
            title: "Storefront Theme",
            description: "Visual identity, colors, typography and layout builder.",
            icon: "🎨",
            href: "/admin/themes",
            status: "Managed"
        },
        {
            title: "Payment Methods",
            description: "Configure Stripe, PayPal, Razorpay and COD options.",
            icon: "💳",
            href: "/admin/settings/payment",
            status: "Required"
        },
        {
            title: "Shipping & Delivery",
            description: "Shipping zones, carrier rates, and weight-based rules.",
            icon: "🚚",
            href: "/admin/settings/shipping",
            status: "Setup"
        },
        {
            title: "Taxes & Regional",
            description: "Country-specific tax rates and currency formatting.",
            icon: "💰",
            href: "/admin/settings/tax",
            status: "Active"
        },
        {
            title: "Staff & Permissions",
            description: "Manage who can access and edit this tenant store.",
            icon: "👥",
            href: "/admin/settings/staff",
            status: "2 Active"
        },
        {
            title: "Billing & Plans",
            description: "Manage your subscription, invoices, and AI usage limits.",
            icon: "💎",
            href: "/admin/settings/billing",
            status: "Active"
        }
    ];

    return (
        <div className="max-w-7xl mx-auto space-y-10 pb-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-10">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">
                        Workspace Settings
                    </h1>
                    <p className="text-slate-500 font-medium">Manage preferences and configurations for this environment.</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
                {settingCards.map((card, i) => (
                    <Link
                        key={i}
                        href={card.href}
                        className="group bg-white rounded-2xl p-6 border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all duration-300 flex flex-col h-full overflow-hidden"
                    >
                        <div className="w-12 h-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-xl mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm">
                            {card.icon}
                        </div>

                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-sm font-bold text-slate-900 tracking-tight group-hover:text-indigo-600 transition-colors">{card.title}</h3>
                                <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 bg-slate-100 text-slate-500 rounded-md border border-slate-200 group-hover:text-indigo-600 group-hover:bg-indigo-50 group-hover:border-indigo-200 transition-all">
                                    {card.status}
                                </span>
                            </div>
                            <p className="text-slate-500 font-medium text-sm leading-relaxed">
                                {card.description}
                            </p>
                        </div>

                        <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-400 group-hover:text-indigo-600 transition-colors">Manage Settings</span>
                            <span className="text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all">→</span>
                        </div>
                    </Link>
                ))}
            </div>

            {/* API Integration Card */}
            <div className="relative bg-white rounded-3xl p-10 border border-slate-200 shadow-sm overflow-hidden group">
                <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
                    <div className="max-w-2xl text-center lg:text-left">
                        <h2 className="text-2xl font-black text-slate-900 mb-4 tracking-tight">
                            API & Integration
                        </h2>
                        <p className="text-slate-500 font-medium leading-relaxed max-w-xl">
                            Integrate external applications and custom storefront protocols via our developer documentation portal. Secure API access for headless commerce implementations.
                        </p>
                    </div>
                    <button className="px-8 py-3 bg-slate-900 text-white font-bold rounded-xl shadow-lg shadow-slate-900/20 hover:bg-slate-800 transition-all text-sm">
                        Developer Portal
                    </button>
                </div>
            </div>
        </div>
    );
}
