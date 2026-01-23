"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTenant } from "@/contexts/TenantContext";

export default function AdminOrdersPage() {
    const { selectedTenantId } = useTenant();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("ALL");

    useEffect(() => {
        if (selectedTenantId) {
            loadOrders();
        } else {
            setLoading(false);
            setOrders([]);
        }
    }, [selectedTenantId]);

    const loadOrders = async () => {
        if (!selectedTenantId) return;

        try {
            setLoading(true);
            console.log(`Loading orders for tenant: ${selectedTenantId}`);
            const ordersRes = await fetch(`/api/orders?tenantId=${selectedTenantId}`);
            if (ordersRes.ok) {
                const ordersData = await ordersRes.json();
                console.log(`Found ${ordersData.orders?.length || 0} orders`);
                setOrders(ordersData.orders || []);
            } else {
                console.error("Failed to fetch orders:", await ordersRes.text());
            }
        } catch (err) {
            console.error("Failed to load orders:", err);
        } finally {
            setLoading(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case "PENDING": return "bg-amber-500/20 text-amber-400 border-amber-500/30";
            case "CONFIRMED": return "bg-blue-500/20 text-blue-400 border-blue-500/30";
            case "PROCESSING": return "bg-indigo-500/20 text-indigo-400 border-indigo-500/30";
            case "SHIPPED": return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
            case "DELIVERED": return "bg-green-500/20 text-green-400 border-green-500/30";
            case "CANCELLED": return "bg-rose-500/20 text-rose-400 border-rose-500/30";
            default: return "bg-gray-500/20 text-gray-400 border-gray-500/30";
        }
    };

    const filteredOrders = filter === "ALL"
        ? orders
        : orders.filter(order => order.status === filter);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="relative w-20 h-20 mx-auto mb-6">
                        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 animate-spin" style={{
                            mask: 'linear-gradient(transparent 30%, black 70%)',
                            WebkitMask: 'linear-gradient(transparent 30%, black 70%)'
                        }} />
                        <div className="absolute inset-2 rounded-full bg-[var(--bg-primary)]" />
                        <div className="absolute inset-0 flex items-center justify-center text-2xl">📦</div>
                    </div>
                    <p className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-widest animate-pulse">Loading Orders...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Professional Page Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 text-3xl shadow-sm border border-indigo-100">
                        📦
                    </div>
                    <div>
                        <h1 className="text-3xl font-800 text-slate-900 tracking-tight">Orders</h1>
                        <p className="text-[10px] font-700 text-slate-400 uppercase tracking-widest mt-1">
                            {filteredOrders.length} total shipments identified
                        </p>
                    </div>
                </div>

                {/* Filter Navigation */}
                <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-50 rounded-xl border border-slate-200">
                    {["ALL", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"].map((status) => (
                        <button
                            key={status}
                            onClick={() => setFilter(status)}
                            className={`px-5 py-2.5 rounded-lg font-800 text-[10px] uppercase tracking-widest transition-all ${filter === status
                                ? 'bg-white text-indigo-600 shadow-sm border border-slate-200'
                                : 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                                }`}
                        >
                            {status}
                        </button>
                    ))}
                </div>
            </div>

            {/* Orders List */}
            {filteredOrders.length === 0 ? (
                <div className="bg-white p-24 rounded-2xl border border-slate-200 shadow-sm text-center">
                    <div className="text-7xl mb-6 opacity-20">📦</div>
                    <h3 className="text-xl font-800 text-slate-900 mb-2">No Orders Found</h3>
                    <p className="text-slate-400 font-500">There are no {filter.toLowerCase()} orders at the moment.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {filteredOrders.map((order) => (
                        <div
                            key={order.id}
                            className="bg-white rounded-2xl border border-slate-200 p-8 hover:border-indigo-200 transition-all duration-300 shadow-sm hover:shadow-md"
                        >
                            <div className="flex flex-col lg:flex-row gap-10">
                                {/* Order Core Data */}
                                <div className="flex-1 space-y-8">
                                    <div className="flex items-start justify-between">
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-4">
                                                <h3 className="text-2xl font-800 text-slate-900 tracking-tight">
                                                    #{order.orderNumber || order.id.substring(0, 8).toUpperCase()}
                                                </h3>
                                                <span className={`px-4 py-1.5 rounded-lg text-[9px] font-800 uppercase tracking-widest border ${getStatusColor(order.status).replace('/20', '').replace('/30', '')}`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <p className="text-[10px] text-slate-400 font-700 uppercase tracking-widest">
                                                Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                                                    month: 'long',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                })}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-800 text-slate-400 uppercase tracking-widest mb-1">Total Amount</p>
                                            <p className="text-3xl font-800 text-slate-900 tracking-tight">₹{order.total.toFixed(2)}</p>
                                        </div>
                                    </div>

                                    {/* Order Metadata Grid */}
                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 p-6 bg-slate-50 rounded-xl border border-slate-100">
                                        <div>
                                            <p className="text-[9px] font-800 text-slate-400 uppercase tracking-widest mb-1.5">Customer</p>
                                            <p className="font-800 text-slate-700 text-xs uppercase">{order.customerName || 'Guest User'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-800 text-slate-400 uppercase tracking-widest mb-1.5">Contact Email</p>
                                            <p className="font-600 text-slate-500 text-xs truncate max-w-[140px]">{order.customerEmail || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-800 text-slate-400 uppercase tracking-widest mb-1.5">Payment Method</p>
                                            <p className="font-800 text-slate-700 text-xs uppercase">{order.paymentMethod || 'COD'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-800 text-slate-400 uppercase tracking-widest mb-1.5">Item Count</p>
                                            <p className="font-800 text-slate-700 text-xs uppercase">{order.items?.length || 0} Products</p>
                                        </div>
                                    </div>

                                    {/* Order Items Preview */}
                                    <div className="space-y-4">
                                        <p className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">Order Items</p>
                                        <div className="flex flex-wrap gap-3">
                                            {order.items?.slice(0, 4).map((item: any, idx: number) => (
                                                <div key={idx} className="flex items-center gap-4 px-4 py-2 bg-white rounded-xl border border-slate-100 shadow-sm hover:border-indigo-100 transition-colors">
                                                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-slate-50 flex-shrink-0 border border-slate-100">
                                                        {item.product?.images?.[0]?.url ? (
                                                            <img
                                                                src={item.product.images[0].url}
                                                                alt={item.productName || item.product?.name || 'Product'}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-lg">📦</div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-[11px] font-800 text-slate-700 line-clamp-1 uppercase tracking-tight">{item.productName || item.product?.name || 'Product'}</p>
                                                        <p className="text-[9px] font-700 text-slate-400 uppercase">Qty: {item.quantity}</p>
                                                    </div>
                                                </div>
                                            ))}
                                            {(order.items?.length || 0) > 4 && (
                                                <div className="flex items-center justify-center px-5 py-2 bg-indigo-50 border border-indigo-100 rounded-xl">
                                                    <span className="text-[9px] font-800 text-indigo-600 uppercase tracking-widest">+{order.items.length - 4} More</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Order Actions */}
                                <div className="flex flex-col gap-3 min-w-[200px]">
                                    <Link
                                        href={`/admin/orders/${order.id}`}
                                        className="px-6 py-4 bg-indigo-600 text-white font-800 rounded-xl text-center shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all text-[10px] uppercase tracking-widest"
                                    >
                                        View Details
                                    </Link>
                                    <button className="px-6 py-4 bg-white text-slate-600 font-800 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all text-[10px] uppercase tracking-widest">
                                        Update Status
                                    </button>
                                    <button className="px-6 py-4 bg-white text-rose-600 font-800 rounded-xl border border-rose-100 hover:bg-rose-50 transition-all text-[10px] uppercase tracking-widest">
                                        Archive Order
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
