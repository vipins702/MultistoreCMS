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
        <div className="space-y-8">
            <div className="mb-2">
                <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">System Configuration</h1>
                <p className="text-slate-500 font-medium tracking-tight">Manage the operational DNA of your e-commerce engine</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {settingCards.map((card, i) => (
                    <Link
                        key={i}
                        href={card.href}
                        className="group bg-white rounded-[3rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/40 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-500 hover:-translate-y-2 flex flex-col h-full"
                    >
                        <div className={`w-16 h-16 ${card.color} rounded-2xl flex items-center justify-center text-3xl mb-8 group-hover:rotate-12 transition-transform`}>
                            {card.icon}
                        </div>

                        <div className="flex-1">
                            <div className="flex items-center justify-between mb-3">
                                <h3 className="text-xl font-900 text-slate-900 tracking-tight">{card.title}</h3>
                                <span className="text-[9px] font-900 uppercase tracking-widest px-2 py-1 bg-slate-100 text-slate-400 rounded-md">
                                    {card.status}
                                </span>
                            </div>
                            <p className="text-slate-500 font-medium text-sm leading-relaxed tracking-tight">
                                {card.description}
                            </p>
                        </div>

                        <div className="mt-8 pt-8 border-t border-slate-50 flex items-center justify-between">
                            <span className="text-xs font-900 text-indigo-500 uppercase tracking-widest group-hover:translate-x-1 transition-transform">Configure Settings</span>
                            <span className="text-slate-300 group-hover:text-indigo-500 transition-colors">→</span>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Quick Actions / Integration Status */}
            <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden mt-12">
                <div className="absolute inset-0 bg-grid-white/5" />
                <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8">
                    <div className="max-w-xl">
                        <h2 className="text-3xl font-black mb-4 tracking-tighter">Need advanced customization?</h2>
                        <p className="text-indigo-100 font-medium tracking-tight">
                            Access our API documentation to learn how to hook into our core setting engine for custom storefront integrations.
                        </p>
                    </div>
                    <button className="px-10 py-5 bg-white text-indigo-600 font-900 rounded-2xl shadow-2xl hover:bg-slate-50 transition-all whitespace-nowrap">
                        Developers Hub API
                    </button>
                </div>
            </div>
        </div>
    );
}
