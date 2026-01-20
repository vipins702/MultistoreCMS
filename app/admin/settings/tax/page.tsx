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
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Tax & Compliance</h1>
                    <p className="text-slate-500 font-medium tracking-tight">Normalized SQL Data | Superior Reporting</p>
                </div>
                <button
                    onClick={() => handleSave()}
                    disabled={saving}
                    className="px-6 py-3 bg-indigo-600 text-white font-900 rounded-2xl shadow-xl hover:bg-indigo-500 transition-all disabled:opacity-50"
                >
                    {saving ? "Saving..." : "Save Compliance"}
                </button>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50">
                            <th className="px-8 py-6 text-xs font-800 text-slate-400 uppercase tracking-widest">Region</th>
                            <th className="px-8 py-6 text-xs font-800 text-slate-400 uppercase tracking-widest">Type</th>
                            <th className="px-8 py-6 text-xs font-800 text-slate-400 uppercase tracking-widest text-center">Rate (%)</th>
                            <th className="px-8 py-6 text-xs font-800 text-slate-400 uppercase tracking-widest text-right">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {taxRates.map((rate: any, idx: number) => (
                            <tr key={idx} className="group hover:bg-slate-50/50 transition-colors">
                                <td className="px-8 py-6">
                                    <p className="font-900 text-slate-800 text-sm tracking-tight">{rate.country}</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Reportable ID: {rate.id || 'new'}</p>
                                </td>
                                <td className="px-8 py-6">
                                    <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-900 tracking-widest border border-indigo-100 uppercase">{rate.taxType}</span>
                                </td>
                                <td className="px-8 py-6 text-center">
                                    <span className="font-black text-slate-900">{rate.rate}%</span>
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <span className={`text-[10px] font-900 uppercase tracking-widest ${rate.isActive ? 'text-emerald-500' : 'text-slate-300'}`}>
                                        {rate.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <div
                    className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-lg flex items-center justify-between cursor-pointer"
                    onClick={() => handleSave({ taxIncluded: !taxIncluded })}
                >
                    <div>
                        <h4 className="font-900 text-slate-800 tracking-tight">Include Tax in Prices</h4>
                        <p className="text-xs font-medium text-slate-400 tracking-tight">Stored as boolean column in `tenants` table.</p>
                    </div>
                    <div className={`w-12 h-6 rounded-full relative p-1 transition-colors ${taxIncluded ? 'bg-indigo-600' : 'bg-slate-200'}`}>
                        <div className={`w-4 h-4 bg-white rounded-full absolute shadow-sm transition-all ${taxIncluded ? 'right-1' : 'left-1'}`} />
                    </div>
                </div>
            </div>
        </div>
    );
}
