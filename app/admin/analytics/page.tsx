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
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-5xl font-black text-[var(--admin-text-primary)] mb-4 tracking-tighter uppercase italic leading-none">
                        Intelligence <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Center</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-60">Real-time Neural telemetry active</p>
                    </div>
                </div>
                <div className="flex items-center gap-4 bg-[var(--admin-border)]/10 p-2 rounded-2xl border border-[var(--admin-border)]/50 backdrop-blur-xl">
                    <button className="px-5 py-2.5 bg-[var(--admin-primary)] text-white text-[10px] font-black uppercase tracking-widest rounded-xl shadow-lg shadow-[var(--admin-primary)]/20">Archive Analysis</button>
                    <button className="px-5 py-2.5 bg-transparent text-[var(--admin-text-muted)] hover:text-[var(--admin-text-primary)] text-[10px] font-black uppercase tracking-widest rounded-xl transition-colors">Export Intelligence</button>
                </div>
            </div>

            {/* Key Stats Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: "Gross Revenue", value: `₹${stats.totalRevenue?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || "0.00"}`, icon: "💎", color: "from-emerald-400 to-teal-600", trend: "+12.4%", desc: "Lifetime Value" },
                    { label: "Market Velocity", value: stats.totalOrders || 0, icon: "⚡", color: "from-indigo-400 to-purple-600", trend: "+8.1%", desc: "Order Volume" },
                    { label: "Entity Reach", value: stats.totalCustomers || 0, icon: "🛰️", color: "from-orange-400 to-rose-600", trend: "+15.2%", desc: "Customer Base" },
                    { label: "Catalog Pulse", value: stats.totalProducts || 0, icon: "🔋", color: "from-blue-400 to-cyan-600", trend: "Balanced", desc: "Active Items" },
                ].map((stat, i) => (
                    <div key={i} className="bg-[var(--admin-bg-surface)] rounded-[2.5rem] p-8 border border-[var(--admin-border)] shadow-2xl relative overflow-hidden group hover:scale-[1.02] transition-all duration-500">
                        <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${stat.color} opacity-5 -mr-12 -mt-12 rounded-full group-hover:scale-150 transition-transform duration-1000 blur-2xl`} />
                        <div className="flex justify-between items-start mb-6">
                            <div className="text-3xl filter grayscale group-hover:grayscale-0 transition-all duration-500">{stat.icon}</div>
                            <span className="text-[10px] font-black py-1 px-3 bg-white/5 rounded-full border border-white/10 text-emerald-400">{stat.trend}</span>
                        </div>
                        <div className="space-y-1 relative z-10">
                            <h3 className="text-[var(--admin-text-muted)] font-black text-[9px] uppercase tracking-[0.2em] opacity-60 mb-2 italic">{stat.label}</h3>
                            <div className="flex items-baseline gap-2">
                                <span className="text-3xl font-black text-[var(--admin-text-primary)] tracking-tighter leading-none">{stat.value}</span>
                            </div>
                            <p className="text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest opacity-40 pt-4">{stat.desc}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Visual Chart Placeholder */}
                <div className="bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border border-[var(--admin-border)] shadow-2xl group overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--admin-primary)]/5 via-transparent to-transparent opacity-50" />
                    <div className="flex items-center justify-between mb-12 relative z-10">
                        <h3 className="text-xl font-black text-[var(--admin-text-primary)] tracking-tighter uppercase italic">Strategic <span className="font-400 opacity-50">Forensics</span></h3>
                        <div className="flex gap-2 p-1.5 bg-[var(--admin-border)]/20 rounded-xl backdrop-blur-md border border-[var(--admin-border)]/30">
                            {['7D', '30D', '1Y'].map(t => (
                                <button key={t} className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-lg transition-all ${t === '30D' ? 'bg-[var(--admin-primary)] text-white shadow-lg' : 'text-[var(--admin-text-muted)] hover:text-[var(--admin-text-primary)]'}`}>{t}</button>
                            ))}
                        </div>
                    </div>
                    <div className="h-72 flex flex-col items-center justify-center bg-[var(--admin-border)]/10 rounded-[2.5rem] border border-[var(--admin-border)] relative overflow-hidden group/graph">
                        <div className="absolute inset-0 pattern-bg opacity-10" />
                        <div className="text-center relative z-10 p-8 transform group-hover/graph:-translate-y-2 transition-transform duration-700">
                            <div className="text-6xl mb-6 opacity-20 filter grayscale group-hover/graph:grayscale-0 transition-all duration-700">🎨</div>
                            <h4 className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-50 mb-3 italic">Data Simulation Required</h4>
                            <p className="text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest leading-relaxed opacity-30 max-w-[200px] mx-auto">Connecting neural bridge to market fluctuations...</p>
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[var(--admin-primary)] to-transparent opacity-0 group-hover/graph:opacity-100 transition-opacity duration-1000 shadow-[0_0_20px_var(--admin-primary)]" />
                    </div>
                </div>

                {/* Top Products */}
                <div className="bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border border-[var(--admin-border)] shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 -mr-32 -mt-32 rounded-full blur-3xl pointer-events-none" />
                    <h3 className="text-xl font-black text-[var(--admin-text-primary)] tracking-tighter mb-12 uppercase italic">Elite <span className="font-400 opacity-50">Catalog Flux</span></h3>
                    <div className="space-y-6 relative z-10">
                        {(stats.topProducts || []).map((product: any, idx: number) => (
                            <div key={product.id} className="flex items-center gap-6 group p-4 hover:bg-[var(--admin-border)]/10 rounded-3xl transition-all duration-500 border border-transparent hover:border-[var(--admin-border)]/50">
                                <div className="w-16 h-16 rounded-2xl bg-[var(--admin-border)]/20 flex items-center justify-center font-black text-[var(--admin-text-muted)] text-xl group-hover:bg-[var(--admin-text-primary)] group-hover:text-[var(--admin-bg-surface)] transition-all duration-500 shadow-inner italic">
                                    {idx + 1}
                                </div>
                                <div className="flex-1">
                                    <p className="font-black text-[var(--admin-text-primary)] text-xs uppercase tracking-widest mb-1 italic group-hover:text-[var(--admin-primary)] transition-colors">{product.name}</p>
                                    <div className="flex items-center gap-3">
                                        <p className="text-[10px] font-black text-[var(--admin-primary)] uppercase tracking-tighter">₹{product.price.toLocaleString('en-IN')}</p>
                                        <span className="w-1 h-1 rounded-full bg-[var(--admin-border)] opacity-30" />
                                        <p className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest opacity-60">High Demand</p>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <p className="font-black text-[var(--admin-text-primary)] text-[10px] uppercase tracking-[0.2em] mb-1 italic">Manifested</p>
                                    <p className="text-[8px] text-emerald-500 font-black uppercase tracking-widest px-2 py-0.5 bg-emerald-500/10 rounded-md border border-emerald-500/20">Operational</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Orders Table */}
            <div className="bg-[var(--admin-bg-surface)] rounded-[3rem] border border-[var(--admin-border)] shadow-2xl overflow-hidden relative">
                <div className="absolute inset-0 pattern-bg opacity-5 pointer-events-none" />
                <div className="px-10 py-10 border-b border-[var(--admin-border)] flex flex-col sm:flex-row items-center justify-between gap-6 relative z-10">
                    <div>
                        <h3 className="text-2xl font-black text-[var(--admin-text-primary)] tracking-tighter uppercase italic">Entity <span className="font-400 opacity-50">Transaction Flow</span></h3>
                        <p className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-40 mt-1">Live synchronized ledger of latest market activities</p>
                    </div>
                    <Link href="/admin/orders" className="group flex items-center gap-3 px-6 py-3 bg-[var(--admin-border)]/10 text-[10px] font-black text-[var(--admin-text-primary)] uppercase tracking-widest rounded-2xl border border-[var(--admin-border)] hover:bg-[var(--admin-primary)] hover:text-white transition-all duration-500 italic">
                        View Entire Flow
                        <span className="group-hover:translate-x-1 transition-transform">→</span>
                    </Link>
                </div>
                <div className="overflow-x-auto relative z-10">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-[var(--admin-border)]/10">
                                <th className="px-10 py-6 text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] italic">Vector ID</th>
                                <th className="px-10 py-6 text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] italic">Origin Subject</th>
                                <th className="px-10 py-6 text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] italic">Intelligence Value</th>
                                <th className="px-10 py-6 text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] italic">Lifecycle State</th>
                                <th className="px-10 py-6 text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] italic text-right">Synchronization</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--admin-border)]">
                            {(stats.recentOrders || []).map((order: any) => (
                                <tr key={order.id} className="hover:bg-[var(--admin-border)]/5 transition-all duration-300 group">
                                    <td className="px-10 py-8 font-black text-[var(--admin-text-primary)] text-[11px] tracking-widest italic group-hover:text-[var(--admin-primary)] transition-colors">#{order.orderNumber}</td>
                                    <td className="px-10 py-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-[var(--admin-border)]/20 flex items-center justify-center font-black text-[var(--admin-text-muted)] text-[10px] shadow-inner italic uppercase">
                                                {order.customer?.name?.[0] || 'G'}
                                            </div>
                                            <div>
                                                <p className="font-black text-[var(--admin-text-primary)] text-[11px] uppercase tracking-widest italic leading-none mb-1">{order.customer?.name || 'Guest User'}</p>
                                                <p className="text-[9px] text-[var(--admin-text-muted)] font-black uppercase tracking-tighter opacity-40">{order.customer?.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="flex flex-col">
                                            <span className="font-black text-[var(--admin-text-primary)] text-sm tracking-tighter italic">₹{order.total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                                            <span className="text-[8px] font-black text-indigo-400 uppercase tracking-widest pt-1">Credits Assigned</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <span className={`inline-flex px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border ${order.status === "DELIVERED"
                                                ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.1)]"
                                                : "bg-amber-500/5 text-amber-400 border-amber-500/20"
                                            } italic`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-10 py-8 text-right font-black text-[var(--admin-text-muted)] text-[10px] uppercase tracking-widest opacity-60">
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
