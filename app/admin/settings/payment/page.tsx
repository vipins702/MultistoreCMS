"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";

export default function PaymentSettingsPage() {
    const { selectedTenantId } = useTenant();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [paymentMethods, setPaymentMethods] = useState<any[]>([]);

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
                const methods = data.tenant.paymentMethods || [];
                // Ensure we have entries for stripe and cod if they don't exist
                const defaultMethods = [
                    { provider: 'stripe', isEnabled: false, apiKey: '', publicKey: '' },
                    { provider: 'cod', isEnabled: true, apiKey: '', publicKey: '' }
                ];

                const finalMethods = defaultMethods.map(dm => {
                    const existing = methods.find((m: any) => m.provider === dm.provider);
                    return existing ? existing : dm;
                });

                setPaymentMethods(finalMethods);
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
                body: JSON.stringify({ paymentMethods }),
            });

            if (res.ok) {
                alert("✅ Relational Payment settings saved!");
            }
        } catch (err) {
            console.error("Save failed:", err);
        } finally {
            setSaving(false);
        }
    };

    const updateMethod = (provider: string, updates: any) => {
        setPaymentMethods(prev => prev.map(m => m.provider === provider ? { ...m, ...updates } : m));
    };

    if (loading) {
        return <div className="flex items-center justify-center h-96"><div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" /></div>;
    }

    if (!selectedTenantId) {
        return (
            <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="text-7xl mb-6 text-slate-200">💳</div>
                <h3 className="text-2xl font-black text-slate-300 uppercase tracking-tighter">No Tenant Selected</h3>
                <p className="text-slate-400 font-medium mt-2">Select a store to manage payment gateways</p>
            </div>
        );
    }

    const stripe = paymentMethods.find(m => m.provider === 'stripe') || { isEnabled: false };
    const cod = paymentMethods.find(m => m.provider === 'cod') || { isEnabled: false };

    return (
        <div className="max-w-4xl mx-auto space-y-8 pb-12">
            <div>
                <h1 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">Payment Gateways</h1>
                <p className="text-slate-500 font-medium tracking-tight">Normalized SQL Data | Superior Reporting</p>
            </div>

            <div className="space-y-6">
                {/* Stripe */}
                <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/40 group">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-3xl shadow-lg ring-4 ring-indigo-50">
                                💳
                            </div>
                            <div>
                                <h3 className="text-xl font-900 text-slate-900 tracking-tight">Stripe</h3>
                                <p className="text-sm font-bold text-slate-400 uppercase tracking-tighter">Credit & Debit Cards</p>
                            </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer scale-125 mr-4">
                            <input
                                type="checkbox"
                                checked={stripe.isEnabled}
                                onChange={e => updateMethod('stripe', { isEnabled: e.target.checked })}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
                        </label>
                    </div>

                    {stripe.isEnabled && (
                        <div className="grid md:grid-cols-2 gap-6 pt-8 border-t border-slate-50">
                            <div className="space-y-2">
                                <label className="text-[10px] font-900 text-slate-400 uppercase tracking-widest ml-1">Publishable Key</label>
                                <input
                                    type="text"
                                    value={stripe.publicKey || ''}
                                    onChange={e => updateMethod('stripe', { publicKey: e.target.value })}
                                    placeholder="pk_live_..."
                                    className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-bold text-slate-900"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-[10px] font-900 text-slate-400 uppercase tracking-widest ml-1">Secret Key</label>
                                <input
                                    type="password"
                                    value={stripe.apiKey || ''}
                                    onChange={e => updateMethod('stripe', { apiKey: e.target.value })}
                                    placeholder="sk_live_..."
                                    className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-bold text-slate-900"
                                />
                            </div>
                        </div>
                    )}
                </div>

                {/* Cash on Delivery */}
                <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/40">
                    <div className="flex items-center justify-between mb-8">
                        <div className="flex items-center gap-6">
                            <div className="w-16 h-16 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl flex items-center justify-center text-3xl shadow-lg ring-4 ring-emerald-50">
                                💵
                            </div>
                            <div>
                                <h3 className="text-xl font-900 text-slate-900 tracking-tight">Manual / COD</h3>
                                <p className="text-sm font-bold text-slate-400 uppercase tracking-tighter">Cash on Delivery</p>
                            </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer scale-125 mr-4">
                            <input
                                type="checkbox"
                                checked={cod.isEnabled}
                                onChange={e => updateMethod('cod', { isEnabled: e.target.checked })}
                                className="sr-only peer"
                            />
                            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                        </label>
                    </div>

                    {cod.isEnabled && (
                        <div className="space-y-4 pt-8 border-t border-slate-50">
                            <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-6">
                                <p className="text-emerald-700 font-bold text-sm">
                                    Offline payments are active. Customers will be able to complete checkout without immediate payment. This is now stored in the `payment_methods` SQL table.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Save Button */}
                <div className="pt-6 flex justify-end">
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="px-12 py-5 bg-slate-900 text-white font-900 rounded-[1.5rem] shadow-2xl hover:bg-slate-800 transition-all flex items-center gap-3 disabled:opacity-50"
                    >
                        {saving ? "Deploying..." : <><span>🛡️</span> Secure Save Settings</>}
                    </button>
                </div>
            </div>
        </div>
    );
}
