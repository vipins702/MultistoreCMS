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
    const [recentOrders, setRecentOrders] = useState<any[]>([]);
    const [topProducts, setTopProducts] = useState<any[]>([]);

    useEffect(() => {
        if (selectedTenantId) {
            loadStats();
        } else {
            setLoading(false);
        }
    }, [selectedTenantId]);

    if (!selectedTenantId) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center p-16 bg-[var(--admin-bg-surface)] rounded-[3rem] border border-[var(--admin-border)] shadow-2xl max-w-xl group relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--admin-primary)]/5 via-transparent to-transparent opacity-50" />
                    <div className="relative">
                        <div className="text-7xl mb-8 group-hover:rotate-12 transition-transform duration-700">🏪</div>
                        <h2 className="text-3xl font-black text-[var(--admin-text-primary)] tracking-tighter uppercase italic mb-4">
                            Initialize <span className="text-[var(--admin-text-muted)] font-400">Environment</span>
                        </h2>
                        <p className="text-[var(--admin-text-secondary)] font-bold text-xs uppercase tracking-widest leading-relaxed">
                            Please select a neural quadrant from the uplink above to synchronize your command deck metrics.
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    const loadStats = async () => {
        if (!selectedTenantId) return;

        try {
            console.log('📊 [Dashboard] Loading stats for tenant:', selectedTenantId);
            setLoading(true);

            const selectedTenant = allTenants.find(t => t.id === selectedTenantId);
            console.log('🏢 [Dashboard] Tenant:', selectedTenant?.name);

            // Fetch products and orders in parallel
            const [productsRes, ordersRes] = await Promise.all([
                fetch(`/api/products?tenantId=${selectedTenantId}`),
                fetch(`/api/orders?tenantId=${selectedTenantId}`),
            ]);

            console.log('📦 [Dashboard] Products API status:', productsRes.status);
            console.log('📋 [Dashboard] Orders API status:', ordersRes.status);

            // Parse responses
            const productsData = productsRes.ok ? await productsRes.json() : { products: [] };
            const ordersData = ordersRes.ok ? await ordersRes.json() : { orders: [] };

            console.log('📦 [Dashboard] Products count:', productsData.products?.length || 0);
            console.log('📋 [Dashboard] Orders count:', ordersData.orders?.length || 0);

            // Calculate stats
            const products = productsData.products || [];
            const orders = ordersData.orders || [];
            const revenue = orders.reduce((sum: number, order: any) => sum + (order.total || 0), 0);

            const newStats = {
                totalProducts: products.length,
                totalOrders: orders.length,
                totalRevenue: revenue,
                totalCustomers: 0, // TODO: Implement customer counting
            };

            console.log('✅ [Dashboard] Stats loaded:', newStats);

            setStats(newStats);
            setRecentOrders(orders.slice(0, 3));
            setTopProducts(products.slice(0, 3));

        } catch (err) {
            console.error("❌ [Dashboard] Error loading stats:", err);
            showToast('error', 'Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        {
            title: "Total Revenue",
            value: `$${stats.totalRevenue.toFixed(2)}`,
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            ),
            gradient: "gradient-emerald",
            change: "+12.5%",
            changePositive: true
        },
        {
            title: "Total Orders",
            value: stats.totalOrders.toString(),
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
            ),
            gradient: "gradient-blue",
            change: "+8.2%",
            changePositive: true
        },
        {
            title: "Products",
            value: stats.totalProducts.toString(),
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
            ),
            gradient: "gradient-purple",
            change: "+3 new",
            changePositive: true
        },
        {
            title: "Customers",
            value: stats.totalCustomers.toString(),
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
            ),
            gradient: "gradient-orange",
            change: "+15.3%",
            changePositive: true
        }
    ];

    const quickActions = [
        {
            name: "Add Product",
            href: "/admin/products/new",
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
            ),
            gradient: "gradient-purple"
        },
        {
            name: "View Orders",
            href: "/admin/orders",
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
            ),
            gradient: "gradient-blue"
        },
        {
            name: "Manage Theme",
            href: "/admin/themes",
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
                </svg>
            ),
            gradient: "from-indigo-400 to-purple-500"
        },
        {
            name: "Settings",
            href: "/admin/settings",
            icon: (
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            ),
            gradient: "from-slate-400 to-slate-600"
        },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-sm font-700 text-slate-400 uppercase tracking-wider">Loading Dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
            {/* Neural Pulse Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {statCards.map((stat, i) => (
                    <div
                        key={i}
                        className="group p-10 bg-[var(--admin-bg-surface)] rounded-[2.5rem] border border-[var(--admin-border)] shadow-2xl transition-all duration-500 hover:shadow-[var(--admin-primary)]/10 hover:-translate-y-2 flex flex-col gap-8 relative overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-[var(--admin-primary)]/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <div className="relative flex items-center justify-between">
                            <div className={`w-14 h-14 rounded-2xl ${stat.gradient} flex items-center justify-center text-white shadow-2xl transition-all duration-700 group-hover:rotate-12 group-hover:scale-110`}>
                                {stat.icon}
                            </div>
                            <span className="px-4 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-full text-[9px] font-black uppercase tracking-[0.2em] border border-emerald-500/20 shadow-sm animate-pulse">
                                {stat.change}
                            </span>
                        </div>
                        <div className="relative">
                            <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-2 opacity-60">{stat.title}</p>
                            <h3 className="text-4xl font-black text-[var(--admin-text-primary)] tracking-tighter tabular-nums italic group-hover:text-[var(--admin-primary)] transition-colors">{stat.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Advanced Operational View */}
                <div className="lg:col-span-2 card-2026 p-10">
                    <div className="flex items-center justify-between mb-12">
                        <div className="flex items-center gap-6">
                            <div className="w-1.5 h-10 bg-[var(--admin-primary)] rounded-full shadow-glow" />
                            <div>
                                <h3 className="text-3xl font-black text-[var(--admin-text-primary)] tracking-tighter">Growth Matrix</h3>
                                <p className="text-xs text-[var(--admin-text-secondary)] font-bold uppercase tracking-widest mt-1">Real-time Performance Synchronizer</p>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            {['24h', '7d', '30d'].map(p => (
                                <button key={p} className="px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border border-[var(--admin-border)] text-[var(--admin-text-secondary)] hover:text-[var(--admin-primary)] hover:bg-[var(--admin-border)] transition-all">
                                    {p}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="h-96 w-full flex items-center justify-center bg-[var(--admin-bg-base)] bg-opacity-50 rounded-[2.5rem] border-2 border-dashed border-[var(--admin-border)] group cursor-crosshair">
                        <div className="text-center">
                            <div className="text-6xl mb-6 opacity-20 filter grayscale blur-[1px] group-hover:blur-0 group-hover:grayscale-0 transition-all duration-700">📽️</div>
                            <p className="text-xs text-[var(--admin-text-muted)] font-black uppercase tracking-[0.3em]">Holographic Projections Calibrating...</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-10">
                    <div className="card-2026 p-10">
                        <h3 className="text-2xl font-black text-[var(--admin-text-primary)] tracking-tighter mb-8 px-2">Rapid Transit</h3>
                        <div className="space-y-3">
                            {quickActions.map((action, i) => (
                                <Link
                                    key={i}
                                    href={action.href}
                                    className="group flex items-center justify-between p-6 bg-[var(--admin-bg-base)] hover:bg-[var(--admin-text-primary)] rounded-2xl border border-transparent hover:border-[var(--admin-text-primary)] transition-all duration-500"
                                >
                                    <div className="flex items-center gap-5">
                                        <span className="text-2xl group-hover:scale-125 transition-transform duration-500">{action.icon}</span>
                                        <span className="font-800 text-[var(--admin-text-primary)] group-hover:text-[var(--admin-bg-base)] transition-colors">{action.name}</span>
                                    </div>
                                    <span className="text-slate-300 group-hover:text-indigo-400 group-hover:translate-x-2 transition-all">→</span>
                                </Link>
                            ))}
                        </div>
                    </div>

                    <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-3xl p-8 text-white shadow-xl relative overflow-hidden">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent_50%)]" />
                        <div className="relative z-10">
                            <h3 className="text-xl font-black tracking-tight mb-3">Neural Analytics</h3>
                            <p className="text-indigo-100 text-sm font-medium leading-relaxed mb-6">
                                AI-driven forecasting suggests an 18% surge in fashion categories this weekend.
                            </p>
                            <button className="w-full py-3 bg-white text-indigo-700 font-bold rounded-xl text-sm hover:bg-indigo-50 transition-all">
                                Deploy Predictions
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
