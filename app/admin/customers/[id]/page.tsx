"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";

export default function Customer360Page() {
    const params = useParams();
    const router = useRouter();
    const [customer, setCustomer] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (params.id) {
            loadCustomerData();
        }
    }, [params.id]);

    const loadCustomerData = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/customers/${params.id}`);
            if (res.ok) {
                const data = await res.json();
                setCustomer(data.customer);
            }
        } catch (err) {
            console.error("Failed to load customer 360:", err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!customer) {
        return <div className="text-center py-20 font-bold text-slate-400">Customer not found.</div>;
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-20">
            {/* Header / Profile Summary */}
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50">
                <div className="flex items-center gap-6">
                    <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-[2rem] flex items-center justify-center text-4xl shadow-xl ring-4 ring-indigo-50">
                        {customer.name?.charAt(0) || '👤'}
                    </div>
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tighter">{customer.name}</h1>
                        <p className="text-slate-500 font-bold flex items-center gap-2">
                            <span>📧</span> {customer.email}
                        </p>
                        <div className="flex gap-3 mt-3">
                            <span className={`px-4 py-1 rounded-full text-[10px] font-900 uppercase tracking-widest ${customer.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                {customer.status}
                            </span>
                            <span className="px-4 py-1 bg-slate-100 text-slate-500 rounded-full text-[10px] font-900 uppercase tracking-widest">
                                Member since {new Date(customer.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    <button className="px-6 py-3 bg-slate-100 text-slate-600 font-900 rounded-xl hover:bg-slate-200 transition-all text-sm">Update Profile</button>
                    <button className="px-6 py-3 bg-indigo-600 text-white font-900 rounded-xl hover:bg-indigo-500 shadow-lg shadow-indigo-200 transition-all text-sm">Send Email</button>
                </div>
            </div>

            {/* Metrics Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                    { label: "Total Revenue", value: `₹${customer.metrics.totalSpent.toLocaleString()}`, icon: "💰", color: "indigo" },
                    { label: "Orders", value: customer.metrics.orderCount, icon: "📦", color: "purple" },
                    { label: "Avg. Order", value: `₹${customer.metrics.avgOrderValue.toFixed(0)}`, icon: "📊", color: "emerald" },
                    { label: "Last Order", value: customer.metrics.lastOrderDate ? new Date(customer.metrics.lastOrderDate).toLocaleDateString() : 'Never', icon: "🕒", color: "orange" },
                ].map((stat, i) => (
                    <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <span className={`w-10 h-10 rounded-xl bg-${stat.color}-50 flex items-center justify-center text-xl`}>{stat.icon}</span>
                        </div>
                        <p className="text-[10px] font-900 text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                        <h4 className="text-2xl font-black text-slate-900">{stat.value}</h4>
                    </div>
                ))}
            </div>

            <div className="grid lg:grid-cols-12 gap-8">
                {/* Left Col: Order History & Activity */}
                <div className="lg:col-span-8 space-y-8">
                    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-50 flex items-center justify-between">
                            <h3 className="text-xl font-900 text-slate-800 tracking-tight">Recent Orders</h3>
                            <Link href="/admin/orders" className="text-sm font-800 text-indigo-600 hover:text-indigo-700">View All →</Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50">
                                    <tr>
                                        <th className="px-8 py-4 text-[10px] font-900 text-slate-400 uppercase tracking-widest">Order ID</th>
                                        <th className="px-8 py-4 text-[10px] font-900 text-slate-400 uppercase tracking-widest">Date</th>
                                        <th className="px-8 py-4 text-[10px] font-900 text-slate-400 uppercase tracking-widest text-center">Items</th>
                                        <th className="px-8 py-4 text-[10px] font-900 text-slate-400 uppercase tracking-widest">Status</th>
                                        <th className="px-8 py-4 text-[10px] font-900 text-slate-400 uppercase tracking-widest text-right">Total</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {customer.orders.map((order: any) => (
                                        <tr key={order.id} className="hover:bg-slate-50/50 transition-colors cursor-pointer" onClick={() => router.push(`/admin/orders/${order.id}`)}>
                                            <td className="px-8 py-5 font-bold text-sm text-slate-700">#{order.id.substring(0, 8)}</td>
                                            <td className="px-8 py-5 text-sm font-medium text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                                            <td className="px-8 py-5 text-sm font-black text-slate-900 text-center">{order.items.length}</td>
                                            <td className="px-8 py-5">
                                                <span className="px-3 py-1 bg-amber-50 text-amber-600 rounded-lg text-[10px] font-900 uppercase tracking-widest">{order.status}</span>
                                            </td>
                                            <td className="px-8 py-5 text-right font-black text-slate-900 text-sm">₹{order.total.toLocaleString()}</td>
                                        </tr>
                                    ))}
                                    {customer.orders.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="px-8 py-20 text-center text-slate-400 font-bold uppercase text-xs tracking-widest">No orders found</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/40">
                        <h3 className="text-xl font-900 text-slate-800 tracking-tight mb-8">Customer Reviews</h3>
                        <div className="space-y-6">
                            {customer.reviews.map((review: any) => (
                                <div key={review.id} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 flex gap-6">
                                    <div className="w-16 h-16 bg-white rounded-xl overflow-hidden flex-shrink-0 shadow-sm border border-slate-100">
                                        <img src={review.product?.images?.[0]?.url || 'https://placehold.co/100'} className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            {[...Array(5)].map((_, i) => (
                                                <span key={i} className={`text-xs ${i < review.rating ? 'text-amber-400' : 'text-slate-200'}`}>★</span>
                                            ))}
                                        </div>
                                        <p className="text-sm font-900 text-slate-800 mb-1">{review.product?.name}</p>
                                        <p className="text-xs text-slate-500 font-medium leading-relaxed italic">"{review.comment}"</p>
                                    </div>
                                </div>
                            ))}
                            {customer.reviews.length === 0 && (
                                <p className="text-center py-10 text-slate-400 font-bold text-xs uppercase tracking-widest">No reviews submitted yet</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Col: Personal Details & Wishlist */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500 opacity-20 rounded-full -mr-16 -mt-16 blur-3xl" />
                        <h3 className="text-xl font-900 mb-8 tracking-tight flex items-center gap-3">
                            <span className="text-indigo-400">📍</span> Shipping Addresses
                        </h3>
                        <div className="space-y-4">
                            {customer.addresses.map((addr: any) => (
                                <div key={addr.id} className={`p-5 rounded-2xl border-2 transition-all ${addr.isDefault ? 'bg-white/10 border-white/20' : 'bg-transparent border-white/5 opacity-50'}`}>
                                    <div className="flex justify-between items-start mb-2">
                                        <p className="font-900 text-xs uppercase tracking-widest text-indigo-400">{addr.fullName}</p>
                                        {addr.isDefault && <span className="bg-indigo-500 text-[8px] font-black uppercase px-2 py-0.5 rounded">Default</span>}
                                    </div>
                                    <p className="text-sm font-medium text-slate-300 leading-snug">{addr.address1}, {addr.city}</p>
                                    <p className="text-sm font-medium text-slate-300"> {addr.state} - {addr.zipCode}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/40">
                        <h3 className="text-xl font-900 text-slate-800 tracking-tight mb-8 flex items-center gap-3">
                            <span className="text-rose-400">❤️</span> Active Wishlist
                        </h3>
                        <div className="grid grid-cols-2 gap-4">
                            {customer.wishlist.map((item: any) => (
                                <div key={item.id} className="group cursor-pointer">
                                    <div className="aspect-square rounded-2xl overflow-hidden bg-slate-50 mb-2 border border-slate-100">
                                        <img src={item.product?.images?.[0]?.url || 'https://placehold.co/200'} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                    </div>
                                    <p className="text-[10px] font-black text-slate-800 uppercase tracking-tighter truncate">{item.product?.name}</p>
                                    <p className="text-[10px] font-bold text-indigo-600">₹{item.product?.price}</p>
                                </div>
                            ))}
                            {customer.wishlist.length === 0 && (
                                <p className="col-span-2 text-center py-10 text-slate-400 font-bold text-xs uppercase tracking-widest">Empty Wishlist</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
