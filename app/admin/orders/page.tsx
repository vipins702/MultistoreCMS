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
        <div className="space-y-10">
            {/* Premium Header & Intelligence Layer */}
            <div className="relative overflow-hidden rounded-[2.5rem] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] shadow-2xl p-10">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--admin-primary)]/5 via-transparent to-transparent opacity-50" />
                <div className="relative flex flex-col lg:flex-row items-center justify-between gap-10">
                    <div className="flex items-center gap-8">
                        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[var(--admin-primary)] to-[var(--admin-primary)]/60 flex items-center justify-center text-white text-4xl shadow-2xl rotate-3">
                            📦
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-[var(--admin-text-primary)] tracking-tight uppercase italic leading-none mb-3">
                                Fulfillment <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Nexus</span>
                            </h1>
                            <div className="flex items-center gap-3">
                                <span className="px-4 py-1.5 bg-indigo-500/10 text-indigo-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-500/20">
                                    {filteredOrders.length} Neural Acquisitions
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Digital Filter Matrix */}
                    <div className="flex flex-wrap items-center justify-center gap-3 p-2 bg-[var(--admin-border)]/20 rounded-[2rem] border border-[var(--admin-border)]/50 backdrop-blur-xl">
                        {["ALL", "PENDING", "CONFIRMED", "SHIPPED", "DELIVERED"].map((status) => (
                            <button
                                key={status}
                                onClick={() => setFilter(status)}
                                className={`px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all duration-500 ${filter === status
                                    ? 'bg-[var(--admin-primary)] text-white shadow-xl shadow-[var(--admin-primary)]/20 scale-105'
                                    : 'text-[var(--admin-text-muted)] hover:text-[var(--admin-text-primary)] hover:bg-white/5'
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
                <div className="grid grid-cols-1 gap-8">
                    {filteredOrders.map((order) => (
                        <div
                            key={order.id}
                            className="group relative bg-[var(--admin-bg-surface)] rounded-[2.5rem] border border-[var(--admin-border)] p-10 transition-all duration-500 hover:shadow-2xl hover:shadow-[var(--admin-primary)]/10 hover:-translate-y-1"
                        >
                            <div className="absolute top-0 right-0 p-8 opacity-0 group-hover:opacity-10 transition-opacity">
                                <span className="text-8xl font-black">#{order.orderNumber || 'ORD'}</span>
                            </div>

                            <div className="relative flex flex-col lg:flex-row gap-12">
                                {/* Core Intel */}
                                <div className="flex-1 space-y-10">
                                    <div className="flex items-start justify-between">
                                        <div className="space-y-3">
                                            <div className="flex items-center gap-4">
                                                <h3 className="text-3xl font-black text-[var(--admin-text-primary)] tracking-tighter italic uppercase">
                                                    #{order.orderNumber || order.id.substring(0, 8).toUpperCase()}
                                                </h3>
                                                <div className={`px-5 py-2 rounded-xl text-[10px] font-900 uppercase tracking-[0.2em] border-2 animate-pulse ${getStatusColor(order.status)}`}>
                                                    {order.status}
                                                </div>
                                            </div>
                                            <p className="text-[10px] text-[var(--admin-text-muted)] font-900 uppercase tracking-widest opacity-60">
                                                Initialized on {new Date(order.createdAt).toLocaleDateString('en-US', {
                                                    month: 'long',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                })} AT {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-2">Acquisition Total</p>
                                            <p className="text-4xl font-black text-[var(--admin-text-primary)] tracking-tighter italic">₹{order.total.toFixed(2)}</p>
                                        </div>
                                    </div>

                                    {/* Data Matrix */}
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 p-8 bg-[var(--admin-border)]/10 rounded-[2rem] border border-[var(--admin-border)]/30 backdrop-blur-sm">
                                        <div>
                                            <p className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-2">Neural Subject</p>
                                            <p className="font-black text-[var(--admin-text-primary)] uppercase text-sm">{order.customerName || 'Guest Core'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-2">Comms Channel</p>
                                            <p className="font-bold text-[var(--admin-text-muted)] text-xs truncate max-w-[150px]">{order.customerEmail || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-2">Acq. Protocol</p>
                                            <p className="font-black text-[var(--admin-text-primary)] text-sm">{order.paymentMethod || 'COD'}</p>
                                        </div>
                                        <div>
                                            <p className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-2">Quantity</p>
                                            <p className="font-black text-[var(--admin-text-primary)] text-sm">{order.items?.length || 0} Assets</p>
                                        </div>
                                    </div>

                                    {/* Payload Manifest */}
                                    <div className="space-y-4">
                                        <p className="text-[10px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest ml-1 opacity-50">Payload Manifest</p>
                                        <div className="flex flex-wrap gap-3">
                                            {order.items?.slice(0, 4).map((item: any, idx: number) => (
                                                <div key={idx} className="flex items-center gap-4 pl-2 pr-5 py-2 bg-[var(--admin-bg-surface)] rounded-2xl border border-[var(--admin-border)] shadow-sm hover:border-[var(--admin-primary)]/50 transition-colors">
                                                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/5 flex-shrink-0">
                                                        {item.product?.images?.[0]?.url ? (
                                                            <img
                                                                src={item.product.images[0].url}
                                                                alt={item.productName || item.product?.name || 'Asset'}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-xl">📦</div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-black text-[var(--admin-text-primary)] line-clamp-1 uppercase tracking-tighter italic">{item.productName || item.product?.name || 'Asset'}</p>
                                                        <p className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest">Qty: {item.quantity}</p>
                                                    </div>
                                                </div>
                                            ))}
                                            {(order.items?.length || 0) > 4 && (
                                                <div className="flex items-center justify-center px-6 py-2 bg-[var(--admin-primary)]/10 border border-[var(--admin-primary)]/20 rounded-2xl">
                                                    <span className="text-[10px] font-black text-[var(--admin-primary)] uppercase tracking-widest">+{order.items.length - 4} Others</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Operational Actions */}
                                <div className="flex flex-col gap-4 min-w-[220px]">
                                    <Link
                                        href={`/admin/orders/${order.id}`}
                                        className="group/btn relative px-8 py-5 bg-[var(--admin-primary)] text-white font-black rounded-3xl text-center shadow-xl shadow-[var(--admin-primary)]/20 hover:scale-105 active:scale-95 transition-all text-[11px] uppercase tracking-[0.2em] overflow-hidden"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover/btn:opacity-100 transition-opacity" />
                                        <span className="relative">View Intelligence</span>
                                    </Link>
                                    <button className="px-8 py-5 bg-[var(--admin-bg-surface)] text-[var(--admin-text-primary)] font-black rounded-3xl hover:bg-[var(--admin-primary)]/5 transition-all text-[11px] uppercase tracking-[0.2em] border border-[var(--admin-border)]">
                                        Update Protocol
                                    </button>
                                    <button className="px-8 py-5 bg-emerald-500/5 text-emerald-500 font-900 rounded-3xl hover:bg-emerald-500 hover:text-white transition-all text-[10px] uppercase tracking-widest border border-emerald-500/10">
                                        Archive Manifest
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
