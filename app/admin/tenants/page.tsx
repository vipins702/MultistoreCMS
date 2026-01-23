"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";
import Link from "next/link";

export default function TenantsPage() {
    console.log("TenantsPage rendering...");
    const { allTenants, selectedTenantId, setSelectedTenantId } = useTenant();
    console.log("TenantsPage data:", { allTenantsCount: allTenants?.length, selectedTenantId });
    const [stats, setStats] = useState<any>({});

    useEffect(() => {
        // Fetch stats for each tenant
        const fetchStats = async () => {
            const statsData: any = {};
            for (const tenant of allTenants) {
                try {
                    const res = await fetch(`/api/tenants/${tenant.id}/stats`);
                    if (res.ok) {
                        statsData[tenant.id] = await res.json();
                    }
                } catch (error) {
                    console.error(`Failed to fetch stats for ${tenant.id}`);
                }
            }
            setStats(statsData);
        };

        if (allTenants.length > 0) {
            fetchStats();
        }
    }, [allTenants]);

    return (
        <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700 pb-16">
            {/* Header */}
            <div className="animate-in fade-in slide-in-from-left duration-700">
                <h1 className="text-4xl font-800 text-slate-900 mb-2 tracking-tight">All Tenants</h1>
                <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-indigo-600" />
                    <p className="text-[10px] font-700 text-slate-400 uppercase tracking-widest leading-none">Manage and monitor all tenant stores on the platform</p>
                </div>
            </div>

            {/* Tenant Grid */}
            <div className="grid lg:grid-cols-2 gap-8">
                {allTenants.map((tenant) => {
                    const tenantStats = stats[tenant.id] || {};
                    const isSelected = selectedTenantId === tenant.id;

                    return (
                        <div
                            key={tenant.id}
                            className={`group bg-white rounded-2xl border transition-all duration-300 ${isSelected
                                ? "border-indigo-500 shadow-md ring-1 ring-indigo-500/10"
                                : "border-slate-200 hover:border-indigo-200 shadow-sm"
                                }`}
                        >
                            {/* Header */}
                            <div className="p-8 border-b border-slate-50">
                                <div className="flex items-start gap-6">
                                    <div
                                        className="w-16 h-16 rounded-xl flex items-center justify-center text-3xl shadow-sm border border-black/5"
                                        style={{ background: tenant.primaryColor || "#6366f1" }}
                                    >
                                        <span className="filter drop-shadow-sm">{tenant.logo || "🏪"}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-xl font-800 text-slate-700 mb-1 truncate uppercase tracking-tight">
                                                    {tenant.name}
                                                </h3>
                                                <p className="text-[10px] text-slate-400 font-800 uppercase tracking-widest truncate">
                                                    Domain: {tenant.slug}.store
                                                </p>
                                            </div>
                                            {isSelected && (
                                                <div className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-800 uppercase tracking-widest border border-indigo-100 flex items-center gap-1.5 flex-shrink-0">
                                                    <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-pulse" />
                                                    Active
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Tenant Details */}
                                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
                                    {tenant.email && (
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs opacity-40">📧</span>
                                            <span className="text-[10px] text-slate-400 font-700 uppercase tracking-wider">{tenant.email}</span>
                                        </div>
                                    )}
                                    {tenant.country && (
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs opacity-40">🌍</span>
                                            <span className="text-[10px] text-slate-400 font-700 uppercase tracking-wider">{tenant.country}</span>
                                        </div>
                                    )}
                                    <div className="px-2 py-0.5 bg-slate-100 rounded text-[9px] font-800 text-slate-500 uppercase tracking-widest border border-slate-200">
                                        {tenant.businessType || "Retail"}
                                    </div>
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="px-8 py-6 grid grid-cols-3 gap-8 bg-slate-50/50">
                                <div className="text-center">
                                    <p className="text-2xl font-800 text-slate-900 tracking-tight leading-none mb-2">
                                        {tenantStats.products || 0}
                                    </p>
                                    <p className="text-[9px] text-slate-400 font-800 uppercase tracking-widest">
                                        Products
                                    </p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-800 text-slate-900 tracking-tight leading-none mb-2">
                                        {tenantStats.orders || 0}
                                    </p>
                                    <p className="text-[9px] text-slate-400 font-800 uppercase tracking-widest">
                                        Orders
                                    </p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-800 text-slate-900 tracking-tight leading-none mb-2">
                                        {tenantStats.customers || 0}
                                    </p>
                                    <p className="text-[9px] text-slate-400 font-800 uppercase tracking-widest">
                                        Users
                                    </p>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="p-8 flex gap-3 bg-white rounded-b-2xl">
                                <button
                                    onClick={() => setSelectedTenantId(tenant.id)}
                                    className={`flex-1 px-6 py-3.5 rounded-xl font-800 text-[10px] uppercase tracking-widest transition-all ${isSelected
                                        ? "bg-indigo-600 text-white shadow-lg shadow-indigo-100"
                                        : "bg-white border border-slate-200 text-slate-400 hover:border-indigo-300 hover:text-indigo-600 shadow-sm"
                                        }`}
                                >
                                    {isSelected ? "Current Store" : "Select Store"}
                                </button>
                                <Link
                                    href={`/store/${tenant.slug}`}
                                    target="_blank"
                                    className="px-6 py-3.5 bg-slate-50 border border-slate-200 hover:bg-white hover:border-indigo-200 rounded-xl text-slate-400 hover:text-indigo-600 font-800 text-[10px] uppercase tracking-widest transition-all flex items-center gap-2 group/visit"
                                >
                                    Visit
                                    <svg className="w-3.5 h-3.5 group-hover/visit:translate-x-0.5 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                    </svg>
                                </Link>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Create New Tenant */}
            <div className="relative overflow-hidden bg-slate-900 rounded-3xl p-16 text-center text-white border border-slate-800 shadow-2xl group">
                <div className="absolute inset-0 pattern-bg opacity-10 pointer-events-none" />
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />

                <div className="relative z-10 max-w-2xl mx-auto">
                    <div className="w-20 h-20 mx-auto mb-8 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center text-4xl shadow-inner group-hover:scale-110 transition-transform duration-500">
                        ✨
                    </div>
                    <h2 className="text-3xl font-800 mb-4 uppercase tracking-tight">Create New Tenant Store</h2>
                    <p className="text-slate-400 font-500 mb-10 text-xs uppercase tracking-widest leading-relaxed">
                        Deploy a new isolated store environment with custom branding,
                        automated infrastructure, and independent scaling capabilities.
                    </p>
                    <button
                        className="px-12 py-5 bg-indigo-600 text-white font-800 rounded-xl hover:bg-indigo-500 shadow-lg shadow-indigo-900/40 transition-all text-[11px] uppercase tracking-[0.2em] active:scale-95"
                    >
                        Initialize Tenant
                    </button>
                </div>
            </div>
        </div>
    );
}
