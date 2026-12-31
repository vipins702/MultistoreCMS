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
                    { provider: 'razorpay', isEnabled: false, apiKey: '', publicKey: '', config: '{}' },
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

            const data = await res.json().catch(() => ({}));
            if (res.ok) {
                if (data.tenant?.paymentMethods) {
                    setPaymentMethods(prev => prev.map(m => data.tenant.paymentMethods.find((s: any) => s.provider === m.provider) || m));
                }
                alert("✅ Payment settings saved. Secret keys are stored encrypted.");
            } else {
                alert(`Could not save: ${data.error || res.statusText}`);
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

    const razorpay = paymentMethods.find(m => m.provider === 'razorpay') || { isEnabled: false, config: '{}' };
    const razorpayConfig = (() => { try { return JSON.parse(razorpay.config || '{}'); } catch { return {}; } })();
    const updateRazorpayConfig = (updates: Record<string, string>) =>
        updateMethod('razorpay', { config: JSON.stringify({ ...razorpayConfig, ...updates }) });
    const webhookUrl = typeof window !== 'undefined' ? `${window.location.origin}/api/webhooks/razorpay/${selectedTenantId}` : '';
    const stripe = paymentMethods.find(m => m.provider === 'stripe') || { isEnabled: false };
    const cod = paymentMethods.find(m => m.provider === 'cod') || { isEnabled: false };

    return (
        <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-1000 pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <h1 className="text-5xl font-black text-[var(--admin-text-primary)] mb-4 tracking-tighter uppercase italic leading-none">
                        Financial <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Vault</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                        <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-60">Payment Protocols Active & Secure</p>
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
                            Authorizing...
                        </div>
                    ) : (
                        <span className="relative z-10 flex items-center gap-3">
                            🛡️ Commmit Gateway
                        </span>
                    )}
                </button>
            </div>

            <div className="grid grid-cols-1 gap-10">
                {/* Razorpay (UPI, cards, netbanking) */}
                <div className={`relative bg-[var(--admin-bg-surface)] rounded-[2rem] p-8 md:p-10 border transition-all duration-500 ${razorpay.isEnabled ? 'border-blue-500/50 shadow-2xl shadow-blue-500/10' : 'border-[var(--admin-border)]'}`}>
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="flex items-center gap-6">
                            <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl ${razorpay.isEnabled ? 'bg-blue-600 text-white' : 'bg-[var(--admin-border)]/20'}`}>📲</div>
                            <div>
                                <h3 className="text-xl font-bold text-[var(--admin-text-primary)] mb-1">Razorpay: UPI, cards, netbanking</h3>
                                <p className="text-sm text-[var(--admin-text-muted)]">Buyers pay by UPI apps, cards or netbanking. Money goes to your own Razorpay account.</p>
                            </div>
                        </div>
                        <div
                            onClick={() => updateMethod('razorpay', { isEnabled: !razorpay.isEnabled })}
                            className={`w-20 h-10 rounded-full relative p-1.5 transition-all duration-500 cursor-pointer shadow-inner flex-shrink-0 ${razorpay.isEnabled ? 'bg-blue-600' : 'bg-[var(--admin-border)]'}`}
                        >
                            <div className={`h-7 w-7 bg-white rounded-full shadow-2xl transition-all duration-500 transform ${razorpay.isEnabled ? 'translate-x-10' : 'translate-x-0'}`} />
                        </div>
                    </div>

                    {razorpay.isEnabled && (
                        <div className="pt-8 mt-8 border-t border-[var(--admin-border)] space-y-6">
                            <ol className="text-sm text-[var(--admin-text-muted)] list-decimal pl-5 space-y-1">
                                <li>In your Razorpay dashboard, open Account &amp; Settings, then API Keys, and generate a key.</li>
                                <li>Paste the Key ID and Key Secret below.</li>
                                <li>In Razorpay, open Webhooks, add the webhook URL below with the events payment.captured, order.paid and payment.failed, choose a secret, and paste the same secret here.</li>
                            </ol>
                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <label className="block text-xs font-semibold text-[var(--admin-text-muted)]">Key ID</label>
                                    <input
                                        type="text"
                                        value={razorpay.publicKey || ''}
                                        onChange={e => updateMethod('razorpay', { publicKey: e.target.value })}
                                        placeholder="rzp_live_..."
                                        className="w-full px-4 py-3 bg-[var(--admin-border)]/10 border border-[var(--admin-border)] rounded-xl font-mono text-sm text-[var(--admin-text-primary)] focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-semibold text-[var(--admin-text-muted)]">Key Secret</label>
                                    <input
                                        type="password"
                                        value={razorpay.apiKey || ''}
                                        onChange={e => updateMethod('razorpay', { apiKey: e.target.value })}
                                        placeholder={razorpay.hasApiKey ? 'Saved. Type a new one to replace it.' : 'Paste your key secret'}
                                        className="w-full px-4 py-3 bg-[var(--admin-border)]/10 border border-[var(--admin-border)] rounded-xl font-mono text-sm text-[var(--admin-text-primary)] focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-semibold text-[var(--admin-text-muted)]">Webhook secret</label>
                                    <input
                                        type="password"
                                        value={razorpayConfig.webhookSecret || ''}
                                        onChange={e => updateRazorpayConfig({ webhookSecret: e.target.value })}
                                        placeholder="The secret you chose in Razorpay"
                                        className="w-full px-4 py-3 bg-[var(--admin-border)]/10 border border-[var(--admin-border)] rounded-xl font-mono text-sm text-[var(--admin-text-primary)] focus:outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div className="space-y-2">
                                    <label className="block text-xs font-semibold text-[var(--admin-text-muted)]">Webhook URL (paste in Razorpay)</label>
                                    <div className="flex gap-2">
                                        <input readOnly value={webhookUrl} className="flex-1 min-w-0 px-4 py-3 bg-[var(--admin-border)]/10 border border-[var(--admin-border)] rounded-xl font-mono text-xs text-[var(--admin-text-primary)]" />
                                        <button
                                            type="button"
                                            onClick={() => navigator.clipboard?.writeText(webhookUrl)}
                                            className="px-4 py-3 rounded-xl border border-[var(--admin-border)] text-xs font-semibold text-[var(--admin-text-primary)] hover:bg-[var(--admin-border)]/20"
                                        >
                                            Copy
                                        </button>
                                    </div>
                                </div>
                            </div>
                            <p className="text-xs text-[var(--admin-text-muted)]">
                                Use test keys (rzp_test_...) first to try a payment, then switch to live keys once Razorpay approves your account.
                            </p>
                        </div>
                    )}
                </div>

                {/* Stripe Component */}
                <div className={`relative bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border transition-all duration-700 overflow-hidden group ${stripe.isEnabled ? 'border-indigo-500/50 shadow-indigo-500/10 shadow-2xl' : 'border-[var(--admin-border)] opacity-60 hover:opacity-100'}`}>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 -mr-32 -mt-32 rounded-full blur-3xl pointer-events-none group-hover:opacity-10 transition-opacity" />

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-10 relative z-10">
                        <div className="flex items-center gap-8">
                            <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center text-4xl shadow-2xl transition-all duration-500 ${stripe.isEnabled ? 'bg-indigo-600 text-white scale-110' : 'bg-[var(--admin-border)]/20 grayscale text-[var(--admin-text-muted)] shadow-inner'}`}>
                                <span className={stripe.isEnabled ? 'animate-pulse' : ''}>💳</span>
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-[var(--admin-text-primary)] tracking-tighter uppercase italic leading-none mb-3">Stripe Gateway</h3>
                                <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-40 italic">Global Credit & Debit Card Processing</p>
                            </div>
                        </div>

                        <div
                            onClick={() => updateMethod('stripe', { isEnabled: !stripe.isEnabled })}
                            className={`w-20 h-10 rounded-full relative p-1.5 transition-all duration-500 cursor-pointer shadow-inner ${stripe.isEnabled ? 'bg-indigo-600' : 'bg-[var(--admin-border)]'}`}
                        >
                            <div className={`h-7 w-7 bg-white rounded-full shadow-2xl transition-all duration-500 transform ${stripe.isEnabled ? 'translate-x-10' : 'translate-x-0'}`} />
                        </div>
                    </div>

                    <div className={`transition-all duration-700 overflow-hidden ${stripe.isEnabled ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'}`}>
                        <div className="grid md:grid-cols-2 gap-8 pt-10 border-t border-[var(--admin-border)]">
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.25em] ml-4 opacity-60 italic">Publishable Terminal Key</label>
                                <input
                                    type="text"
                                    value={stripe.publicKey || ''}
                                    onChange={e => updateMethod('stripe', { publicKey: e.target.value })}
                                    placeholder="pk_live_..."
                                    className="w-full px-8 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl font-mono font-black text-xs uppercase tracking-widest text-[var(--admin-text-primary)] focus:outline-none focus:border-indigo-500 italic shadow-inner"
                                />
                            </div>
                            <div className="space-y-3">
                                <label className="block text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.25em] ml-4 opacity-60 italic">Secret Encryption Key</label>
                                <input
                                    type="password"
                                    value={stripe.apiKey || ''}
                                    onChange={e => updateMethod('stripe', { apiKey: e.target.value })}
                                    placeholder="sk_live_..."
                                    className="w-full px-8 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl font-mono font-black text-xs uppercase tracking-widest text-[var(--admin-text-primary)] focus:outline-none focus:border-indigo-500 italic shadow-inner"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* COD Component */}
                <div className={`relative bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border transition-all duration-700 overflow-hidden group ${cod.isEnabled ? 'border-emerald-500/50 shadow-emerald-500/10 shadow-2xl' : 'border-[var(--admin-border)] opacity-60 hover:opacity-100'}`}>
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 -mr-32 -mt-32 rounded-full blur-3xl pointer-events-none group-hover:opacity-10 transition-opacity" />

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
                        <div className="flex items-center gap-8">
                            <div className={`w-20 h-20 rounded-[2rem] flex items-center justify-center text-4xl shadow-2xl transition-all duration-500 ${cod.isEnabled ? 'bg-emerald-600 text-white scale-110' : 'bg-[var(--admin-border)]/20 grayscale text-[var(--admin-text-muted)] shadow-inner'}`}>
                                <span className={cod.isEnabled ? 'animate-bounce' : ''}>💵</span>
                            </div>
                            <div>
                                <h3 className="text-2xl font-black text-[var(--admin-text-primary)] tracking-tighter uppercase italic leading-none mb-3">Direct Protocol</h3>
                                <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-40 italic">Cash on Delivery & Manual Transfers</p>
                            </div>
                        </div>

                        <div
                            onClick={() => updateMethod('cod', { isEnabled: !cod.isEnabled })}
                            className={`w-20 h-10 rounded-full relative p-1.5 transition-all duration-500 cursor-pointer shadow-inner ${cod.isEnabled ? 'bg-emerald-600' : 'bg-[var(--admin-border)]'}`}
                        >
                            <div className={`h-7 w-7 bg-white rounded-full shadow-2xl transition-all duration-500 transform ${cod.isEnabled ? 'translate-x-10' : 'translate-x-0'}`} />
                        </div>
                    </div>

                    <div className={`transition-all duration-700 overflow-hidden ${cod.isEnabled ? 'max-h-[200px] opacity-100' : 'max-h-0 opacity-0 pointer-events-none'}`}>
                        <div className="pt-10 mt-10 border-t border-[var(--admin-border)]">
                            <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-[2rem] p-8">
                                <p className="text-emerald-400 font-black text-[11px] uppercase tracking-widest leading-loose italic">
                                    Manual checkout vectors are initialized. Customers will bypass primary payment gateways. Ledger entries will be tagged as "Pending Field Collection".
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Security Notice */}
            <div className="bg-amber-500/5 border border-amber-500/10 rounded-[3rem] p-10 flex items-center gap-8 group hover:bg-amber-500/10 transition-colors">
                <div className="w-14 h-14 bg-amber-500/20 rounded-2xl flex items-center justify-center text-2xl group-hover:scale-110 transition-transform">⚠️</div>
                <div className="flex-1">
                    <p className="text-amber-500 font-black text-[10px] uppercase tracking-[0.3em] mb-2 italic">Security Protocol Alert</p>
                    <p className="text-[11px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest leading-relaxed opacity-60 italic">
                        Secret keys are encrypted before they are saved and are never shown again in full. To change a key, type the new one; leave the masked value to keep the saved key.
                    </p>
                </div>
            </div>
        </div>
    );
}
