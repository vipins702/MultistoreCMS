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
        }
    }, [selectedTenantId]);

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
        <div className="space-y-8">
            {/* Welcome Banner */}
            <div className="relative overflow-hidden rounded-3xl gradient-primary p-12 text-white shadow-card-hover fade-in">
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-80 h-80 bg-black/10 rounded-full blur-3xl" />
                <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-4">
                        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl">
                            👋
                        </div>
                        <div>
                            <h1 className="text-3xl font-800 mb-1">Welcome Back, Admin!</h1>
                            <p className="text-indigo-100 font-500 text-base">Here's what's happening with your store today</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                {statCards.map((stat, idx) => (
                    <div
                        key={idx}
                        className="group bg-white rounded-2xl p-6 border border-slate-200 shadow-card card-hover fade-in"
                        style={{ animationDelay: `${idx * 0.1}s` }}
                    >
                        <div className="flex items-start justify-between mb-6">
                            <div className={`w-12 h-12 rounded-xl ${stat.gradient} flex items-center justify-center text-white shadow-icon icon-scale transition-all`}>
                                {stat.icon}
                            </div>
                            <span className={`px-3 py-1 rounded-lg text-xs font-700 uppercase tracking-wide ${stat.changePositive
                                ? 'bg-emerald-50 text-emerald-600'
                                : 'bg-rose-50 text-rose-600'
                                }`}>
                                {stat.change}
                            </span>
                        </div>
                        <p className="text-sm font-600 text-slate-500 uppercase tracking-wide mb-2">{stat.title}</p>
                        <p className="text-3xl font-800 text-slate-800">{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-card">
                <h2 className="text-xl font-800 text-slate-800 mb-6 uppercase tracking-tight">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
                    {quickActions.map((action, idx) => (
                        <Link
                            key={idx}
                            href={action.href}
                            className="group relative flex items-center gap-4 p-5 rounded-xl border-2 border-slate-200 hover:border-indigo-300 transition-all gradient-border bg-white"
                        >
                            <div className={`w-11 h-11 rounded-lg ${action.gradient} flex items-center justify-center text-white shadow-sm icon-scale`}>
                                {action.icon}
                            </div>
                            <span className="font-700 text-sm text-slate-700 group-hover:text-indigo-600 transition-colors">{action.name}</span>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Recent Activity Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
                {/* Recent Orders */}
                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-card">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-800 text-slate-800 uppercase tracking-tight">Recent Orders</h2>
                        <Link href="/admin/orders" className="text-sm font-700 text-indigo-600 hover:text-indigo-700 uppercase tracking-wide flex items-center gap-1">
                            View All
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {recentOrders.length > 0 ? (
                            recentOrders.map((order, i) => (
                                <div key={order.id} className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                                    <div className="w-11 h-11 rounded-lg gradient-blue flex items-center justify-center text-white font-800 text-sm shadow-sm">
                                        #{i + 1}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-700 text-slate-800 text-sm">Order #{order.orderNumber || order.id.substring(0, 8).toUpperCase()}</p>
                                        <p className="text-xs text-slate-500 font-500 mt-0.5">{order.items?.length || 0} items • ${order.total?.toFixed(2)}</p>
                                    </div>
                                    <span className="px-3 py-1 rounded-lg text-xs font-700 bg-emerald-50 text-emerald-600 uppercase">
                                        {order.status}
                                    </span>
                                </div>
                            ))
                        ) : (
                            <div className="text-center py-8">
                                <p className="text-slate-400 font-500">No orders yet</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Top Products */}
                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-card">
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-xl font-800 text-slate-800 uppercase tracking-tight">Top Products</h2>
                        <Link href="/admin/products" className="text-sm font-700 text-indigo-600 hover:text-indigo-700 uppercase tracking-wide flex items-center gap-1">
                            View All
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {topProducts.length > 0 ? (
                            topProducts.map((product, i) => {
                                const primaryImage = product.images?.find((img: any) => img.isPrimary) || product.images?.[0];
                                return (
                                    <div key={product.id} className="flex items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
                                        <div className="w-11 h-11 rounded-lg gradient-purple flex items-center justify-center text-2xl shadow-sm">
                                            {primaryImage?.url || '🏷️'}
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-700 text-slate-800 text-sm">{product.name}</p>
                                            <p className="text-xs text-slate-500 font-500 mt-0.5">{product.category?.name || 'Uncategorized'}</p>
                                        </div>
                                        <span className="text-base font-800 text-slate-800">${product.price?.toFixed(2)}</span>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="text-center py-8">
                                <p className="text-slate-400 font-500">No products yet</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
