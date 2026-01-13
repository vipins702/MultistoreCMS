"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTenant } from "@/contexts/TenantContext";

export default function AdminCustomersPage() {
    const { selectedTenantId } = useTenant();
    const [customers, setCustomers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        if (selectedTenantId) {
            loadCustomers();
        } else {
            setLoading(false);
            setCustomers([]);
        }
    }, [selectedTenantId]);

    const loadCustomers = async () => {
        if (!selectedTenantId) return;

        try {
            setLoading(true);
            const res = await fetch(`/api/customers?tenantId=${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setCustomers(data.customers || []);
            }
        } catch (err) {
            console.error("Failed to load customers:", err);
        } finally {
            setLoading(false);
        }
    };

    const filteredCustomers = customers.filter(customer =>
        customer.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        customer.email.toLowerCase().includes(searchQuery.toLowerCase())
    );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-slate-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading Customers...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8">
            {/* Header with Search */}
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Customers</h1>
                        <p className="text-sm text-slate-500 font-medium">
                            Manage your client base for the selected tenant
                        </p>
                    </div>

                    <div className="relative w-full md:w-96">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xl text-slate-400">🔍</span>
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-6 py-4 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:border-orange-500 focus:outline-none transition-all font-medium text-slate-900"
                        />
                    </div>
                </div>
            </div>

            {/* Customers Table */}
            <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100">
                                <th className="px-8 py-6 text-xs font-800 text-slate-500 uppercase tracking-wider">Customer</th>
                                <th className="px-8 py-6 text-xs font-800 text-slate-500 uppercase tracking-wider">Contact Info</th>
                                <th className="px-8 py-6 text-xs font-800 text-slate-500 uppercase tracking-wider">Orders</th>
                                <th className="px-8 py-6 text-xs font-800 text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="px-8 py-6 text-xs font-800 text-slate-500 uppercase tracking-wider text-right">Joined Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredCustomers.map((customer) => (
                                <tr key={customer.id} className="hover:bg-slate-50/50 transition-colors group">
                                    <td className="px-8 py-6">
                                        <Link href={`/admin/customers/${customer.id}`} className="flex items-center gap-4 group/item">
                                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-400 to-rose-500 flex items-center justify-center text-white font-black text-lg shadow-lg rotate-3 group-hover/item:rotate-0 transition-transform">
                                                {customer.name?.charAt(0).toUpperCase() || customer.email.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-800 text-slate-900 group-hover/item:text-indigo-600 transition-colors uppercase tracking-tight">{customer.name || "Guest User"}</p>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">View 360 Profile →</p>
                                            </div>
                                        </Link>
                                    </td>
                                    <td className="px-8 py-6">
                                        <p className="font-700 text-slate-700 text-sm">{customer.email}</p>
                                        <p className="text-xs text-slate-500 font-medium">{customer.phone || "No phone provided"}</p>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="inline-flex items-center px-4 py-2 bg-indigo-50 text-indigo-600 rounded-xl font-800 text-xs gap-2">
                                            <span>🛒</span>
                                            {customer._count?.orders || 0} Orders
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={`inline-flex px-3 py-1 rounded-lg text-[10px] font-900 uppercase tracking-widest border-2 ${customer.status === 'active'
                                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                            : 'bg-slate-50 text-slate-400 border-slate-100'
                                            }`}>
                                            {customer.status || 'Active'}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <p className="text-sm font-700 text-slate-800">
                                            {new Date(customer.createdAt).toLocaleDateString(undefined, {
                                                year: 'numeric',
                                                month: 'short',
                                                day: 'numeric'
                                            })}
                                        </p>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredCustomers.length === 0 && (
                    <div className="py-24 text-center">
                        <div className="text-7xl mb-6 grayscale opacity-50">👥</div>
                        <h3 className="text-2xl font-black text-slate-300 uppercase tracking-tighter">No customers found</h3>
                        <p className="text-slate-400 font-medium mt-2">Try adjusting your search or select a different tenant</p>
                    </div>
                )}
            </div>
        </div>
    );
}
