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
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Logistics & Delivery</h1>
                    <p className="text-slate-500 font-medium tracking-tight">Normalized SQL Data | Robust Reporting</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-6 py-3 bg-indigo-600 text-white font-900 rounded-2xl shadow-xl hover:bg-indigo-500 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                    {saving ? "Saving..." : <><span>💾</span> Save All Zones</>}
                </button>
            </div>

            <div className="space-y-6">
                {shippingZones.map((zone: any, idx: number) => (
                    <div key={idx} className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/40 relative overflow-hidden group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="flex items-center gap-5">
                                <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-500 flex items-center justify-center text-2xl group-hover:rotate-6 transition-transform">
                                    📍
                                </div>
                                <div>
                                    <h3 className="text-lg font-900 text-slate-800 tracking-tight">{zone.name}</h3>
                                    <p className="text-xs font-700 text-slate-400 uppercase tracking-widest">{zone.countries}</p>
                                </div>
                            </div>
                            <span className={`px-3 py-1 rounded-lg text-[10px] font-900 uppercase tracking-widest ${zone.status === 'active' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
                                {zone.status}
                            </span>
                        </div>
                    </div>
                ))}

                {/* Free Shipping Settings */}
                <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 opacity-10 rounded-full -mr-32 -mt-32 blur-3xl" />
                    <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div>
                            <h3 className="text-xl font-900 mb-2 tracking-tight">Free Shipping Threshold</h3>
                            <p className="text-slate-400 font-medium text-sm tracking-tight">Stored in `shipping_configs` SQL table for cross-tenant reporting.</p>
                        </div>
                        <div className="flex items-center gap-4 bg-white/10 p-2 rounded-2xl border border-white/10">
                            <span className="pl-4 font-black">{tenant?.currency === 'INR' ? '₹' : '$'}</span>
                            <input
                                type="number"
                                value={shippingConfig.freeThreshold}
                                onChange={e => setShippingConfig({ ...shippingConfig, freeThreshold: parseFloat(e.target.value) })}
                                className="bg-transparent border-none focus:ring-0 text-white font-black w-24 placeholder:text-white/20 text-xl"
                            />
                            <button onClick={handleSave} className="px-6 py-2 bg-white text-slate-900 font-900 rounded-xl hover:bg-slate-100 transition-all">Set</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
