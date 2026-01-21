"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";

export default function ShippingSettingsPage() {
    const { selectedTenantId } = useTenant();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [tenant, setTenant] = useState<any>(null);

    // Normalized Data State
    const [shippingConfig, setShippingConfig] = useState({ freeThreshold: 0, baseRate: 0 });
    const [shippingZones, setShippingZones] = useState<any[]>([]);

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
                if (data.tenant.shippingConfig) {
                    setShippingConfig(data.tenant.shippingConfig);
                }
                if (data.tenant.shippingZones) {
                    setShippingZones(data.tenant.shippingZones);
                } else {
                    // Fallback defaults if none exist
                    setShippingZones([
                        { name: "Domestic", countries: "IN", status: "active" },
                        { name: "International", countries: "US,GB,AE", status: "active" }
                    ]);
                }
            }
        } catch (err) {
            console.error("Failed to load settings:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const res = await fetch(`/api/tenants/${selectedTenantId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ shippingConfig, shippingZones }),
            });

            if (res.ok) {
                alert("✅ Relational Shipping settings saved to SQL!");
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
                <div className="text-7xl mb-6 text-slate-200">🚚</div>
                <h3 className="text-2xl font-black text-slate-300 uppercase tracking-tighter">No Tenant Selected</h3>
                <p className="text-slate-400 font-medium mt-2">Select a store to manage logistics & delivery</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-1000 pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <h1 className="text-5xl font-black text-[var(--admin-text-primary)] mb-4 tracking-tighter uppercase italic leading-none">
                        Logistics <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Grid</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                        <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-60">Global delivery vectors active</p>
                    </div>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="group relative px-10 py-5 bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] font-black rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-[11px] tracking-[0.3em] uppercase overflow-hidden italic shadow-indigo-500/10"
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    {saving ? (
                        <div className="flex items-center gap-3">
                            <div className="w-5 h-5 border-2 border-[var(--admin-bg-surface)]/30 border-t-[var(--admin-bg-surface)] rounded-full animate-spin" />
                            Calibrating...
                        </div>
                    ) : (
                        <span className="relative z-10 flex items-center gap-3">
                            💾 Commit Zones
                        </span>
                    )}
                </button>
            </div>

            <div className="space-y-6">
                {shippingZones.map((zone: any, idx: number) => (
                    <div key={idx} className="bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border border-[var(--admin-border)] shadow-2xl relative overflow-hidden group hover:border-[var(--admin-primary)]/50 transition-all duration-700">
                        <div className="absolute top-0 right-0 w-48 h-48 bg-[var(--admin-primary)]/5 -mr-24 -mt-24 rounded-full blur-3xl pointer-events-none group-hover:opacity-20 transition-opacity" />

                        <div className="flex items-center justify-between relative z-10">
                            <div className="flex items-center gap-8">
                                <div className="w-20 h-20 rounded-[2rem] bg-[var(--admin-border)]/20 text-[var(--admin-text-primary)] flex items-center justify-center text-3xl shadow-inner group-hover:scale-110 group-hover:rotate-6 transition-all duration-500 group-hover:bg-[var(--admin-primary)] group-hover:text-white">
                                    📍
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-[var(--admin-text-primary)] tracking-tighter uppercase italic leading-none mb-3">{zone.name}</h3>
                                    <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] opacity-40 italic">{zone.countries}</p>
                                </div>
                            </div>
                            <span className={`px-5 py-2 rounded-xl text-[9px] font-black uppercase tracking-[0.25em] italic border ${zone.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
                                {zone.status} Protocol
                            </span>
                        </div>
                    </div>
                ))}

                {/* Free Shipping Settings */}
                <div className="relative bg-black rounded-[4rem] p-4 border border-[var(--admin-border)] shadow-2xl overflow-hidden group">
                    <div className="absolute inset-0 pattern-bg opacity-10" />
                    <div className="relative bg-[#0a0a0a] rounded-[3.5rem] p-12 border border-white/5">
                        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full -mr-48 -mt-48 blur-[80px] pointer-events-none" />

                        <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-12">
                            <div>
                                <h3 className="text-3xl font-black text-white mb-4 tracking-tighter uppercase italic leading-none">Threshold <span className="text-emerald-500 font-400 opacity-50">Zero</span></h3>
                                <p className="text-[10px] text-white/40 font-black uppercase tracking-[0.3em] italic leading-loose">Automated logistics waiver for high-volume transactions. Synchronized with SQL matrix.</p>
                            </div>
                            <div className="flex items-center gap-4 bg-white/5 p-3 rounded-[2.5rem] border border-white/10 shadow-2xl backdrop-blur-xl">
                                <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-white text-xl font-black">
                                    {tenant?.currency === 'INR' ? '₹' : '$'}
                                </div>
                                <input
                                    type="number"
                                    value={shippingConfig.freeThreshold}
                                    onChange={e => setShippingConfig({ ...shippingConfig, freeThreshold: parseFloat(e.target.value) })}
                                    className="bg-transparent border-none focus:ring-0 text-white font-black w-32 placeholder:text-white/20 text-4xl tracking-tighter italic"
                                />
                                <button
                                    onClick={handleSave}
                                    className="px-10 py-5 bg-white text-black font-black rounded-2xl hover:scale-105 active:scale-95 transition-all uppercase tracking-widest text-[11px] italic"
                                >
                                    Activate
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Logic Metadata */}
            <div className="grid md:grid-cols-2 gap-8 mt-12">
                <div className="p-10 bg-[var(--admin-bg-surface)] rounded-[3rem] border border-[var(--admin-border)] flex flex-col gap-4">
                    <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-40 italic">Logistics Registry</p>
                    <p className="text-[11px] font-black text-[var(--admin-text-primary)] uppercase tracking-widest leading-relaxed italic opacity-80">
                        Shipping zones are mapped to ISO-3166 alpha codes for maximum geopolitical precision. All configuration is stored within the `shipping_zones` SQL relation.
                    </p>
                </div>
                <div className="p-10 bg-indigo-500/5 rounded-[3rem] border border-indigo-500/10 flex items-center justify-center">
                    <p className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.4em] text-center italic leading-loose">
                        Real-time delivery cost calculation engine <br />
                        <span className="text-indigo-500 opacity-100">Synchronized with Edge-Protocols</span>
                    </p>
                </div>
            </div>
        </div>
    );
}
