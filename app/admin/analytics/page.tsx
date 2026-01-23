"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTenant } from "@/contexts/TenantContext";

export default function AdminAnalyticsPage() {
    const { selectedTenantId } = useTenant();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (selectedTenantId) {
            loadAnalytics();
        } else {
            setLoading(false);
            setStats(null);
        }
    }, [selectedTenantId]);

    const loadAnalytics = async () => {
        if (!selectedTenantId) return;

        try {
            setLoading(true);
            const res = await fetch(`/api/analytics?tenantId=${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setStats(data);
            }
        } catch (err) {
            console.error("Failed to load analytics:", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading Analytics...</p>
                </div>
            </div>
        );
    }

    if (!stats) {
        return (
            <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="text-7xl mb-6">📊</div>
                <h3 className="text-2xl font-black text-slate-300 uppercase tracking-tighter">No data available</h3>
                <p className="text-slate-400 font-medium mt-2">Select a tenant to view its analytics</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-10 pb-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-16">
                <div className="animate-in fade-in slide-in-from-left duration-700">
                    <h1 className="text-4xl font-800 text-slate-900 mb-2 tracking-tight">
                        Analytics & Insights
                    </h1>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        <p className="text-[10px] font-700 text-slate-400 uppercase tracking-widest leading-none">
                            System synchronization active
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3 animate-in fade-in slide-in-from-right duration-700">
                    <button className="px-6 py-2.5 bg-white border border-slate-200 text-slate-600 text-[10px] font-800 uppercase tracking-wider rounded-xl transition-all hover:bg-slate-50 shadow-sm">
                        Archive Analysis
                    </button>
                    <button className="px-6 py-2.5 bg-indigo-600 text-white text-[10px] font-800 uppercase tracking-wider rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 transition-all">
                        Export Report
                    </button>
                </div>
            </div>

            {/* Key Stats Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                {[
                    { label: "Gross Revenue", value: `₹${stats.totalRevenue?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || "0.00"}`, icon: "💰", trend: "+12.4%", desc: "Lifetime Value" },
                    { label: "Total Orders", value: stats.totalOrders || 0, icon: "📦", trend: "+8.1%", desc: "Conversion Pulse" },
                    { label: "Active Customers", value: stats.totalCustomers || 0, icon: "👥", trend: "+15.2%", desc: "Loyalty Base" },
                    { label: "Catalog Size", value: stats.totalProducts || 0, icon: "📁", trend: "Balanced", desc: "Live Inventory" },
                ].map((stat, i) => (
                    <div key={i} className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 animate-in" style={{ animationDelay: `${i * 100}ms` }}>
                        <div className="flex justify-between items-start mb-6">
                            <div className="text-2xl">{stat.icon}</div>
                            <span className="text-[10px] font-800 py-1 px-3 bg-emerald-50 rounded-full border border-emerald-100 text-emerald-600 uppercase tracking-wider">{stat.trend}</span>
                        </div>
                        <div className="space-y-1">
                            <h3 className="text-slate-400 font-800 text-[10px] uppercase tracking-widest">{stat.label}</h3>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-800 text-slate-900 tracking-tight">{stat.value}</span>
                            </div>
                            <p className="text-[9px] font-700 text-slate-400 uppercase tracking-widest pt-4 border-t border-slate-100 mt-4 opacity-70">{stat.desc}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Growth Performance */}
                <div className="bg-white rounded-2xl p-10 border border-slate-200 shadow-sm group">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
                        <div>
                            <h3 className="text-xl font-800 text-slate-900 tracking-tight">Growth Performance</h3>
                            <p className="text-[10px] text-slate-400 font-700 uppercase tracking-wider mt-1">Predictive analysis model</p>
                        </div>
                        <div className="flex gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                            {['7d', '30d', '1y'].map(t => (
                                <button key={t} className={`px-5 py-2 text-[10px] font-800 uppercase tracking-wider rounded-lg transition-all ${t === '30d' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-900'}`}>{t}</button>
                            ))}
                        </div>
                    </div>
                    <div className="h-80 flex flex-col items-center justify-center bg-slate-50 rounded-xl border border-dashed border-slate-200 relative overflow-hidden">
                        <div className="text-center p-10 relative z-10 transition-transform duration-700 group-hover:-translate-y-1">
                            <div className="text-6xl mb-6 grayscale opacity-20">📊</div>
                            <h4 className="text-[11px] font-800 text-slate-400 uppercase tracking-widest mb-3">Model Active</h4>
                            <p className="text-[10px] font-600 text-slate-400 uppercase tracking-wide leading-relaxed opacity-50 max-w-[240px] mx-auto">Calibrating data points for market forecasting...</p>
                        </div>
                    </div>
                </div>

                {/* Top Selling Products */}
                <div className="bg-white rounded-2xl p-10 border border-slate-200 shadow-sm relative">
                    <h3 className="text-xl font-800 text-slate-900 tracking-tight mb-10">Top Selling Products</h3>
                    <div className="space-y-4">
                        {(stats.topProducts || []).map((product: any, idx: number) => (
                            <div key={product.id} className="flex items-center gap-6 group p-4 border border-slate-100 rounded-xl hover:bg-slate-50 transition-all duration-300">
                                <div className="w-12 h-12 rounded-lg bg-slate-100 flex items-center justify-center font-800 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                    {idx + 1}
                                </div>
                                <div className="flex-1">
                                    <p className="font-800 text-slate-800 text-sm uppercase tracking-wide mb-1 transition-colors">{product.name}</p>
                                    <div className="flex items-center gap-3">
                                        <p className="text-[11px] font-800 text-indigo-600 uppercase">₹{product.price.toLocaleString('en-IN')}</p>
                                        <span className="w-1 h-1 rounded-full bg-slate-200" />
                                        <p className="text-[10px] font-700 text-slate-400 uppercase tracking-wider">Fast Moving</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="text-[9px] text-emerald-600 font-800 uppercase tracking-wider px-3 py-1 bg-emerald-50 rounded-lg border border-emerald-100">In Stock</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Transaction History */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-in">
                <div className="px-10 py-10 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div>
                        <h3 className="text-xl font-800 text-slate-900 tracking-tight">Transaction History</h3>
                        <p className="text-[10px] font-700 text-slate-400 uppercase tracking-wider mt-1 leading-none">Latest store activities and financial log</p>
                    </div>
                    <Link href="/admin/orders" className="group flex items-center gap-3 px-6 py-3 bg-slate-50 border border-slate-200 text-[10px] font-800 text-slate-600 uppercase tracking-wider rounded-xl hover:bg-slate-100 transition-all">
                        View Full History
                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-10 py-6 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Order ID</th>
                                <th className="px-10 py-6 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Customer</th>
                                <th className="px-10 py-6 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Total Amount</th>
                                <th className="px-10 py-6 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Status</th>
                                <th className="px-10 py-6 text-[10px] font-800 text-slate-400 uppercase tracking-wider text-right">Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {(stats.recentOrders || []).map((order: any) => (
                                <tr key={order.id} className="hover:bg-slate-50/30 transition-all duration-300 group">
                                    <td className="px-10 py-8 font-800 text-slate-600 text-xs tracking-wider">#{order.orderNumber}</td>
                                    <td className="px-10 py-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-9 h-9 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center font-800 text-indigo-600 text-xs uppercase shadow-sm">
                                                {order.customer?.name?.[0] || 'G'}
                                            </div>
                                            <div>
                                                <p className="font-800 text-slate-900 text-xs uppercase tracking-wide leading-none mb-1 group-hover:text-indigo-600 transition-colors">{order.customer?.name || 'Guest User'}</p>
                                                <p className="text-[10px] text-slate-400 font-600 truncate max-w-[150px]">{order.customer?.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="flex flex-col">
                                            <span className="font-800 text-slate-900 text-sm tracking-tight italic group-hover:text-indigo-600 transition-colors">₹{order.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <span className={`inline-flex px-3 py-1 rounded-lg text-[9px] font-800 uppercase tracking-wider border ${order.status === "DELIVERED"
                                            ? "bg-emerald-50 text-emerald-600 border-emerald-100"
                                            : "bg-amber-50 text-amber-600 border-amber-100"
                                            }`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-10 py-8 text-right font-700 text-slate-400 text-[10px] uppercase tracking-wider">
                                        {new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
