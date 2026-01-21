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
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
            <div>
                <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">General Settings</h1>
                <p className="text-slate-500 font-medium tracking-tight">Configure your store's primary identity and regional formats</p>
            </div>

            <form onSubmit={handleSave} className="space-y-8">
                {/* Store Profile */}
                <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/40">
                    <h2 className="text-xl font-900 text-slate-800 mb-8 flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-500 flex items-center justify-center text-sm">🆔</span>
                        Store Identity
                    </h2>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                            <label className="text-xs font-800 text-slate-500 uppercase tracking-widest ml-1">Store Name</label>
                            <input
                                type="text"
                                value={tenant.name || ""}
                                onChange={(e) => setTenant({ ...tenant, name: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-bold text-slate-900"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-800 text-slate-500 uppercase tracking-widest ml-1">Store Slug (URL)</label>
                            <input
                                type="text"
                                value={tenant.slug || ""}
                                disabled
                                className="w-full px-6 py-4 bg-slate-100 border-2 border-slate-100 rounded-2xl font-bold text-slate-400 cursor-not-allowed"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-800 text-slate-500 uppercase tracking-widest ml-1">Support Email</label>
                            <input
                                type="email"
                                value={tenant.email || ""}
                                onChange={(e) => setTenant({ ...tenant, email: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-bold text-slate-900"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-800 text-slate-500 uppercase tracking-widest ml-1">Support Phone</label>
                            <input
                                type="tel"
                                value={tenant.phone || ""}
                                onChange={(e) => setTenant({ ...tenant, phone: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-bold text-slate-900"
                            />
                        </div>
                        <div className="md:col-span-2 space-y-2">
                            <label className="text-xs font-800 text-slate-500 uppercase tracking-widest ml-1">Custom Domain</label>
                            <div className="relative">
                                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400">🌐</span>
                                <input
                                    type="text"
                                    placeholder="e.g. www.mystore.com"
                                    value={tenant.domain || ""}
                                    onChange={(e) => setTenant({ ...tenant, domain: e.target.value })}
                                    className="w-full px-14 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-bold text-slate-900"
                                />
                            </div>
                            <p className="text-[10px] text-slate-400 font-bold mt-1 px-4"> Point your A record to <span className="text-indigo-500">76.76.21.21</span> (Vercel) or CNAME to <span className="text-indigo-500">cname.vercel-dns.com</span> </p>
                        </div>
                    </div>
                </div>

                {/* Regional & Localization */}
                <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/40">
                    <h2 className="text-xl font-900 text-slate-800 mb-8 flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-500 flex items-center justify-center text-sm">🌍</span>
                        Localization
                    </h2>

                    <div className="grid md:grid-cols-2 gap-8">
                        <div className="space-y-2">
                            <label className="text-xs font-800 text-slate-500 uppercase tracking-widest ml-1">Primary Currency</label>
                            <select
                                value={tenant.currency || "INR"}
                                onChange={(e) => setTenant({ ...tenant, currency: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-bold text-slate-900 appearance-none"
                            >
                                <option value="INR">INR - Indian Rupee (₹)</option>
                                <option value="USD">USD - US Dollar ($)</option>
                                <option value="EUR">EUR - Euro (€)</option>
                                <option value="GBP">GBP - British Pound (£)</option>
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-800 text-slate-500 uppercase tracking-widest ml-1">Timezone</label>
                            <select
                                value={tenant.timezone || "Asia/Kolkata"}
                                onChange={(e) => setTenant({ ...tenant, timezone: e.target.value })}
                                className="w-full px-6 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-bold text-slate-900 appearance-none"
                            >
                                <option value="Asia/Kolkata">India (GMT+5:30)</option>
                                <option value="UTC">UTC (GMT+0)</option>
                                <option value="America/New_York">Eastern Time (NYC)</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Action Bar */}
                <div className="flex items-center justify-between pt-4">
                    <button
                        type="button"
                        onClick={loadTenantDetails}
                        className="text-sm font-800 text-slate-400 hover:text-slate-600 transition-colors uppercase tracking-widest flex items-center gap-2"
                    >
                        <span>🔄</span> Reset Changes
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="btn-primary flex items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {saving ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Saving Engine...
                            </>
                        ) : (
                            <>
                                <span>💾</span> Update Settings
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
