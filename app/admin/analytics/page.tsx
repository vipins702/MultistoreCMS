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
        <div className="space-y-8 pb-12">
            <div className="mb-2">
                <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Analytics Dashboard</h1>
                <p className="text-slate-500 font-medium tracking-tight">Real-time performance metrics for your enterprise</p>
            </div>

            {/* Key Stats Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: "Total Revenue", value: `₹${stats.totalRevenue?.toFixed(2) || "0.00"}`, icon: "💰", color: "from-emerald-400 to-teal-500", trend: "+12%" },
                    { label: "Total Orders", value: stats.totalOrders || 0, icon: "🛍️", color: "from-indigo-400 to-purple-500", trend: "+8%" },
                    { label: "Total Customers", value: stats.totalCustomers || 0, icon: "👥", color: "from-orange-400 to-rose-500", trend: "+15%" },
                    { label: "Total Products", value: stats.totalProducts || 0, icon: "📦", color: "from-blue-400 to-cyan-500", trend: "Stable" },
                ].map((stat, i) => (
                    <div key={i} className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/40 relative overflow-hidden group">
                        <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${stat.color} opacity-5 -mr-8 -mt-8 rounded-full group-hover:scale-150 transition-transform duration-700`} />
                        <div className="text-4xl mb-4">{stat.icon}</div>
                        <div className="space-y-1">
                            <h3 className="text-slate-500 font-800 text-[10px] uppercase tracking-wider">{stat.label}</h3>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-black text-slate-900 tracking-tighter">{stat.value}</span>
                                <span className="text-[10px] font-black text-emerald-500">{stat.trend}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Visual Chart Placeholder */}
                <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/40">
                    <div className="flex items-center justify-between mb-10">
                        <h3 className="text-xl font-900 text-slate-900 tracking-tighter">Sales Performance</h3>
                        <div className="flex gap-2">
                            {['7D', '1M', '1Y'].map(t => (
                                <button key={t} className={`px-3 py-1 text-[10px] font-900 rounded-lg ${t === '1M' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-400'}`}>{t}</button>
                            ))}
                        </div>
                    </div>
                    <div className="h-64 flex items-center justify-center bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 relative group overflow-hidden">
                        <div className="text-center relative z-10 transition-transform group-hover:scale-110 duration-500">
                            <div className="text-5xl mb-4">📈</div>
                            <p className="text-sm font-800 text-slate-400 uppercase tracking-widest">Growth metrics appearing soon</p>
                        </div>
                        <div className="absolute inset-0 bg-gradient-to-t from-white/50 to-transparent translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                    </div>
                </div>

                {/* Top Products */}
                <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/40">
                    <h3 className="text-xl font-900 text-slate-900 tracking-tighter mb-10">Popular Catalog Items</h3>
                    <div className="space-y-6">
                        {(stats.topProducts || []).map((product: any, idx: number) => (
                            <div key={product.id} className="flex items-center gap-6 group">
                                <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-slate-400 text-xl group-hover:bg-slate-900 group-hover:text-white transition-all duration-300">
                                    {idx + 1}
                                </div>
                                <div className="flex-1">
                                    <p className="font-800 text-slate-800 tracking-tight">{product.name}</p>
                                    <p className="text-xs font-700 text-indigo-500 uppercase tracking-tighter tracking-tighter">₹{product.price.toFixed(2)}</p>
                                </div>
                                <div className="text-right">
                                    <p className="font-900 text-slate-900 text-sm">Active</p>
                                    <p className="text-[10px] text-emerald-500 font-900 uppercase">In Stock</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Orders Table */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
                <div className="px-10 py-8 border-b border-slate-50 flex items-center justify-between">
                    <h3 className="text-xl font-900 text-slate-900 tracking-tighter">Recent Order Flow</h3>
                    <Link href="/admin/orders" className="text-xs font-900 text-indigo-500 uppercase hover:underline">View All Flow →</Link>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50">
                                <th className="px-10 py-5 text-xs font-800 text-slate-400 uppercase tracking-wider">Order ID</th>
                                <th className="px-10 py-5 text-xs font-800 text-slate-400 uppercase tracking-wider">Customer Origin</th>
                                <th className="px-10 py-5 text-xs font-800 text-slate-400 uppercase tracking-wider">Payload</th>
                                <th className="px-10 py-5 text-xs font-800 text-slate-400 uppercase tracking-wider">Lifecycle</th>
                                <th className="px-10 py-5 text-xs font-800 text-slate-400 uppercase tracking-wider text-right">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {(stats.recentOrders || []).map((order: any) => (
                                <tr key={order.id} className="hover:bg-slate-50/30 transition-colors group">
                                    <td className="px-10 py-6 font-900 text-slate-900 text-xs">{order.orderNumber}</td>
                                    <td className="px-10 py-6">
                                        <p className="font-800 text-slate-700 text-xs">{order.customer?.name || 'Guest'}</p>
                                        <p className="text-[10px] text-slate-400 font-bold">{order.customer?.email}</p>
                                    </td>
                                    <td className="px-10 py-6 font-900 text-indigo-600 text-xs">₹{order.total.toFixed(2)}</td>
                                    <td className="px-10 py-6">
                                        <span className={`inline-flex px-3 py-1 rounded-lg text-[9px] font-900 uppercase tracking-widest ${order.status === "DELIVERED" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"
                                            }`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-10 py-6 text-right font-800 text-slate-400 text-[10px]">
                                        {new Date(order.createdAt).toLocaleDateString()}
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
