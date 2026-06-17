"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { showToast } from "@/components/ToastProvider";
import { useTenant } from "@/contexts/TenantContext";
import { DollarSign, ShoppingCart, Package, Users, Plus, ClipboardList, Palette, Settings } from "lucide-react";

function RevenueChart({ data }: { data: { label: string; revenue: number }[] }) {
    const maxRevenue = Math.max(...data.map(d => d.revenue), 1);
    const W = 560, H = 200, PAD = { top: 16, right: 16, bottom: 32, left: 56 };
    const chartW = W - PAD.left - PAD.right;
    const chartH = H - PAD.top - PAD.bottom;
    const step = chartW / Math.max(data.length - 1, 1);

    const pts = data.map((d, i) => ({
        x: PAD.left + i * step,
        y: PAD.top + chartH - (d.revenue / maxRevenue) * chartH,
        ...d,
    }));

    const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L${pts[pts.length - 1].x.toFixed(1)},${(PAD.top + chartH).toFixed(1)} L${PAD.left.toFixed(1)},${(PAD.top + chartH).toFixed(1)} Z`;

    const hasData = data.some(d => d.revenue > 0);

    if (!hasData) {
        return (
            <div className="h-48 flex flex-col items-center justify-center gap-3 text-slate-300">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
                <p className="text-[11px] font-700 uppercase tracking-widest text-slate-400">No orders in the last 7 days</p>
            </div>
        );
    }

    const ticks = [0, 0.25, 0.5, 0.75, 1].map(f => ({
        value: Math.round(maxRevenue * f),
        y: PAD.top + chartH - f * chartH,
    }));

    return (
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-48" preserveAspectRatio="none">
            <defs>
                <linearGradient id="rev-grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                </linearGradient>
            </defs>
            {/* Grid lines */}
            {ticks.map((t, i) => (
                <g key={i}>
                    <line x1={PAD.left} y1={t.y} x2={W - PAD.right} y2={t.y} stroke="#f1f5f9" strokeWidth="1" />
                    <text x={PAD.left - 6} y={t.y + 4} textAnchor="end" fontSize="9" fill="#94a3b8" fontFamily="Inter, sans-serif">
                        {t.value >= 1000 ? `₹${(t.value / 1000).toFixed(0)}k` : `₹${t.value}`}
                    </text>
                </g>
            ))}
            {/* Area fill */}
            <path d={areaPath} fill="url(#rev-grad)" />
            {/* Line */}
            <path d={linePath} fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            {/* Points + day labels */}
            {pts.map((p, i) => (
                <g key={i}>
                    <circle cx={p.x} cy={p.y} r="3.5" fill="#6366f1" stroke="white" strokeWidth="1.5" />
                    <text x={p.x} y={H - 4} textAnchor="middle" fontSize="9" fill="#94a3b8" fontFamily="Inter, sans-serif">
                        {p.label}
                    </text>
                </g>
            ))}
        </svg>
    );
}

export default function AdminDashboard() {
    const { selectedTenantId, allTenants } = useTenant();
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0,
        totalCustomers: 0,
    });
    const [loading, setLoading] = useState(true);
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [topProducts, setTopProducts] = useState<any[]>([]);
    const [allOrders, setAllOrders] = useState<any[]>([]);

    useEffect(() => {
        if (selectedTenantId) {
            loadStats();
        } else {
            setLoading(false);
        }
    }, [selectedTenantId]);

    const loadStats = async () => {
        if (!selectedTenantId) return;

        try {
            setLoading(true);
            const [productsRes, ordersRes] = await Promise.all([
                fetch(`/api/products?tenantId=${selectedTenantId}`),
                fetch(`/api/orders?tenantId=${selectedTenantId}`),
            ]);

            const productsData = productsRes.ok ? await productsRes.json() : { products: [] };
            const ordersData = ordersRes.ok ? await ordersRes.json() : { orders: [] };

            const products = productsData.products || [];
            const orders = ordersData.orders || [];
            const revenue = orders.reduce((sum: number, order: any) => sum + (order.total || 0), 0);

            setStats({
                totalProducts: products.length,
                totalOrders: orders.length,
                totalRevenue: revenue,
                totalCustomers: 0,
            });
            setAllOrders(orders);
            setRecentOrders(orders.slice(0, 3));
            setTopProducts(products.slice(0, 3));

        } catch (err) {
            console.error("Error loading stats:", err);
            showToast('error', 'Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    // Build 7-day revenue chart data from real orders
    const chartData = useMemo(() => {
        const days: { label: string; revenue: number; date: string }[] = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const dateStr = d.toISOString().split('T')[0];
            const label = d.toLocaleDateString('en-IN', { weekday: 'short' });
            const revenue = allOrders
                .filter((o: any) => o.createdAt?.startsWith(dateStr))
                .reduce((sum: number, o: any) => sum + (o.total || 0), 0);
            days.push({ label, revenue, date: dateStr });
        }
        return days;
    }, [allOrders]);

    const statCards = [
        {
            title: "Total Revenue",
            value: `₹${stats.totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
            Icon: DollarSign,
            color: "text-emerald-600",
            bg: "bg-emerald-50",
        },
        {
            title: "Total Orders",
            value: stats.totalOrders.toString(),
            Icon: ShoppingCart,
            color: "text-blue-600",
            bg: "bg-blue-50",
        },
        {
            title: "Inventory",
            value: stats.totalProducts.toString(),
            Icon: Package,
            color: "text-violet-600",
            bg: "bg-violet-50",
        },
        {
            title: "Customers",
            value: stats.totalCustomers.toString(),
            Icon: Users,
            color: "text-amber-600",
            bg: "bg-amber-50",
        }
    ];

    const quickActions = [
        { name: "Add Product", href: "/admin/products/new", Icon: Plus },
        { name: "View Orders", href: "/admin/orders", Icon: ClipboardList },
        { name: "Theme Lab", href: "/admin/ai-studio", Icon: Palette },
        { name: "Store Settings", href: "/admin/settings", Icon: Settings },
    ];

    if (!selectedTenantId) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="text-center p-12 bg-white rounded-3xl border border-slate-200 shadow-sm max-w-sm group">
                    <div className="mb-6 flex justify-center opacity-20 group-hover:opacity-100 transition-all duration-700"><Package className="w-16 h-16 text-slate-400" /></div>
                    <h2 className="text-2xl font-800 text-slate-900 tracking-tight mb-3">
                        Select a Store
                    </h2>
                    <p className="text-slate-500 font-500 text-sm leading-relaxed">
                        Please select a store from the tenant selector above to view your real-time performance metrics.
                    </p>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-xs font-700 text-slate-400 uppercase tracking-widest">Loading Dashboard data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-10 animate-in fade-in duration-700">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, i) => {
                    const IconComp = stat.Icon;
                    return (
                        <div
                            key={i}
                            className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col gap-6"
                        >
                            <div className="flex items-center justify-between">
                                <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center shadow-sm`}>
                                    <IconComp className={`w-5 h-5 ${stat.color}`} />
                                </div>
                            </div>
                            <div>
                                <p className="text-[10px] font-800 text-slate-400 uppercase tracking-widest mb-1">{stat.title}</p>
                                <h3 className="text-3xl font-800 text-slate-900 tracking-tight tabular-nums">{stat.value}</h3>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Performance Chart Placeholder */}
                <div className="lg:col-span-2 p-10 bg-white rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 mb-10">
                        <div>
                            <h3 className="text-xl font-800 text-slate-900 tracking-tight">Revenue Overview</h3>
                            <p className="text-[10px] text-slate-400 font-700 uppercase tracking-wider mt-1">Daily transaction performance</p>
                        </div>
                        <div className="flex gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                            {['24h', '7d', '30d'].map(p => (
                                <button key={p} className="px-5 py-2 rounded-lg text-xs font-700 uppercase tracking-widest text-slate-500 hover:text-slate-900 hover:bg-white transition-all">
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>
                    <RevenueChart data={chartData} />
                </div>

                <div className="space-y-8">
                    {/* Quick Access Navigation */}
                    <div className="p-8 bg-white rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="text-lg font-800 text-slate-900 tracking-tight mb-6">Quick Actions</h3>
                        <div className="space-y-2">
                            {quickActions.map((action, i) => {
                                const ActionIcon = action.Icon;
                                return (
                                    <Link
                                        key={i}
                                        href={action.href}
                                        className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-transparent hover:border-indigo-100 hover:bg-indigo-50/50 transition-all group"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:border-indigo-100 shadow-sm transition-all">
                                                <ActionIcon className="w-4 h-4" />
                                            </div>
                                            <span className="font-700 text-xs uppercase tracking-wider text-slate-700">{action.name}</span>
                                        </div>
                                        <span className="text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all">→</span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    {/* Quick summary card */}
                    <div className="relative rounded-2xl overflow-hidden shadow-lg bg-slate-900 p-8 text-white">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl -mr-16 -mt-16" />
                        <div className="relative z-10">
                            <p className="text-[10px] font-800 text-slate-400 uppercase tracking-widest mb-4">This Week</p>
                            <div className="space-y-3">
                                {[
                                    { label: "Revenue", value: `₹${chartData.slice(-7).reduce((s, d) => s + d.revenue, 0).toLocaleString('en-IN')}` },
                                    { label: "Orders", value: allOrders.filter((o: any) => {
                                        const d = new Date(o.createdAt);
                                        const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
                                        return d >= weekAgo;
                                    }).length.toString() },
                                ].map((row) => (
                                    <div key={row.label} className="flex items-center justify-between border-b border-white/5 pb-3">
                                        <span className="text-xs text-slate-400 font-600">{row.label}</span>
                                        <span className="text-sm font-800 text-white tabular-nums">{row.value}</span>
                                    </div>
                                ))}
                            </div>
                            <Link href="/admin/orders" className="mt-6 w-full flex items-center justify-center py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-800 rounded-xl text-[10px] uppercase tracking-widest active:scale-95 transition-all shadow-lg">
                                View All Orders
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
