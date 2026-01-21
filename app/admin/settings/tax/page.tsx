"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";

export default function TaxSettingsPage() {
    const { selectedTenantId } = useTenant();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [tenant, setTenant] = useState<any>(null);
    const [taxRates, setTaxRates] = useState<any[]>([]);
    const [taxIncluded, setTaxIncluded] = useState(true);

    useEffect(() => {
        if (selectedTenantId) {
            loadSettings();
        }
    }, [selectedTenantId]);

    const loadSettings = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/tenants/${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setTenant(data.tenant);
                setTaxIncluded(data.tenant.taxIncluded !== undefined ? data.tenant.taxIncluded : true);
                if (data.tenant.taxRates && data.tenant.taxRates.length > 0) {
                    setTaxRates(data.tenant.taxRates);
                } else {
                    // Fallback defaults
                    setTaxRates([
                        { country: "India", taxType: "GST", rate: 18.0, isActive: true },
                        { country: "USA", taxType: "Sales Tax", rate: 7.5, isActive: true }
                    ]);
                }
            }
        } catch (err) {
            console.error("Failed to load settings:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (overrides = {}) => {
        try {
            setSaving(true);

            const payload = {
                taxRates,
                taxIncluded,
                ...overrides
            };

            const res = await fetch(`/api/tenants/${selectedTenantId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                alert("✅ Relational Tax settings saved to SQL!");
                const ov = overrides as any;
                if (ov.hasOwnProperty('taxIncluded')) {
                    setTaxIncluded(ov['taxIncluded']);
                }
            }
        } catch (err) {
            console.error("Save failed:", err);
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="flex items-center justify-center h-96"><div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>;
    }

    if (!selectedTenantId) {
        return (
            <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="text-7xl mb-6 text-slate-200">💰</div>
                <h3 className="text-2xl font-black text-slate-300 uppercase tracking-tighter">No Tenant Selected</h3>
                <p className="text-slate-400 font-medium mt-2">Select a store to manage fiscal & tax compliance</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-1000 pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <h1 className="text-5xl font-black text-[var(--admin-text-primary)] mb-4 tracking-tighter uppercase italic leading-none">
                        Fiscal <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Sentries</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                        <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-60">Tax & Compliance Matrix Synchronized</p>
                    </div>
                </div>
                <button
                    onClick={() => handleSave()}
                    disabled={saving}
                    className="group relative px-10 py-5 bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] font-black rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-[11px] tracking-[0.3em] uppercase overflow-hidden italic shadow-indigo-500/10"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    {saving ? (
                        <div className="flex items-center gap-3">
                            <div className="w-5 h-5 border-2 border-[var(--admin-bg-surface)]/30 border-t-[var(--admin-bg-surface)] rounded-full animate-spin" />
                            Transmitting...
                        </div>
                    ) : (
                        <span className="relative z-10 flex items-center gap-3">
                            🛡️ Commmit Compliance
                        </span>
                    )}
                </button>
            </div>

            {/* Tax Matrix Table */}
            <div className="bg-[var(--admin-bg-surface)] rounded-[3rem] border border-[var(--admin-border)] shadow-2xl overflow-hidden relative">
                <div className="absolute inset-0 pattern-bg opacity-5 pointer-events-none" />
                <div className="overflow-x-auto relative z-10">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-[var(--admin-border)]/10 text-[10px] uppercase tracking-[0.3em] font-black text-[var(--admin-text-muted)] italic">
                                <th className="px-10 py-8">Jurisdiction Region</th>
                                <th className="px-10 py-8">Ledger Type</th>
                                <th className="px-10 py-8 text-center">Vector Rate (%)</th>
                                <th className="px-10 py-8 text-right underline underline-offset-8 decoration-emerald-500/30">Pulse Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--admin-border)]">
                            {taxRates.map((rate: any, idx: number) => (
                                <tr key={idx} className="group hover:bg-[var(--admin-border)]/10 transition-all duration-300">
                                    <td className="px-10 py-8">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-[var(--admin-border)]/20 flex items-center justify-center grayscale group-hover:grayscale-0 transition-all duration-500 text-lg">🌎</div>
                                            <div>
                                                <p className="font-black text-[var(--admin-text-primary)] text-[13px] uppercase tracking-widest italic leading-none mb-1.5">{rate.country}</p>
                                                <p className="text-[9px] text-[var(--admin-text-muted)] font-black uppercase tracking-tighter opacity-40">Fiscal Object: {rate.id || 'SYNC_PENDING'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-10 py-8">
                                        <span className="px-4 py-1.5 bg-indigo-500/5 text-indigo-400 rounded-xl text-[9px] font-black tracking-[0.2em] border border-indigo-500/20 uppercase italic shadow-inner">{rate.taxType}</span>
                                    </td>
                                    <td className="px-10 py-8 text-center">
                                        <span className="text-lg font-black text-[var(--admin-text-primary)] tracking-tight">{rate.rate}%</span>
                                    </td>
                                    <td className="px-10 py-8 text-right">
                                        <div className="flex items-center justify-end gap-3">
                                            <div className={`w-2 h-2 rounded-full ${rate.isActive ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-rose-500 animate-pulse'}`} />
                                            <span className={`text-[9px] font-black uppercase tracking-[0.2em] italic ${rate.isActive ? 'text-emerald-500' : 'text-[var(--admin-text-muted)] opacity-40'}`}>
                                                {rate.isActive ? 'Operational' : 'Dormant'}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Logic Switches */}
            <div className="grid md:grid-cols-2 gap-8">
                <div
                    className="relative bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border border-[var(--admin-border)] shadow-2xl overflow-hidden cursor-pointer group hover:border-[var(--admin-primary)]/50 transition-all duration-700"
                    onClick={() => handleSave({ taxIncluded: !taxIncluded })}
                >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--admin-primary)]/5 -mr-16 -mt-16 rounded-full blur-3xl pointer-events-none group-hover:opacity-20 transition-opacity" />

                    <div className="relative z-10 flex items-center justify-between gap-6">
                        <div>
                            <h4 className="text-lg font-black text-[var(--admin-text-primary)] tracking-tight uppercase italic leading-none mb-3">Gross Ledger Ingress</h4>
                            <p className="text-[10px] font-black underline underline-offset-4 decoration-indigo-500/30 text-[var(--admin-text-muted)] uppercase tracking-widest opacity-40 italic">Include tax in primary pricing tokens</p>
                        </div>
                        <div className={`w-14 h-7 rounded-full relative p-1.5 transition-all duration-500 ${taxIncluded ? 'bg-[var(--admin-primary)]' : 'bg-[var(--admin-border)]'}`}>
                            <div className={`w-4 h-4 bg-white rounded-full shadow-2xl transition-all duration-500 transform ${taxIncluded ? 'translate-x-7' : 'translate-x-0'}`} />
                        </div>
                    </div>
                </div>

                <div className="bg-indigo-500/5 rounded-[3rem] p-10 border border-indigo-500/10 flex flex-col justify-center gap-2">
                    <p className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.3em] mb-2 italic">Neural Notification</p>
                    <p className="text-[11px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest leading-relaxed opacity-60 italic">
                        All fiscal adjustments are committed to the SQL matrix in real-time. Regional compliance is auto-synchronized with global clearing protocols.
                    </p>
                </div>
            </div>
        </div>
    );
}
