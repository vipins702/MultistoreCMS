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
        if (!confirm("Are you sure you want to purge this customer? This will NOT delete their orders for data integrity.")) return;

        const toastId = showToast('loading', "Purging customer data...");
        try {
            const res = await fetch(`/api/customers/${customerId}`, { method: 'DELETE' });
            if (res.ok) {
                setCustomers(customers.filter(c => c.id !== customerId));
                showToast('success', "Customer purged from matrix", toastId);
            } else {
                showToast('error', "Failed to purge customer", toastId);
            }
        } catch (err) {
            showToast('error', "System failure during purge", toastId);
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
            {/* Premium Header & Universe Intel */}
            <div className="relative overflow-hidden rounded-[2.5rem] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] shadow-2xl p-10">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--admin-primary)]/5 via-transparent to-transparent opacity-50" />
                <div className="relative flex flex-col lg:flex-row items-center justify-between gap-10">
                    <div className="flex items-center gap-8">
                        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[var(--admin-primary)] to-[var(--admin-primary)]/60 flex items-center justify-center text-white text-4xl shadow-2xl rotate-3">
                            👥
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-[var(--admin-text-primary)] tracking-tight uppercase italic leading-none mb-3">
                                Customer <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Universe</span>
                            </h1>
                            <div className="flex items-center gap-3">
                                <span className="px-4 py-1.5 bg-indigo-500/10 text-indigo-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-500/20">
                                    {filteredCustomers.length} Neural Nodes LINKED
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Digital Search Matrix */}
                    <div className="relative w-full lg:w-96 group">
                        <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xl text-[var(--admin-text-muted)] group-focus-within:text-[var(--admin-primary)] transition-colors">🔍</span>
                        <input
                            type="text"
                            placeholder="Initialize node search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-16 pr-8 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-[2rem] focus:border-[var(--admin-primary)] focus:outline-none transition-all font-800 text-[var(--admin-text-primary)] text-xs uppercase tracking-widest shadow-sm"
                        />
                    </div>
                </div>
            </div>

            {/* Customers Table */}
            <div className="bg-[var(--admin-bg-surface)] rounded-[2.5rem] border border-[var(--admin-border)] shadow-2xl overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-[var(--admin-border)]/20 border-b border-[var(--admin-border)]">
                                <th className="px-10 py-8 text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em]">Neural Entity</th>
                                <th className="px-10 py-8 text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em]">Comm Links</th>
                                <th className="px-10 py-8 text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em]">Payloads</th>
                                <th className="px-10 py-8 text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em]">Active Status</th>
                                <th className="px-10 py-8 text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] text-right">Linked Since</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredCustomers.map((customer) => (
                                <tr key={customer.id} className="hover:bg-[var(--admin-border)]/10 transition-all duration-500 group border-b border-[var(--admin-border)]/30 last:border-0">
                                    <td className="px-10 py-8">
                                        <div className="flex items-center gap-6">
                                            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[var(--admin-primary)] to-[var(--admin-primary)]/60 flex items-center justify-center text-white font-black text-xl shadow-xl shadow-[var(--admin-primary)]/20 group-hover:rotate-6 transition-transform">
                                                {customer.name?.charAt(0).toUpperCase() || customer.email.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-900 text-[var(--admin-text-primary)] leading-tight uppercase tracking-tighter text-lg italic">{customer.name || "UNIDENTIFIED SOURCE"}</p>
                                                <div className="flex items-center gap-1.5 mt-1.5">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_#10b981]" />
                                                    <p className="text-[9px] text-[var(--admin-text-muted)] font-black uppercase tracking-widest opacity-50">Link Established</p>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="space-y-2">
                                            <div className="text-[var(--admin-text-primary)] font-bold text-xs bg-[var(--admin-border)]/30 px-4 py-2 rounded-xl w-fit border border-[var(--admin-border)]/50">
                                                {customer.email}
                                            </div>
                                            {customer.phone && (
                                                <div className="text-[10px] text-[var(--admin-text-muted)] font-black ml-1 uppercase tracking-[0.2em] tabular-nums opacity-60">
                                                    {customer.phone}
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <div className="inline-flex flex-col">
                                            <span className="text-3xl font-black text-[var(--admin-text-primary)] leading-none italic tracking-tighter">{customer._count?.orders || 0}</span>
                                            <span className="text-[9px] text-[var(--admin-text-muted)] font-900 uppercase tracking-[0.2em] mt-1.5">Acquisitions</span>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <span className={`inline-flex px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest border-2 backdrop-blur-md ${customer.status === 'active'
                                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                            : 'bg-[var(--admin-border)]/30 text-[var(--admin-text-muted)] border-[var(--admin-border)]/50'
                                            }`}>
                                            {customer.status || 'OPERATIONAL'}
                                        </span>
                                    </td>
                                    <td className="px-10 py-8 text-right">
                                        <div className="flex items-center justify-end gap-3">
                                            <Link
                                                href={`/admin/customers/${customer.id}`}
                                                className="w-12 h-12 flex items-center justify-center bg-[var(--admin-border)]/30 text-[var(--admin-text-primary)] rounded-xl hover:bg-[var(--admin-primary)] hover:text-white transition-all duration-300 border border-[var(--admin-border)]"
                                                title="Entity Intelligence"
                                            >
                                                👁️
                                            </Link>
                                            <button
                                                onClick={() => handleDeleteCustomer(customer.id)}
                                                className="w-12 h-12 flex items-center justify-center bg-rose-500/5 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all duration-300 border border-rose-500/10"
                                                title="Purge Link"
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
                        <div className="text-7xl mb-6 grayscale opacity-50">👥</div>
                        <h3 className="text-2xl font-black text-slate-300 uppercase tracking-tighter">No customers found</h3>
                        <p className="text-slate-400 font-medium mt-2">Try adjusting your search or select a different tenant</p>
                    </div>
                )}
            </div>
        </div>
    );
}
