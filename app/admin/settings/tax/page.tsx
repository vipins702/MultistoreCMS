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
                alert("Tax settings saved successfully");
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
            <div className="text-center py-24 bg-white rounded-2xl border border-slate-200 shadow-sm">
                <div className="text-7xl mb-6 opacity-20 grayscale">💰</div>
                <h3 className="text-xl font-800 text-slate-300 uppercase tracking-tight">No Tenant Selected</h3>
                <p className="text-slate-400 font-500 mt-2">Select a store to manage tax settings and regional compliance</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in duration-700 pb-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div className="animate-in fade-in slide-in-from-left duration-700">
                    <h1 className="text-4xl font-800 text-slate-900 mb-2 tracking-tight">
                        Tax & Compliance
                    </h1>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500" />
                        <p className="text-[10px] font-700 text-slate-400 uppercase tracking-widest leading-none">Regional tax rates & fiscal configuration</p>
                    </div>
                </div>
                <button
                    onClick={() => handleSave()}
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
                            Save Settings
                        </span>
                    )}
                </button>
            </div>

            {/* Tax Rates Table */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-[10px] uppercase tracking-wider font-800 text-slate-400">
                                <th className="px-8 py-6">Country / Region</th>
                                <th className="px-8 py-6">Tax Name</th>
                                <th className="px-8 py-6 text-center">Tax Rate (%)</th>
                                <th className="px-8 py-6 text-right">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {taxRates.map((rate: any, idx: number) => (
                                <tr key={idx} className="group hover:bg-slate-50 transition-colors duration-300">
                                    <td className="px-8 py-6">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-lg border border-slate-200 group-hover:bg-indigo-600 transition-all duration-300">🌎</div>
                                            <div>
                                                <p className="font-800 text-slate-700 text-xs uppercase tracking-tight leading-none mb-1.5">{rate.country}</p>
                                                <p className="text-[9px] text-slate-400 font-700 uppercase tracking-widest">ID: {rate.id?.substring(0, 8) || 'STORED'}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-8 py-6">
                                        <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-800 tracking-wider border border-indigo-100 uppercase">{rate.taxType}</span>
                                    </td>
                                    <td className="px-8 py-6 text-center">
                                        <span className="text-base font-800 text-slate-900 tracking-tight">{rate.rate}%</span>
                                    </td>
                                    <td className="px-8 py-6 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <div className={`w-1.5 h-1.5 rounded-full ${rate.isActive ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                                            <span className={`text-[10px] font-800 uppercase tracking-widest ${rate.isActive ? 'text-emerald-600' : 'text-slate-400'}`}>
                                                {rate.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Settings Cards */}
            <div className="grid md:grid-cols-2 gap-8">
                <div
                    className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm cursor-pointer group hover:border-indigo-200 transition-all duration-300"
                    onClick={() => handleSave({ taxIncluded: !taxIncluded })}
                >
                    <div className="flex items-center justify-between gap-6">
                        <div>
                            <h4 className="text-sm font-800 text-slate-900 tracking-wider uppercase leading-none mb-3">Tax-Inclusive Pricing</h4>
                            <p className="text-[10px] text-slate-400 font-700 uppercase tracking-widest">Prices on storefront already include tax</p>
                        </div>
                        <div className={`w-12 h-6 rounded-full relative p-1 transition-all duration-300 ${taxIncluded ? 'bg-indigo-600' : 'bg-slate-200'}`}>
                            <div className={`w-4 h-4 bg-white rounded-full shadow-md transition-all duration-300 transform ${taxIncluded ? 'translate-x-6' : 'translate-x-0'}`} />
                        </div>
                    </div>
                </div>

                <div className="bg-slate-50 rounded-2xl p-8 border border-slate-200 flex flex-col justify-center">
                    <p className="text-[10px] font-800 text-indigo-600 uppercase tracking-widest mb-2">Configuration Note</p>
                    <p className="text-xs text-slate-500 font-500 leading-relaxed uppercase tracking-tight">
                        Tax regulations are applied to orders based on the shipping destination. Tax settings are automatically calculated during checkout for all supported jurisdictions.
                    </p>
                </div>
            </div>
        </div>
    );
}
