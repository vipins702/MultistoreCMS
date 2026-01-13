"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";
import Link from "next/link";

export default function TenantsPage() {
    const { allTenants, selectedTenantId, setSelectedTenantId } = useTenant();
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
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-4xl font-800 text-slate-900 mb-2">All Tenants</h1>
                <p className="text-slate-600 font-500">Manage and monitor all tenant stores</p>
            </div>

            {/* Tenant Grid */}
            <div className="grid xl:grid-cols-2 gap-6">
                {allTenants.map((tenant) => {
                    const tenantStats = stats[tenant.id] || {};
                    const isSelected = selectedTenantId === tenant.id;

                    return (
                        <div
                            key={tenant.id}
                            className={`group bg-white rounded-3xl border-2 transition-all hover:shadow-card-hover ${isSelected
                                    ? "border-indigo-500 shadow-card"
                                    : "border-slate-200 hover:border-slate-300"
                                }`}
                        >
                            {/* Header */}
                            <div className="p-6 border-b border-slate-100">
                                <div className="flex items-start gap-4">
                                    <div
                                        className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-sm flex-shrink-0"
                                        style={{ background: tenant.primaryColor || "#6366f1" }}
                                    >
                                        {tenant.logo || "🏪"}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-xl font-800 text-slate-900 mb-1 truncate">
                                                    {tenant.name}
                                                </h3>
                                                <p className="text-sm text-slate-500 font-600 truncate">
                                                    /{tenant.slug}
                                                </p>
                                            </div>
                                            {isSelected && (
                                                <div className="inline-flex items-center gap-1 px-2 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-700">
                                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                    Selected
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Tenant Details */}
                                <div className="mt-4 space-y-2">
                                    {tenant.email && (
                                        <div className="flex items-center gap-2 text-sm">
                                            <span className="text-slate-400">📧</span>
                                            <span className="text-slate-600 font-500">{tenant.email}</span>
                                        </div>
                                    )}
                                    {tenant.phone && (
                                        <div className="flex items-center gap-2 text-sm">
                                            <span className="text-slate-400">📱</span>
                                            <span className="text-slate-600 font-500">{tenant.phone}</span>
                                        </div>
                                    )}
                                    {tenant.country && (
                                        <div className="flex items-center gap-2 text-sm">
                                            <span className="text-slate-400">🌍</span>
                                            <span className="text-slate-600 font-500">{tenant.country}</span>
                                            {tenant.timezone && (
                                                <span className="text-slate-400 text-xs">({tenant.timezone})</span>
                                            )}
                                        </div>
                                    )}
                                    {tenant.businessType && (
                                        <div className="inline-flex items-center gap-1 px-2 py-1 bg-slate-100 rounded-lg">
                                            <span className="text-xs font-700 text-slate-600 uppercase tracking-wider">
                                                {tenant.businessType}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Stats */}
                            <div className="p-6 grid grid-cols-3 gap-4 border-b border-slate-100">
                                <div className="text-center">
                                    <p className="text-2xl font-800 text-slate-900">
                                        {tenantStats.products || 0}
                                    </p>
                                    <p className="text-xs text-slate-500 font-600 uppercase tracking-wider mt-1">
                                        Products
                                    </p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-800 text-slate-900">
                                        {tenantStats.orders || 0}
                                    </p>
                                    <p className="text-xs text-slate-500 font-600 uppercase tracking-wider mt-1">
                                        Orders
                                    </p>
                                </div>
                                <div className="text-center">
                                    <p className="text-2xl font-800 text-slate-900">
                                        {tenantStats.customers || 0}
                                    </p>
                                    <p className="text-xs text-slate-500 font-600 uppercase tracking-wider mt-1">
                                        Customers
                                    </p>
                                </div>
                            </div>

                            {/* Additional Info */}
                            <div className="p-4 bg-slate-50 grid grid-cols-2 gap-3 text-xs">
                                <div>
                                    <p className="text-slate-400 font-600 uppercase tracking-wider mb-1">Plan</p>
                                    <p className="text-slate-700 font-700">{tenant.plan || 'Free'}</p>
                                </div>
                                <div>
                                    <p className="text-slate-400 font-600 uppercase tracking-wider mb-1">Currency</p>
                                    <p className="text-slate-700 font-700">{tenant.currency || 'USD'}</p>
                                </div>
                                <div>
                                    <p className="text-slate-400 font-600 uppercase tracking-wider mb-1">Language</p>
                                    <p className="text-slate-700 font-700">{tenant.language || 'en'}</p>
                                </div>
                                <div>
                                    <p className="text-slate-400 font-600 uppercase tracking-wider mb-1">Status</p>
                                    <div className="inline-flex items-center gap-1">
                                        <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                                        <span className="text-emerald-600 font-700">Active</span>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="p-6 flex gap-3">
                                <button
                                    onClick={() => setSelectedTenantId(tenant.id)}
                                    className={`flex-1 px-4 py-2.5 rounded-xl font-700 text-sm transition-all ${isSelected
                                            ? "bg-indigo-600 text-white shadow-primary"
                                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        }`}
                                >
                                    {isSelected ? "✓ Selected" : "Select Store"}
                                </button>
                                <Link
                                    href={`/store/${tenant.slug}`}
                                    target="_blank"
                                    className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-700 font-700 text-sm transition-all flex items-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                                    </svg>
                                    Visit
                                </Link>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Create New Tenant */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl p-12 text-center text-white">
                <div className="w-20 h-20 mx-auto mb-6 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center text-4xl">
                    ➕
                </div>
                <h2 className="text-3xl font-800 mb-4">Create New Tenant Store</h2>
                <p className="text-indigo-100 font-500 mb-8 max-w-2xl mx-auto">
                    Add a new tenant store to your platform. Each tenant gets isolated data,
                    custom branding, and their own storefront.
                </p>
                <button
                    className="px-8 py-4 bg-white text-indigo-600 font-800 rounded-2xl hover:shadow-2xl transition-all"
                >
                    Create Tenant
                </button>
            </div>
        </div>
    );
}
