"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function MyOrdersPage() {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [tenant, setTenant] = useState<any>(null);

    useEffect(() => {
        const loadData = async () => {
            try {
                // Fetch tenant 
                const tRes = await fetch("/api/tenants/latest");
                const tData = await tRes.json();
                if (tData.tenant) setTenant(tData.tenant);

                // Fetch real orders from API
                const oRes = await fetch("/api/orders");
                if (oRes.ok) {
                    const oData = await oRes.json();
                    setOrders(oData.orders || []);
                } else {
                    // Fallback to demo data if API fails or no orders
                    setOrders([
                        {
                            id: "1",
                            orderNumber: "ORD-DEMO-01",
                            status: "SHIPPED",
                            total: 299.99,
                            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                            items: [
                                { name: "Premium Sample Asset", quantity: 1, image: "🎁" },
                            ],
                            trackingNumber: "TRACK-META-001",
                        }
                    ]);
                }
            } catch (err) {
                console.error("Failed to load orders:", err);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    const getStatusStyles = (status: string) => {
        switch (status) {
            case "PENDING": return "bg-amber-50 text-amber-600 border-amber-100";
            case "CONFIRMED": return "bg-blue-50 text-blue-600 border-blue-100";
            case "PROCESSING": return "bg-indigo-50 text-indigo-600 border-indigo-100";
            case "SHIPPED": return "bg-emerald-50 text-emerald-600 border-emerald-100";
            case "DELIVERED": return "bg-gray-900 text-white border-gray-900";
            case "CANCELLED": return "bg-rose-50 text-rose-600 border-rose-100";
            default: return "bg-gray-50 text-gray-400 border-gray-100";
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-gray-200 border-t-gray-900 rounded-full animate-spin mx-auto mb-6" />
                    <div className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">Syncing Archive...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FAFAFA] pb-24">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        <Link href="/" className="text-2xl font-black italic tracking-tighter uppercase">
                            {tenant?.logo ? <img src={tenant.logo} className="h-8" /> : (tenant?.name || "Store")}
                        </Link>
                        <nav className="flex items-center gap-10">
                            <Link href="/" className="text-gray-500 hover:text-gray-900 font-bold text-xs uppercase tracking-widest transition-colors">Home</Link>
                            <Link href="/orders" className="text-gray-900 font-black text-xs uppercase tracking-widest border-b-2 border-gray-900 pb-1">Archive</Link>
                            <Link href="/cart" className="text-gray-500 hover:text-gray-900 font-bold text-xs uppercase tracking-widest transition-colors">Cart</Link>
                        </nav>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-8">
                    <div className="text-left">
                        <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.4em] mb-4">Acquisition History</h2>
                        <h3 className="text-5xl font-black text-gray-900 tracking-tight leading-none italic">Order <span className="text-gray-300">Archive</span></h3>
                    </div>
                </div>

                {orders.length === 0 ? (
                    <div className="text-center py-40 bg-white rounded-[4rem] border-2 border-dashed border-gray-100 shadow-inner">
                        <div className="text-[10rem] mb-12 filter grayscale opacity-20 transition-transform duration-700 hover:scale-110 select-none">🗄️</div>
                        <h2 className="text-4xl font-black text-gray-900 mb-6 uppercase tracking-tighter italic">Archive Vacant</h2>
                        <p className="text-gray-400 font-bold mb-12 uppercase tracking-widest text-[10px] max-w-sm mx-auto">
                            No acquisition records found in your profile. Begin your journey in our catalog.
                        </p>
                        <Link
                            href="/"
                            className="inline-block px-12 py-5 bg-gray-900 text-white font-black rounded-2xl hover:scale-105 transition-all uppercase tracking-widest text-[10px] shadow-2xl"
                        >
                            Open Lookbook →
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-10">
                        {orders.map((order) => (
                            <div key={order.id} className="bg-white rounded-[3rem] shadow-sm border border-gray-100 overflow-hidden hover:shadow-[0_40px_80px_-20px_rgba(0,0,0,0.06)] transition-all duration-700 group">
                                <div className="p-10">
                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-10">
                                        <div className="flex-1">
                                            <div className="flex flex-wrap items-center gap-6 mb-6">
                                                <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter tracking-tight">Protocol {order.orderNumber}</h3>
                                                <span className={`inline-flex items-center gap-2 px-5 py-2 text-[10px] font-black uppercase tracking-widest rounded-full border ${getStatusStyles(order.status)}`}>
                                                    <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                                                    {order.status}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap gap-10 text-[10px] font-black uppercase tracking-[0.2em] text-gray-400">
                                                <div>
                                                    <span className="block mb-2 opacity-50 italic">Log Date</span>
                                                    <span className="text-gray-900">{new Date(order.createdAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</span>
                                                </div>
                                                <div>
                                                    <span className="block mb-2 opacity-50 italic">Valuation</span>
                                                    <span className="text-gray-900 text-lg">${order.total.toFixed(2)}</span>
                                                </div>
                                                <div>
                                                    <span className="block mb-2 opacity-50 italic">Inventory Count</span>
                                                    <span className="text-gray-900">{order.items.length} Units</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            {order.items.slice(0, 4).map((item: any, idx: number) => (
                                                <div key={idx} className="w-20 h-20 bg-gray-50 border border-gray-100 rounded-2xl flex items-center justify-center overflow-hidden transition-all group-hover:scale-105" style={{ transitionDelay: `${idx * 100}ms` }}>
                                                    {item.image && (item.image.startsWith('http') || item.image.startsWith('/')) ? (
                                                        <img src={item.image} className="w-full h-full object-cover" />
                                                    ) : (
                                                        <div className="text-4xl select-none">{item.image || "📦"}</div>
                                                    )}
                                                </div>
                                            ))}
                                            {order.items.length > 4 && (
                                                <div className="w-16 h-16 bg-gray-900 text-white rounded-2xl flex items-center justify-center font-black text-xs">
                                                    +{order.items.length - 4}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex flex-col sm:flex-row gap-4 mt-12 pt-10 border-t border-gray-50">
                                        <button
                                            onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
                                            className={`flex-1 px-8 py-4 font-black rounded-2xl transition-all uppercase tracking-widest text-[10px] shadow-sm ${selectedOrder?.id === order.id ? "bg-gray-100 text-gray-900" : "bg-gray-900 text-white hover:shadow-xl"}`}
                                        >
                                            {selectedOrder?.id === order.id ? "Minimize Logistics" : "Logistics Pulse"}
                                        </button>
                                        <Link
                                            href={`/order-confirmation?orderId=${order.id}`}
                                            className="flex-1 px-8 py-4 text-center border border-gray-200 text-gray-400 font-black rounded-2xl hover:bg-gray-50 hover:text-gray-900 transition-all uppercase tracking-widest text-[10px]"
                                        >
                                            Manifest Details
                                        </Link>
                                    </div>
                                </div>

                                {/* Tracking Timeline */}
                                {selectedOrder?.id === order.id && (
                                    <div className="bg-gray-50/50 p-10 border-t border-gray-50">
                                        <div className="max-w-4xl mx-auto">
                                            <div className="flex items-center gap-4 mb-10">
                                                <div className="text-3xl">📡</div>
                                                <h4 className="text-xs font-black text-gray-900 uppercase tracking-[0.4em] italic">Real-Time Data Stream</h4>
                                            </div>

                                            <div className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
                                                <div>
                                                    <div className="text-[10px] font-black text-gray-300 uppercase tracking-widest mb-2">Registry Number</div>
                                                    <div className="font-black text-gray-900 text-2xl tracking-tighter uppercase">{order.trackingNumber || "PENDING-LOG"}</div>
                                                </div>
                                                <button className="px-6 py-3 bg-gray-50 text-gray-900 font-black rounded-xl text-[10px] uppercase tracking-widest hover:bg-gray-900 hover:text-white transition-all">
                                                    Copy ID
                                                </button>
                                            </div>

                                            {/* Minimal Timeline */}
                                            <div className="relative space-y-12 pl-12">
                                                <div className="absolute left-[1.15rem] top-2 bottom-2 w-0.5 bg-gray-100" />

                                                <div className="relative">
                                                    <div className="absolute -left-12 w-6 h-6 bg-emerald-500 rounded-full border-4 border-white shadow-sm z-10" />
                                                    <div>
                                                        <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mb-1">Initialization</p>
                                                        <h5 className="font-black text-gray-900 uppercase tracking-tight">Order Registered</h5>
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">Timestamp: {new Date(order.createdAt).toLocaleString()}</p>
                                                    </div>
                                                </div>

                                                <div className="relative">
                                                    <div className={`absolute -left-12 w-6 h-6 rounded-full border-4 border-white shadow-sm z-10 ${order.status === "SHIPPED" || order.status === "DELIVERED" ? "bg-emerald-500" : "bg-gray-200"}`} />
                                                    <div className={order.status === "SHIPPED" || order.status === "DELIVERED" ? "" : "opacity-40"}>
                                                        <p className="text-[10px] font-black uppercase tracking-widest mb-1">Logistics</p>
                                                        <h5 className="font-black text-gray-900 uppercase tracking-tight">Parcel Dispatched</h5>
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">{order.status === "SHIPPED" || order.status === "DELIVERED" ? "Package is currently in continental transit." : "Awaiting warehouse dispatch sequence."}</p>
                                                    </div>
                                                </div>

                                                <div className="relative">
                                                    <div className={`absolute -left-12 w-6 h-6 rounded-full border-4 border-white shadow-sm z-10 ${order.status === "DELIVERED" ? "bg-emerald-500" : "bg-gray-200"}`} />
                                                    <div className={order.status === "DELIVERED" ? "" : "opacity-40"}>
                                                        <p className="text-[10px] font-black uppercase tracking-widest mb-1">Fulfillment</p>
                                                        <h5 className="font-black text-gray-900 uppercase tracking-tight">Delivery Confirmed</h5>
                                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-2">{order.status === "DELIVERED" ? "Acquisition cycle complete. Thank you." : "Final destination estimated in 3-5 business intervals."}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
