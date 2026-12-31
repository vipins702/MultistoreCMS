"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";

export default function GeneralSettingsPage() {
    const { selectedTenantId } = useTenant();
    const [tenant, setTenant] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (selectedTenantId) {
            loadTenantDetails();
        } else {
            setLoading(false);
            setTenant(null);
        }
    }, [selectedTenantId]);

    const loadTenantDetails = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/tenants/${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setTenant(data.tenant);
            }
        } catch (err) {
            console.error("Failed to load tenant details:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSaving(true);
            const res = await fetch(`/api/tenants/${selectedTenantId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(tenant),
            });
            if (res.ok) {
                alert("✅ Settings saved successfully!");
            }
        } catch (err) {
            console.error("Save failed:", err);
            alert("❌ Failed to save settings");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="w-16 h-16 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin" />
            </div>
        );
    }

    if (!tenant) {
        return (
            <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="text-7xl mb-6 text-slate-200">⚙️</div>
                <h3 className="text-2xl font-black text-slate-300 uppercase tracking-tighter">No Store Selected</h3>
                <p className="text-slate-400 font-medium mt-2">Select a tenant to manage its basic configuration</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-700 pb-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="animate-in fade-in slide-in-from-left duration-700">
                    <h1 className="text-4xl font-800 text-[var(--admin-text-primary)] mb-2 tracking-tight">
                        General Settings
                    </h1>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-indigo-500" />
                        <p className="text-[10px] font-700 text-[var(--admin-text-muted)] uppercase tracking-widest leading-none">Primary store configuration</p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSave} className="space-y-8">
                {/* Store Profile */}
                <div className="bg-[var(--admin-bg-surface)] rounded-2xl p-8 border border-[var(--admin-border)] shadow-sm relative overflow-hidden group">
                    <h2 className="text-xs font-800 text-[var(--admin-text-primary)] mb-8 flex items-center gap-3 uppercase tracking-wider">
                        <span className="w-10 h-10 rounded-lg bg-[var(--admin-border)]/5 flex items-center justify-center border border-[var(--admin-border)] group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">🏪</span>
                        Store Information
                    </h2>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                            <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">Store Name</label>
                            <input
                                type="text"
                                value={tenant.name || ""}
                                onChange={(e) => setTenant({ ...tenant, name: e.target.value })}
                                className="w-full px-6 py-4 bg-[var(--admin-border)]/5 border border-[var(--admin-border)] rounded-xl focus:border-indigo-500 focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-600 text-sm text-[var(--admin-text-primary)] shadow-sm"
                                placeholder="e.g. My Awesome Shop"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">Store Slug (Permanent)</label>
                            <input
                                type="text"
                                value={tenant.slug || ""}
                                disabled
                                className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-xl font-600 text-sm text-slate-400 cursor-not-allowed opacity-60"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">Contact Email</label>
                            <input
                                type="email"
                                value={tenant.email || ""}
                                onChange={(e) => setTenant({ ...tenant, email: e.target.value })}
                                className="w-full px-6 py-4 bg-[var(--admin-border)]/5 border border-[var(--admin-border)] rounded-xl focus:border-indigo-500 focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-600 text-sm text-[var(--admin-text-primary)] shadow-sm"
                                placeholder="manager@shop.com"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">WhatsApp number (buyers order on this)</label>
                            <input
                                type="tel"
                                value={tenant.phone || ""}
                                onChange={(e) => setTenant({ ...tenant, phone: e.target.value })}
                                className="w-full px-6 py-4 bg-[var(--admin-border)]/5 border border-[var(--admin-border)] rounded-xl focus:border-indigo-500 focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-600 text-sm text-[var(--admin-text-primary)] shadow-sm"
                                placeholder="+91 98765 43210"
                            />
                        </div>
                        <div className="md:col-span-2 space-y-2 border-t border-slate-50 pt-8 mt-2">
                            <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">Custom Domain Settings</label>
                            <div className="relative">
                                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-lg opacity-40">🌐</span>
                                <input
                                    type="text"
                                    placeholder="e.g. shop.yourdomain.com"
                                    value={tenant.domain || ""}
                                    onChange={(e) => setTenant({ ...tenant, domain: e.target.value })}
                                    className="w-full pl-14 pr-6 py-4 bg-[var(--admin-border)]/5 border border-[var(--admin-border)] rounded-xl focus:border-indigo-500 focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-600 text-sm text-[var(--admin-text-primary)] shadow-sm uppercase tracking-wide"
                                />
                            </div>
                            <div className="mt-4 px-5 py-4 bg-indigo-50 border border-indigo-100 rounded-xl shadow-sm">
                                <p className="text-[10px] text-indigo-600 font-700 uppercase tracking-widest leading-relaxed">
                                    DNS SETUP: Point your A record to <span className="underline">76.76.21.21</span> or CNAME to <span className="underline">cname.yourplatform.com</span>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Localization */}
                <div className="bg-[var(--admin-bg-surface)] rounded-2xl p-8 border border-[var(--admin-border)] shadow-sm relative overflow-hidden group">
                    <h2 className="text-xs font-800 text-[var(--admin-text-primary)] mb-8 flex items-center gap-3 uppercase tracking-wider">
                        <span className="w-10 h-10 rounded-lg bg-[var(--admin-border)]/5 flex items-center justify-center border border-[var(--admin-border)] group-hover:bg-emerald-600 group-hover:text-white transition-all duration-300">🌍</span>
                        Localization
                    </h2>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                            <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">Store Currency</label>
                            <div className="relative">
                                <select
                                    value={tenant.currency || "INR"}
                                    onChange={(e) => setTenant({ ...tenant, currency: e.target.value })}
                                    className="w-full px-6 py-4 bg-[var(--admin-border)]/5 border border-[var(--admin-border)] rounded-xl focus:border-indigo-500 focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-700 text-xs uppercase tracking-widest text-[var(--admin-text-primary)] shadow-sm appearance-none"
                                >
                                    <option value="INR" className="bg-[var(--admin-bg-surface)] font-black">INR - Indian Rupee (₹)</option>
                                    <option value="USD" className="bg-[var(--admin-bg-surface)] font-black">USD - US Dollar ($)</option>
                                    <option value="EUR" className="bg-[var(--admin-bg-surface)] font-black">EUR - Euro (€)</option>
                                    <option value="GBP" className="bg-[var(--admin-bg-surface)] font-black">GBP - British Pound (£)</option>
                                </select>
                                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--admin-text-muted)]">▼</div>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest ml-1">Local Timezone</label>
                            <div className="relative">
                                <select
                                    value={tenant.timezone || "Asia/Kolkata"}
                                    onChange={(e) => setTenant({ ...tenant, timezone: e.target.value })}
                                    className="w-full px-6 py-4 bg-[var(--admin-border)]/5 border border-[var(--admin-border)] rounded-xl focus:border-indigo-500 focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-700 text-xs uppercase tracking-widest text-[var(--admin-text-primary)] shadow-sm appearance-none"
                                >
                                    <option value="Asia/Kolkata" className="bg-[var(--admin-bg-surface)] font-black">India (GMT+5:30)</option>
                                    <option value="UTC" className="bg-[var(--admin-bg-surface)] font-black">UTC (GMT+0)</option>
                                    <option value="America/New_York" className="bg-[var(--admin-bg-surface)] font-black">Eastern Time (NYC)</option>
                                </select>
                                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--admin-text-muted)]">▼</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-between p-6 bg-[var(--admin-bg-surface)] rounded-2xl border border-[var(--admin-border)] shadow-sm">
                    <button
                        type="button"
                        onClick={loadTenantDetails}
                        className="group flex items-center gap-2 px-6 py-3 text-[10px] font-800 text-[var(--admin-text-muted)] hover:text-[var(--admin-text-primary)] uppercase tracking-[0.2em] transition-all"
                    >
                        <span className="text-base group-hover:rotate-180 transition-transform duration-500">🔄</span>
                        Discard Changes
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="px-10 py-4 bg-indigo-600 text-white font-800 rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all text-[10px] uppercase tracking-widest disabled:opacity-50"
                    >
                        {saving ? (
                            <div className="flex items-center gap-3">
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Saving...
                            </div>
                        ) : (
                            <span className="flex items-center gap-2">
                                💾 Save Settings
                            </span>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
