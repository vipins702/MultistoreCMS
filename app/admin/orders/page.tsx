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
            case "PENDING": return "bg-amber-50 text-amber-600 border-amber-200";
            case "CONFIRMED": return "bg-blue-50 text-blue-600 border-blue-200";
            case "PROCESSING": return "bg-indigo-50 text-indigo-600 border-indigo-200";
            case "SHIPPED": return "bg-emerald-50 text-emerald-600 border-emerald-200";
            case "DELIVERED": return "bg-green-50 text-green-600 border-green-200";
            case "CANCELLED": return "bg-rose-50 text-rose-600 border-rose-200";
            default: return "bg-gray-50 text-gray-600 border-gray-200";
        }
    };

    const filteredOrders = filter === "ALL"
        ? orders
        : orders.filter(order => order.status === filter);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-gray-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-sm font-bold text-gray-400 uppercase tracking-widest">Loading Orders...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header with Filters */}
            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-gray-900 mb-2 tracking-tight">Orders Management</h1>
                        <p className="text-sm text-gray-500 font-medium">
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
                                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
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
                <div className="bg-white rounded-3xl p-20 border border-gray-100 text-center">
                    <div className="text-8xl mb-6 opacity-20">📦</div>
                    <h3 className="text-2xl font-black text-gray-900 mb-2">No Orders Found</h3>
                    <p className="text-gray-500 font-medium">There are no {filter.toLowerCase()} orders at the moment.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {filteredOrders.map((order) => (
                        <div
                            key={order.id}
                            className="bg-white rounded-3xl p-8 border border-gray-100 hover:shadow-xl transition-all duration-300 group"
                        >
                            <div className="flex flex-col lg:flex-row gap-8">
                                {/* Order Info */}
                                <div className="flex-1 space-y-6">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <div className="flex items-center gap-4 mb-2">
                                                <h3 className="text-2xl font-black text-gray-900 tracking-tight">
                                                    #{order.orderNumber || order.id.substring(0, 8).toUpperCase()}
                                                </h3>
                                                <span className={`px-4 py-1.5 rounded-full text-xs font-black uppercase border ${getStatusColor(order.status)}`}>
                                                    {order.status}
                                                </span>
                                            </div>
                                            <p className="text-sm text-gray-500 font-medium">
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
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Total Amount</p>
                                            <p className="text-3xl font-black text-gray-900">${order.total.toFixed(2)}</p>
                                        </div>
                                    </div>

                                    {/* Customer Info */}
                                    <div className="flex flex-wrap gap-x-8 gap-y-4">
                                        <div>
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Customer</p>
                                            <p className="font-bold text-gray-900">{order.customerName || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Email</p>
                                            <p className="font-medium text-gray-700">{order.customerEmail || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Phone</p>
                                            <p className="font-medium text-gray-700">{order.customerPhone || 'N/A'}</p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-1">Payment</p>
                                            <p className="font-bold text-gray-900">{order.paymentMethod || 'COD'}</p>
                                        </div>
                                    </div>

                                    {/* Items Preview */}
                                    <div>
                                        <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mb-3">Order Items</p>
                                        <div className="flex flex-wrap gap-2">
                                            {order.items?.slice(0, 5).map((item: any, idx: number) => (
                                                <div key={idx} className="flex items-center gap-2 px-4 py-2 bg-gray-50 rounded-xl">
                                                    <span className="text-xl">{item.product?.images?.[0]?.url || '📦'}</span>
                                                    <span className="text-sm font-bold text-gray-700">{item.product?.name}</span>
                                                    <span className="text-xs text-gray-400">×{item.quantity}</span>
                                                </div>
                                            ))}
                                            {(order.items?.length || 0) > 5 && (
                                                <div className="px-4 py-2 bg-purple-50 rounded-xl">
                                                    <span className="text-sm font-black text-purple-600">+{order.items.length - 5} more</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex flex-col gap-3">
                                    <Link
                                        href={`/admin/orders/${order.id}`}
                                        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black rounded-xl text-center hover:shadow-lg transition-all text-sm"
                                    >
                                        View Details
                                    </Link>
                                    <button className="px-6 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200 transition-all text-sm">
                                        Update Status
                                    </button>
                                    <button className="px-6 py-3 bg-emerald-50 text-emerald-600 font-bold rounded-xl hover:bg-emerald-100 transition-all text-sm">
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
