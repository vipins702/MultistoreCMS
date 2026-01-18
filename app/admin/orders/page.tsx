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
        <div className="space-y-8">
            {/* Header with Filters */}
            <div className="magic-card-glass p-8">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-[var(--text-primary)] mb-2 tracking-tight">Orders Management</h1>
                        <p className="text-sm text-[var(--text-muted)] font-medium">
                            {filteredOrders.length} {filter === "ALL" ? "total" : filter.toLowerCase()} orders
                        </p>
                    </div>

                    {/* Status Filters */}
                    <div className="flex flex-wrap gap-2">
                        {["ALL", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all ${filter === status
                                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg shadow-purple-500/30'
                                    : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] border border-[var(--border-light)]'
                                    }`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Orders Grid */}
            {filteredOrders.length === 0 ? (
                <div className="magic-card-glass p-20 text-center">
                    <div className="text-8xl mb-6 opacity-30">📦</div>
                    <h3 className="text-2xl font-black text-[var(--text-primary)] mb-2">No Orders Found</h3>
                    <p className="text-[var(--text-muted)] font-medium">There are no {filter.toLowerCase()} orders at the moment.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredOrders.map((order) => (
                        <div
                            key={order.id}
                            className="magic-card-glass p-8 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300 group"
                        >
                            <div className="flex flex-col lg:flex-row gap-8">
                                {/* Order Info */}
                                <div className="flex-1 space-y-6">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <div className="flex items-center gap-4 mb-2">
                                                <h3 className="text-2xl font-black text-[var(--text-primary)] tracking-tight">
                                                    #{order.orderNumber || order.id.substring(0, 8).toUpperCase()}
                                                </h3>
                                                <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase border ${getStatusColor(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <p className="text-sm text-[var(--text-muted)] font-medium">
                                                {new Date(order.createdAt).toLocaleDateString('en-US', {
                                                    month: 'long',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1">Total Amount</p>
                                            <p className="text-3xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">₹{order.total.toFixed(2)}</p>
                                        </div>
                                    </div>

                                    {/* Customer Info */}
                                    <div className="flex flex-wrap gap-x-8 gap-y-4">
                                        <div>
                                            <p className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1">Customer</p>
                                            <p className="font-bold text-[var(--text-primary)]">{order.customerName || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1">Email</p>
                                            <p className="font-medium text-[var(--text-secondary)]">{order.customerEmail || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1">Phone</p>
                                            <p className="font-medium text-[var(--text-secondary)]">{order.customerPhone || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-wider mb-1">Payment</p>
                                            <p className="font-bold text-[var(--text-primary)]">{order.paymentMethod || 'COD'}</p>
                                        </div>
                                    </div>

                                    {/* Items Preview */}
                                    <div>
                                        <p className="text-xs text-[var(--text-muted)] font-bold uppercase tracking-wider mb-3">Order Items</p>
                                        <div className="flex flex-wrap gap-2">
                                            {order.items?.slice(0, 5).map((item: any, idx: number) => (
                                                <div key={idx} className="flex items-center gap-3 px-4 py-2 bg-[var(--bg-tertiary)] rounded-xl border border-[var(--border-light)]">
                                                    {item.product?.images?.[0]?.url ? (
                                                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-[var(--bg-elevated)] shadow-sm flex-shrink-0">
                                                            <img
                                                                src={item.product.images[0].url}
                                                                alt={item.productName || item.product?.name || 'Product'}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        </div>
                                                    ) : (
                                                        <span className="text-xl">📦</span>
                                                    )}
                                                    <span className="text-sm font-bold text-[var(--text-primary)]">{item.productName || item.product?.name || 'Product'}</span>
                                                    <span className="text-xs text-[var(--text-muted)]">×{item.quantity}</span>
                                                </div>
                                            ))}
                                            {(order.items?.length || 0) > 5 && (
                                                <div className="px-4 py-2 bg-purple-500/20 rounded-xl border border-purple-500/30">
                                                    <span className="text-sm font-black text-purple-400">+{order.items.length - 5} more</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col gap-3">
                                    <Link
                                        href={`/admin/orders/${order.id}`}
                                        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black rounded-xl text-center hover:shadow-lg hover:shadow-purple-500/30 hover:scale-105 transition-all text-sm"
                                    >
                                        View Details
                                    </Link>
                                    <button className="px-6 py-3 bg-[var(--bg-tertiary)] text-[var(--text-primary)] font-bold rounded-xl hover:bg-[var(--bg-elevated)] transition-all text-sm border border-[var(--border-light)]">
                                        Update Status
                                    </button>
                                    <button className="px-6 py-3 bg-emerald-500/20 text-emerald-400 font-bold rounded-xl hover:bg-emerald-500/30 transition-all text-sm border border-emerald-500/30">
                                        Print Invoice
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
