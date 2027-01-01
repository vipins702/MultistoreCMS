"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { showToast } from "@/components/ToastProvider";
import { useTenant } from "@/contexts/TenantContext";

export default function AdminDashboard() {
    const { selectedTenantId, allTenants } = useTenant();
    const [stats, setStats] = useState({
        totalProducts: 0,
        totalOrders: 0,
        totalRevenue: 0,
        totalCustomers: 0,
    });
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [origin, setOrigin] = useState("");

    useEffect(() => {
        setOrigin(window.location.origin);
    }, []);
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [topProducts, setTopProducts] = useState<any[]>([]);
    const [igCount, setIgCount] = useState(0);

    useEffect(() => {
        if (selectedTenantId) {
            loadStats();
        } else {
            setLoading(false);
        }
    }, [selectedTenantId]);

    const loadStats = async () => {
        if (!selectedTenantId) return;

        // Never leave the dashboard on the spinner: give up after 15 seconds.
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);

        try {
            setLoading(true);
            setLoadError(null);
            const [productsRes, ordersRes] = await Promise.all([
                fetch(`/api/products?tenantId=${selectedTenantId}`, { signal: controller.signal }),
                fetch(`/api/orders?tenantId=${selectedTenantId}`, { signal: controller.signal }),
            ]);

            if (productsRes.status === 401 || ordersRes.status === 401) {
                window.location.href = "/login?callbackUrl=/admin";
                return;
            }
            if (!productsRes.ok || !ordersRes.ok) {
                setLoadError("Some dashboard data could not be loaded.");
            }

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
            setRecentOrders(orders.slice(0, 3));
            setTopProducts(products.slice(0, 3));
            setIgCount(products.filter((p: any) => typeof p.sku === "string" && p.sku.startsWith("ig-")).length);

        } catch (err) {
            console.error("Error loading stats:", err);
            setLoadError("The dashboard took too long to load.");
            showToast('error', 'Failed to load dashboard data');
        } finally {
            clearTimeout(timeout);
            setLoading(false);
        }
    };

    const statCards = [
        {
            title: "Total Revenue",
            value: `₹${stats.totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
            icon: <span className="text-xl">💰</span>,
        },
        {
            title: "Total Orders",
            value: stats.totalOrders.toString(),
            icon: <span className="text-xl">🛒</span>,
        },
        {
            title: "Inventory",
            value: stats.totalProducts.toString(),
            icon: <span className="text-xl">📦</span>,
        },
        {
            title: "Customers",
            value: stats.totalCustomers.toString(),
            icon: <span className="text-xl">👥</span>,
        }
    ];

    const selectedTenant = (allTenants || []).find((t: any) => t.id === selectedTenantId);
    const storeUrl = selectedTenant ? `${origin}/store/${selectedTenant.slug}` : "";
    const copyStoreLink = async () => {
        try {
            await navigator.clipboard.writeText(storeUrl);
            showToast('success', 'Store link copied');
        } catch {
            showToast('error', 'Could not copy the link');
        }
    };

    const quickActions = [
        { name: "Import from Instagram", href: "/admin/instagram", icon: "📸" },
        { name: "Add Product", href: "/admin/products/new", icon: "➕" },
        { name: "View Orders", href: "/admin/orders", icon: "📋" },
        { name: "Theme Lab", href: "/admin/ai-studio", icon: "🎨" },
        { name: "Store Settings", href: "/admin/settings", icon: "⚙️" },
    ];

    if (!selectedTenantId) {
        return (
            <div className="flex items-center justify-center h-[60vh]">
                <div className="text-center p-12 bg-white rounded-3xl border border-slate-200 shadow-sm max-w-sm group">
                    <div className="text-6xl mb-6 grayscale opacity-20 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700">🏪</div>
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
            {loadError && (
                <div className="flex items-center justify-between gap-4 p-4 bg-amber-50 border border-amber-200 rounded-xl text-sm text-amber-800">
                    <span>{loadError}</span>
                    <button onClick={loadStats} className="px-4 py-2 bg-white border border-amber-200 rounded-lg font-semibold hover:bg-amber-100">
                        Try again
                    </button>
                </div>
            )}
            {/* Getting started: the steps that take an Instagram seller to a first order */}
            {selectedTenant && !loading && stats.totalOrders === 0 && (
                <div className="relative overflow-hidden rounded-3xl bg-[#14110F] text-white p-6 sm:p-10">
                    <div className="absolute -right-20 -top-20 w-72 h-72 rounded-full bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] opacity-25 blur-3xl" />
                    <div className="relative grid lg:grid-cols-[1fr_1.4fr] gap-8 items-center">
                        <div>
                            <p className="text-[11px] tracking-[0.25em] uppercase text-white/50 mb-3">Get your store ready</p>
                            <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">Four steps to your first order</h2>
                            <p className="text-white/60 text-sm mt-3 max-w-sm">Most sellers finish these in ten minutes. Start with your Instagram posts.</p>
                        </div>
                        <ol className="grid sm:grid-cols-2 gap-3">
                            {[
                                { done: igCount > 0, title: "Import your Instagram posts", text: igCount > 0 ? `${igCount} products imported` : "Posts become products in a tap", href: "/admin/instagram" },
                                { done: false, title: "Turn on UPI payments", text: "Connect your Razorpay account", href: "/admin/settings/payment" },
                                { done: false, title: "Preview your store", text: "See it the way buyers will", href: storeUrl, external: true },
                                { done: false, title: "Add the link to your bio", text: "Copy your store link", onClick: copyStoreLink },
                            ].map((step, i) => {
                                const body = (
                                    <>
                                        <span className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-xs font-semibold ${step.done ? "bg-emerald-400 text-emerald-950" : "bg-white/10 text-white"}`}>
                                            {step.done ? "✓" : i + 1}
                                        </span>
                                        <span className="min-w-0">
                                            <span className="block text-sm font-medium">{step.title}</span>
                                            <span className="block text-xs text-white/50 mt-0.5">{step.text}</span>
                                        </span>
                                    </>
                                );
                                const cls = "flex items-start gap-3 p-4 rounded-2xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/10 transition text-left w-full";
                                return (
                                    <li key={i}>
                                        {step.onClick ? (
                                            <button onClick={step.onClick} className={cls}>{body}</button>
                                        ) : step.external ? (
                                            <a href={step.href} target="_blank" rel="noopener noreferrer" className={cls}>{body}</a>
                                        ) : (
                                            <Link href={step.href || "/admin"} className={cls}>{body}</Link>
                                        )}
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                </div>
            )}

            {/* Standard Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {statCards.map((stat, i) => (
                    <div
                        key={i}
                        className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col gap-6"
                    >
                        <div className="flex items-center justify-between">
                            <div className={`w-12 h-12 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center text-indigo-600 shadow-sm`}>
                                {stat.icon}
                            </div>
                        </div>
                        <div>
                            <p className="text-[10px] font-800 text-slate-400 uppercase tracking-widest mb-1">{stat.title}</p>
                            <h3 className="text-3xl font-800 text-slate-900 tracking-tight tabular-nums">{stat.value}</h3>
                        </div>
                    </div>
                ))}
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
                    <div className="h-80 w-full flex items-center justify-center bg-slate-50 rounded-xl border border-dashed border-slate-200 group cursor-crosshair overflow-hidden relative">
                        <div className="text-center opacity-30">
                            <div className="text-6xl mb-6">📈</div>
                            <p className="text-[11px] text-slate-400 font-800 uppercase tracking-widest">Awaiting data stream...</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-8">
                    {/* Quick Access Navigation */}
                    <div className="p-8 bg-white rounded-2xl border border-slate-200 shadow-sm">
                        <h3 className="text-lg font-800 text-slate-900 tracking-tight mb-6">Quick Actions</h3>
                        <div className="space-y-2">
                            {quickActions.map((action, i) => (
                                <Link
                                    key={i}
                                    href={action.href}
                                    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-transparent hover:border-indigo-100 hover:bg-indigo-50/50 transition-all group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:border-indigo-100 shadow-sm transition-all">
                                            <span className="scale-90">{action.icon}</span>
                                        </div>
                                        <span className="font-700 text-xs uppercase tracking-wider text-slate-700">{action.name}</span>
                                    </div>
                                    <span className="text-slate-300 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all">→</span>
                                </Link>
                            ))}
                        </div>
                    </div>

                    {/* Share store card: the link sellers put in their Instagram bio */}
                    {selectedTenant && (
                        <div className="relative group rounded-2xl overflow-hidden shadow-lg">
                            <div className="absolute inset-0 bg-slate-900" />
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/20 rounded-full blur-2xl -mr-16 -mt-16" />
                            <div className="relative z-10 p-8 text-white">
                                <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center text-xl mb-6 border border-white/20">🔗</div>
                                <h3 className="text-lg font-800 tracking-tight mb-3">Your store link</h3>
                                <p className="text-indigo-100/70 text-xs font-500 leading-relaxed mb-4 tracking-wide break-all">
                                    {storeUrl}
                                </p>
                                <p className="text-indigo-100/50 text-[11px] leading-relaxed mb-6">
                                    Add this link to your Instagram bio so buyers can order directly.
                                </p>
                                <button
                                    onClick={copyStoreLink}
                                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-800 rounded-xl text-[10px] uppercase tracking-widest active:scale-95 transition-all shadow-lg"
                                >
                                    Copy link
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
