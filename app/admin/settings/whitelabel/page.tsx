"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";

export default function WhitelabelSettingsPage() {
    const { selectedTenantId, allTenants, setAllTenants } = useTenant();
    const tenant = allTenants.find(t => t.id === selectedTenantId);

    const [saving, setSaving] = useState(false);
    const [config, setConfig] = useState({
        adminTheme: tenant?.adminTheme || "light",
        adminPrimaryColor: tenant?.adminPrimaryColor || "#6366f1",
        adminFont: tenant?.adminFont || "Inter",
        adminLogo: tenant?.adminLogo || "💎"
    });

    useEffect(() => {
        if (tenant) {
            setConfig({
                adminTheme: tenant.adminTheme || "light",
                adminPrimaryColor: tenant.adminPrimaryColor || "#6366f1",
                adminFont: tenant.adminFont || "Inter",
                adminLogo: tenant.adminLogo || "💎"
            });
        }
    }, [tenant]);

    const handleSave = async () => {
        try {
            setSaving(true);
            const res = await fetch(`/api/tenants/${selectedTenantId}/branding`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(config)
            });

            if (res.ok) {
                const data = await res.json();
                // Update local context
                const updatedTenants = allTenants.map(t =>
                    t.id === selectedTenantId ? { ...t, ...config } : t
                );
                setAllTenants(updatedTenants);
                alert("✅ CMS Branding updated successfully! Reloading to apply changes...");
                window.location.reload();
            }
        } catch (err) {
            console.error("Failed to save branding:", err);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto space-y-12">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-5xl font-black text-slate-900 tracking-tighter">CMS Whitelabeling</h1>
                    <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.3em] mt-2">Personalize your Command Center experience</p>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="btn-primary"
                >
                    {saving ? "Deploying..." : "💾 Save Interface Config"}
                </button>
            </div>

            <div className="grid lg:grid-cols-2 gap-10">
                {/* Visual Settings */}
                <div className="space-y-8">
                    <div className="bg-white rounded-[3rem] p-12 border border-slate-100 shadow-xl shadow-slate-200/50">
                        <h3 className="text-2xl font-black text-slate-900 mb-10 flex items-center gap-4">
                            <span className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-xl">🎨</span>
                            Interface Aesthetics
                        </h3>

                        <div className="space-y-10">
                            {/* Theme Selection */}
                            <div>
                                <label className="block text-[11px] font-900 text-slate-400 uppercase tracking-widest mb-6">Dashboard Profile Theme</label>
                                <div className="grid grid-cols-2 gap-4">
                                    {['light', 'dark', 'obsidian', 'glass'].map(t => (
                                        <button
                                            key={t}
                                            onClick={() => setConfig({ ...config, adminTheme: t })}
                                            className={`p-6 rounded-3xl border-4 transition-all text-left group ${config.adminTheme === t ? 'border-indigo-500 bg-indigo-50/30' : 'border-slate-50 bg-slate-50/50 hover:bg-slate-50 font-bold text-slate-400'}`}
                                        >
                                            <p className={`text-sm font-900 uppercase tracking-wider mb-2 ${config.adminTheme === t ? 'text-indigo-600' : ''}`}>{t}</p>
                                            <div className={`h-2 rounded-full w-2/3 ${t === 'dark' ? 'bg-slate-800' : t === 'obsidian' ? 'bg-black' : t === 'glass' ? 'bg-white shadow-lg' : 'bg-white'}`} />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Color Picker */}
                            <div>
                                <label className="block text-[11px] font-900 text-slate-400 uppercase tracking-widest mb-4">Core Brand Color (Primary)</label>
                                <div className="flex items-center gap-6">
                                    <input
                                        type="color"
                                        value={config.adminPrimaryColor}
                                        onChange={(e) => setConfig({ ...config, adminPrimaryColor: e.target.value })}
                                        className="w-24 h-24 rounded-[2rem] border-none cursor-pointer bg-transparent"
                                    />
                                    <div className="flex-1">
                                        <input
                                            type="text"
                                            value={config.adminPrimaryColor}
                                            onChange={(e) => setConfig({ ...config, adminPrimaryColor: e.target.value })}
                                            className="w-full px-8 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl font-mono font-black text-slate-600 focus:outline-none focus:border-indigo-500"
                                        />
                                        <p className="text-[10px] text-slate-400 font-bold mt-3">Used for active states, primary buttons, and accents.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Font Selection */}
                            <div>
                                <label className="block text-[11px] font-900 text-slate-400 uppercase tracking-widest mb-4">Command Typography</label>
                                <select
                                    value={config.adminFont}
                                    onChange={(e) => setConfig({ ...config, adminFont: e.target.value })}
                                    className="w-full px-8 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl font-black text-slate-600 focus:outline-none focus:border-indigo-500 appearance-none"
                                >
                                    <option value="Inter">Inter (Neo-Classic)</option>
                                    <option value="Outfit">Outfit (High-Tech)</option>
                                    <option value="Plus Jakarta Sans">Plus Jakarta (Modern)</option>
                                    <option value="Satoshi">Satoshi (Clean)</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Brand Presence */}
                <div className="space-y-8">
                    <div className="bg-white rounded-[3rem] p-12 border border-slate-100 shadow-xl shadow-slate-200/50">
                        <h3 className="text-2xl font-black text-slate-900 mb-10 flex items-center gap-4">
                            <span className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-xl">🔱</span>
                            Brand Presence
                        </h3>

                        <div className="space-y-8">
                            <div>
                                <label className="block text-[11px] font-900 text-slate-400 uppercase tracking-widest mb-4">Command Logo Hologram</label>
                                <div className="flex items-center gap-6">
                                    <div className="w-24 h-24 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 flex items-center justify-center text-5xl">
                                        {config.adminLogo}
                                    </div>
                                    <div className="flex-1">
                                        <input
                                            placeholder="Emoji or Unicode Icon"
                                            value={config.adminLogo}
                                            onChange={(e) => setConfig({ ...config, adminLogo: e.target.value })}
                                            className="w-full px-8 py-5 bg-slate-50 border-2 border-slate-100 rounded-3xl font-black text-slate-600 focus:outline-none focus:border-indigo-500"
                                        />
                                        <p className="text-[10px] text-slate-400 font-bold mt-3">Appears at the top of the sidebar. You can use Emojis or simple text.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 bg-indigo-900 rounded-3xl text-white relative overflow-hidden">
                                <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
                                <h4 className="text-xl font-black mb-2 tracking-tighter">Pro Tip: Whitelabeling</h4>
                                <p className="text-indigo-200 text-sm font-medium leading-relaxed italic">
                                    "Your dashboard is your cockpit. Setting a distinct theme helps you switch focus between different branch stores more effectively."
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Live Preview / Simulation */}
                    <div className="bg-slate-950 rounded-[3rem] border border-slate-800 p-2 overflow-hidden shadow-2xl">
                        <div className="bg-slate-900 rounded-[2.5rem] p-8">
                            <div className="flex items-center gap-4 mb-8">
                                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl" style={{ backgroundColor: config.adminPrimaryColor }}>
                                    {config.adminLogo}
                                </div>
                                <div className="h-4 w-32 bg-slate-800 rounded-full" />
                            </div>
                            <div className="space-y-3">
                                <div className="h-3 w-2/3 bg-slate-800 rounded-full" />
                                <div className="h-3 w-1/2 bg-slate-800 rounded-full opacity-50" />
                                <div className="h-10 w-full mt-6 rounded-2xl" style={{ backgroundColor: config.adminPrimaryColor + '30', border: `1px solid ${config.adminPrimaryColor}` }} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
