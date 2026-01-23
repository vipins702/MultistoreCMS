"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTenant } from "@/contexts/TenantContext";
import { showToast } from "@/components/ToastProvider";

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
            showToast('error', "Failed to load customers");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteCustomer = async (customerId: string) => {
        if (!confirm("Are you sure you want to delete this customer? This will NOT delete their orders for data integrity.")) return;

        const toastId = showToast('loading', "Deleting customer...");
        try {
            const res = await fetch(`/api/customers/${customerId}`, { method: 'DELETE' });
            if (res.ok) {
                setCustomers(customers.filter(c => c.id !== customerId));
                showToast('success', "Customer deleted successfully", toastId);
            } else {
                showToast('error', "Failed to delete customer", toastId);
            }
        } catch (err) {
            showToast('error', "System failure during deletion", toastId);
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
                    <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-xs font-700 text-slate-400 uppercase tracking-widest">Loading Customer Data...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            {/* Professional Page Header */}
            <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-6">
                        <div className="w-16 h-16 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 text-3xl shadow-sm border border-indigo-100">
                            👥
                        </div>
                        <div>
                            <h1 className="text-3xl font-800 text-slate-900 tracking-tight">
                                Customers
                            </h1>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="px-3 py-1 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-800 uppercase tracking-widest border border-emerald-100">
                                    {filteredCustomers.length} active accounts
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Clean Search Input */}
                    <div className="relative w-full lg:w-96 group">
                        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-lg text-slate-300 group-focus-within:text-indigo-500 transition-colors">🔍</span>
                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-14 pr-6 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-600 text-slate-900 text-sm shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {/* Customers Data Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50/50 border-b border-slate-100">
                                <th className="px-8 py-6 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Customer Info</th>
                                <th className="px-8 py-6 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Contact details</th>
                                <th className="px-8 py-6 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Order History</th>
                                <th className="px-8 py-6 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Status</th>
                                <th className="px-8 py-6 text-[10px] font-800 text-slate-400 uppercase tracking-wider text-right">Joined Date</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredCustomers.map((customer) => (
                                <tr key={customer.id} className="hover:bg-slate-50/30 transition-all duration-300 group">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-800 text-base border border-slate-200 group-hover:bg-indigo-600 group-hover:text-white group-hover:border-indigo-500 transition-all">
                                                {(customer.name?.[0] || customer.email?.[0]).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-800 text-slate-900 leading-none uppercase tracking-wide text-xs group-hover:text-indigo-600 transition-colors">{customer.name || "UNNAMED CUSTOMER"}</p>
                                                <div className="flex items-center gap-1.5 mt-1.5 opacity-50">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                                                    <p className="text-[9px] text-slate-500 font-700 uppercase tracking-widest">Active Member</p>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="space-y-1">
                                            <p className="text-xs font-600 text-slate-600">{customer.email}</p>
                                            {customer.phone && (
                                                <p className="text-[10px] text-slate-400 font-700 uppercase tracking-widest">{customer.phone}</p>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <div className="flex flex-col">
                                            <span className="text-lg font-800 text-slate-900 leading-none tracking-tight">{customer._count?.orders || 0}</span>
                                            <span className="text-[9px] text-slate-400 font-700 uppercase tracking-widest mt-1">Orders</span>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className={`inline-flex px-3 py-1 rounded-lg text-[9px] font-800 uppercase tracking-widest border ${customer.status === 'active'
                                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                            : 'bg-slate-50 text-slate-400 border-slate-200'
                                            }`}>
                                            {customer.status || 'ACTIVE'}
                                        </span>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link
                                                href={`/admin/customers/${customer.id}`}
                                                className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition-all border border-transparent hover:border-slate-200"
                                                title="View Details"
                                            >
                                                👁️
                                            </Link>
                                            <button
                                                onClick={() => handleDeleteCustomer(customer.id)}
                                                className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all border border-transparent hover:border-rose-100"
                                                title="Delete Customer"
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {filteredCustomers.length === 0 && (
                    <div className="py-24 text-center">
                        <div className="text-6xl mb-6 opacity-10 grayscale">👥</div>
                        <h3 className="text-xl font-800 text-slate-300 uppercase tracking-tight">No Results Found</h3>
                        <p className="text-slate-400 text-sm mt-1">Try adjusting your filters or search query.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
