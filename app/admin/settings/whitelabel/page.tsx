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
                // Update local context
                const updatedTenants = allTenants.map(t =>
                    t.id === selectedTenantId ? { ...t, ...config } : t
                );
                setAllTenants(updatedTenants);
                alert("✅ CMS Branding updated successfully!");
                window.location.reload();
            }
        } catch (err) {
            console.error("Failed to save branding:", err);
        } finally {
            setSaving(false);
        }
    };

    // Guard: Only require selectedTenantId
    if (!selectedTenantId) {
        return (
            <div className="max-w-4xl mx-auto py-20 text-center">
                <div className="text-7xl mb-8 opacity-30">💎</div>
                <h2 className="text-3xl font-bold text-slate-900 mb-4">
                    Interface Pending
                </h2>
                <p className="text-sm text-slate-500">
                    Please select a tenant from the header dropdown to configure CMS branding.
                </p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-12 pb-20 p-8 bg-white dark:bg-slate-900 rounded-3xl min-h-[500px] border-2 border-indigo-100 dark:border-slate-800">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 border-b border-slate-100 dark:border-slate-800 pb-10">
                <div>
                    <h1 className="text-5xl font-black text-slate-900 dark:text-white mb-4 tracking-tighter uppercase italic">
                        Interface <span className="text-indigo-500 opacity-50">Singularity</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest opacity-80">Neural branding protocols active</p>
                    </div>
                </div>
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="px-10 py-5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-xl transition-all transform hover:scale-105 active:scale-95 text-[11px] tracking-widest uppercase italic"
                >
                    {saving ? "Synchronizing..." : "Commit Interface"}
                </button>
            </div>

            <div className="grid lg:grid-cols-2 gap-10">
                {/* Visual Settings */}
                <div className="space-y-10">
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] p-10 border border-slate-200 dark:border-slate-700 shadow-sm">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-10 flex items-center gap-4 uppercase italic">
                            <span className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-slate-800 flex items-center justify-center text-xl">🎨</span>
                            Visual Dimensions
                        </h3>

                        <div className="space-y-12">
                            {/* Theme Selection */}
                            <div>
                                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-6 ml-4">Theme Selection</label>
                                <div className="grid grid-cols-2 gap-4">
                                    {['light', 'dark', 'obsidian', 'glass', 'antigravity'].map(t => (
                                        <button
                                            key={t}
                                            type="button"
                                            onClick={() => setConfig({ ...config, adminTheme: t })}
                                            className={`p-6 rounded-2xl border-2 transition-all text-left ${config.adminTheme === t ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/10' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-300'}`}
                                        >
                                            <p className={`text-[10px] font-bold uppercase tracking-widest ${config.adminTheme === t ? 'text-indigo-600' : 'text-slate-400'}`}>{t}</p>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Color Picker Section */}
                            <div className="border-t border-slate-200 dark:border-slate-700 pt-10">
                                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-6 ml-4">Primary Color</label>
                                <div className="flex items-center gap-8">
                                    <input
                                        id="adminPrimaryColor"
                                        name="adminPrimaryColor"
                                        type="color"
                                        value={config.adminPrimaryColor}
                                        onChange={(e) => setConfig({ ...config, adminPrimaryColor: e.target.value })}
                                        className="w-20 h-20 rounded-2xl border-2 border-slate-200 dark:border-slate-700 cursor-pointer p-1 bg-white dark:bg-slate-900"
                                    />
                                    <div className="flex-1">
                                        <input
                                            id="adminPrimaryColorInput"
                                            name="adminPrimaryColorInput"
                                            type="text"
                                            value={config.adminPrimaryColor}
                                            onChange={(e) => setConfig({ ...config, adminPrimaryColor: e.target.value })}
                                            className="w-full px-6 py-4 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-xl font-mono text-xs uppercase tracking-widest text-slate-900 dark:text-white"
                                            placeholder="#6366f1"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Font Selection */}
                            <div className="border-t border-slate-200 dark:border-slate-700 pt-10">
                                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-6 ml-4">Typography Meta</label>
                                <select
                                    id="adminFont"
                                    name="adminFont"
                                    value={config.adminFont}
                                    onChange={(e) => setConfig({ ...config, adminFont: e.target.value })}
                                    className="w-full px-6 py-4 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs uppercase tracking-widest text-slate-900 dark:text-white outline-none"
                                >
                                    <option value="Inter">Inter [Standard]</option>
                                    <option value="Outfit">Outfit [Modern]</option>
                                    <option value="Satoshi">Satoshi [Minimal]</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Brand Presence */}
                <div className="space-y-10">
                    <div className="bg-slate-50 dark:bg-slate-800/50 rounded-[2rem] p-10 border border-slate-200 dark:border-slate-700 shadow-sm">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-10 flex items-center gap-4 uppercase italic">
                            <span className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-slate-800 flex items-center justify-center text-xl">🔱</span>
                            Authority Mark
                        </h3>

                        <div className="space-y-10">
                            <div>
                                <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest mb-6 ml-4">System Glyph</label>
                                <div className="flex items-center gap-8">
                                    <div className="w-20 h-20 bg-white dark:bg-slate-900 rounded-2xl border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center text-4xl">
                                        {config.adminLogo}
                                    </div>
                                    <input
                                        id="adminLogo"
                                        name="adminLogo"
                                        placeholder="Symbol or Glyph"
                                        value={config.adminLogo}
                                        onChange={(e) => setConfig({ ...config, adminLogo: e.target.value })}
                                        className="flex-1 px-6 py-4 bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 rounded-xl font-bold text-xs uppercase tracking-widest text-slate-900 dark:text-white"
                                    />
                                </div>
                            </div>

                            <div className="p-8 bg-indigo-600 rounded-2xl text-white">
                                <h4 className="text-lg font-bold mb-2 uppercase italic">Admin Insight</h4>
                                <p className="text-indigo-100 text-[11px] font-bold uppercase tracking-widest leading-relaxed opacity-80 italic">
                                    Your system branding reflects your operational mindset. Distinct profiles help reduce cognitive load.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
