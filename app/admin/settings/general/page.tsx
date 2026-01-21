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
        <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-1000 pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-5xl font-black text-[var(--admin-text-primary)] mb-4 tracking-tighter uppercase italic leading-none">
                        Command <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Core</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-[var(--admin-primary)] animate-pulse shadow-[0_0_10px_var(--admin-primary)]" />
                        <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-60">Master configuration interface</p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSave} className="space-y-10">
                {/* Store Profile */}
                <div className="bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border border-[var(--admin-border)] shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--admin-primary)]/5 -mr-32 -mt-32 rounded-full blur-3xl pointer-events-none" />

                    <h2 className="text-xl font-black text-[var(--admin-text-primary)] mb-10 flex items-center gap-4 uppercase italic">
                        <span className="w-12 h-12 rounded-2xl bg-[var(--admin-border)]/20 flex items-center justify-center text-xl shadow-inner group-hover:bg-[var(--admin-primary)] group-hover:text-white transition-all duration-500">🆔</span>
                        Entity <span className="font-400 opacity-50">Foundation</span>
                    </h2>

                    <div className="grid md:grid-cols-2 gap-10">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] ml-4 opacity-60">Nexus Name</label>
                            <input
                                type="text"
                                value={tenant.name || ""}
                                onChange={(e) => setTenant({ ...tenant, name: e.target.value })}
                                className="w-full px-8 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-black text-xs uppercase tracking-widest text-[var(--admin-text-primary)] shadow-inner italic"
                                placeholder="Store Identity"
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] ml-4 opacity-60">Vector Slug (Permanent)</label>
                            <input
                                type="text"
                                value={tenant.slug || ""}
                                disabled
                                className="w-full px-8 py-5 bg-[var(--admin-border)]/5 border-2 border-[var(--admin-border)]/30 rounded-2xl font-black text-xs uppercase tracking-widest text-[var(--admin-text-muted)] cursor-not-allowed opacity-50 italic"
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] ml-4 opacity-60">Response Email</label>
                            <input
                                type="email"
                                value={tenant.email || ""}
                                onChange={(e) => setTenant({ ...tenant, email: e.target.value })}
                                className="w-full px-8 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-black text-xs uppercase tracking-widest text-[var(--admin-text-primary)] shadow-inner italic"
                                placeholder="communications@nexus.net"
                            />
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] ml-4 opacity-60">Telemetry Phone</label>
                            <input
                                type="tel"
                                value={tenant.phone || ""}
                                onChange={(e) => setTenant({ ...tenant, phone: e.target.value })}
                                className="w-full px-8 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-black text-xs uppercase tracking-widest text-[var(--admin-text-primary)] shadow-inner italic"
                                placeholder="+XX XXXXX XXXXX"
                            />
                        </div>
                        <div className="md:col-span-2 space-y-3 border-t border-[var(--admin-border)] pt-8 mt-4">
                            <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] ml-4 opacity-60">Neural Domain Redirect</label>
                            <div className="relative">
                                <span className="absolute left-8 top-1/2 -translate-y-1/2 text-xl filter grayscale opacity-40">🌐</span>
                                <input
                                    type="text"
                                    placeholder="e.g. protocol.nexus.com"
                                    value={tenant.domain || ""}
                                    onChange={(e) => setTenant({ ...tenant, domain: e.target.value })}
                                    className="w-full px-16 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-black text-xs uppercase tracking-[0.2em] text-[var(--admin-text-primary)] shadow-inner italic"
                                />
                            </div>
                            <div className="mt-4 px-6 py-4 bg-indigo-500/5 border border-indigo-500/20 rounded-2xl">
                                <p className="text-[9px] text-[var(--admin-text-muted)] font-black uppercase tracking-widest leading-relaxed">
                                    Point your A record to <span className="text-indigo-400">76.76.21.21</span> or CNAME to <span className="text-indigo-400">cname-nexus.vercel.app</span>
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Regional & Localization */}
                <div className="bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border border-[var(--admin-border)] shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 -mr-32 -mt-32 rounded-full blur-3xl pointer-events-none" />

                    <h2 className="text-xl font-black text-[var(--admin-text-primary)] mb-10 flex items-center gap-4 uppercase italic">
                        <span className="w-12 h-12 rounded-2xl bg-[var(--admin-border)]/20 flex items-center justify-center text-xl shadow-inner group-hover:bg-emerald-500 group-hover:text-white transition-all duration-500">🌍</span>
                        Regional <span className="font-400 opacity-50">Synchronization</span>
                    </h2>

                    <div className="grid md:grid-cols-2 gap-10">
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] ml-4 opacity-60">Primary Ledger Currency</label>
                            <div className="relative">
                                <select
                                    value={tenant.currency || "INR"}
                                    onChange={(e) => setTenant({ ...tenant, currency: e.target.value })}
                                    className="w-full px-8 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-black text-xs uppercase tracking-widest text-[var(--admin-text-primary)] shadow-inner appearance-none italic"
                                >
                                    <option value="INR">INR - Indian Rupee (₹)</option>
                                    <option value="USD">USD - US Dollar ($)</option>
                                    <option value="EUR">EUR - Euro (€)</option>
                                    <option value="GBP">GBP - British Pound (£)</option>
                                </select>
                                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--admin-text-muted)] opacity-50">▼</div>
                            </div>
                        </div>
                        <div className="space-y-3">
                            <label className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] ml-4 opacity-60">Temporal Zone</label>
                            <div className="relative">
                                <select
                                    value={tenant.timezone || "Asia/Kolkata"}
                                    onChange={(e) => setTenant({ ...tenant, timezone: e.target.value })}
                                    className="w-full px-8 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-black text-xs uppercase tracking-widest text-[var(--admin-text-primary)] shadow-inner appearance-none italic"
                                >
                                    <option value="Asia/Kolkata">India (GMT+5:30)</option>
                                    <option value="UTC">UTC (GMT+0)</option>
                                    <option value="America/New_York">Eastern Sector (NYC)</option>
                                </select>
                                <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--admin-text-muted)] opacity-50">▼</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Action Bar */}
                <div className="flex items-center justify-between p-8 bg-[var(--admin-border)]/10 rounded-[2.5rem] border border-[var(--admin-border)] backdrop-blur-xl">
                    <button
                        type="button"
                        onClick={loadTenantDetails}
                        className="group flex items-center gap-3 px-8 py-4 text-[10px] font-black text-[var(--admin-text-muted)] hover:text-[var(--admin-text-primary)] uppercase tracking-widest transition-all italic"
                    >
                        <span className="text-lg group-hover:rotate-180 transition-transform duration-500">🔄</span>
                        Restore Defaults
                    </button>
                    <button
                        type="submit"
                        disabled={saving}
                        className="group relative px-12 py-5 bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] font-black rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-[11px] tracking-[0.4em] uppercase overflow-hidden italic disabled:opacity-50"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        {saving ? (
                            <div className="flex items-center gap-4">
                                <div className="w-5 h-5 border-2 border-[var(--admin-bg-surface)]/30 border-t-[var(--admin-bg-surface)] rounded-full animate-spin" />
                                Transmitting...
                            </div>
                        ) : (
                            <span className="flex items-center gap-3">
                                💾 Commit Changes
                            </span>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
