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
        <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-1000 pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <h1 className="text-5xl font-black text-[var(--admin-text-primary)] mb-4 tracking-tighter uppercase italic leading-none">
                        Interface <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Singularity</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                        <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-60">Neural branding protocols active</p>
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
                            Synchronizing...
                        </div>
                    ) : (
                        <span className="relative z-10 flex items-center gap-3">
                            💾 Commit Interface
                        </span>
                    )}
                </button>
            </div>

            <div className="grid lg:grid-cols-2 gap-10">
                {/* Visual Settings */}
                <div className="space-y-10">
                    <div className="bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border border-[var(--admin-border)] shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-[var(--admin-primary)]/5 -mr-32 -mt-32 rounded-full blur-3xl pointer-events-none" />

                        <h3 className="text-xl font-black text-[var(--admin-text-primary)] mb-10 flex items-center gap-4 uppercase italic">
                            <span className="w-12 h-12 rounded-2xl bg-[var(--admin-border)]/20 flex items-center justify-center text-xl shadow-inner group-hover:bg-[var(--admin-primary)] group-hover:text-white transition-all duration-500">🎨</span>
                            Visual <span className="font-400 opacity-50">Dimensions</span>
                        </h3>

                        <div className="space-y-12">
                            {/* Theme Selection */}
                            <div>
                                <label className="block text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-6 ml-4 opacity-60 italic">Neural Profile Architecture</label>
                                <div className="grid grid-cols-2 gap-4">
                                    {['light', 'dark', 'obsidian', 'glass', 'antigravity'].map(t => (
                                        <button
                                            key={t}
                                            onClick={() => setConfig({ ...config, adminTheme: t })}
                                            className={`relative p-6 rounded-[2rem] border-2 transition-all text-left overflow-hidden group/btn ${config.adminTheme === t ? 'border-[var(--admin-primary)] bg-[var(--admin-primary)]/5' : 'border-[var(--admin-border)] bg-[var(--admin-border)]/5 hover:bg-[var(--admin-border)]/10'}`}
                                        >
                                            <p className={`text-[10px] font-black uppercase tracking-widest mb-3 italic ${config.adminTheme === t ? 'text-[var(--admin-primary)]' : 'text-[var(--admin-text-muted)] opacity-60'}`}>{t}</p>
                                            <div className={`h-1.5 rounded-full w-2/3 ${t === 'dark' ? 'bg-slate-800' :
                                                    t === 'obsidian' ? 'bg-black shadow-[0_0_10px_rgba(0,0,0,0.5)]' :
                                                        t === 'glass' ? 'bg-white/20 backdrop-blur-md' :
                                                            t === 'antigravity' ? 'bg-gradient-to-r from-[#6366f1] to-[#ec4899] shadow-[0_0_15px_rgba(99,102,241,0.5)]' :
                                                                'bg-white shadow-sm'
                                                }`} />
                                            {config.adminTheme === t && <div className="absolute top-4 right-4 text-[var(--admin-primary)] text-xs animate-pulse">●</div>}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Color Picker */}
                            <div className="border-t border-[var(--admin-border)] pt-10">
                                <label className="block text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-6 ml-4 opacity-60 italic">Core Chrominance Vector</label>
                                <div className="flex items-center gap-8">
                                    <div className="relative group/picker">
                                        <input
                                            type="color"
                                            value={config.adminPrimaryColor}
                                            onChange={(e) => setConfig({ ...config, adminPrimaryColor: e.target.value })}
                                            className="w-28 h-28 rounded-[2.5rem] border-4 border-[var(--admin-border)] cursor-pointer bg-transparent shadow-2xl transition-transform group-hover/picker:scale-105"
                                        />
                                        <div className="absolute inset-0 rounded-[2.5rem] pointer-events-none border border-white/10" />
                                    </div>
                                    <div className="flex-1 space-y-3">
                                        <input
                                            type="text"
                                            value={config.adminPrimaryColor}
                                            onChange={(e) => setConfig({ ...config, adminPrimaryColor: e.target.value })}
                                            className="w-full px-8 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl font-mono font-black text-xs uppercase tracking-widest text-[var(--admin-text-primary)] focus:outline-none focus:border-[var(--admin-primary)] italic shadow-inner"
                                            placeholder="#HEXCODE"
                                        />
                                        <p className="text-[9px] text-[var(--admin-text-muted)] font-black uppercase tracking-widest leading-relaxed ml-2 opacity-40">LED spectrum for active telemetry and prime directives.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Font Selection */}
                            <div className="border-t border-[var(--admin-border)] pt-10">
                                <label className="block text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-6 ml-4 opacity-60 italic">Lexical Matrix Style</label>
                                <div className="relative">
                                    <select
                                        value={config.adminFont}
                                        onChange={(e) => setConfig({ ...config, adminFont: e.target.value })}
                                        className="w-full px-8 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl font-black text-xs uppercase tracking-widest text-[var(--admin-text-primary)] focus:outline-none focus:border-[var(--admin-primary)] appearance-none shadow-inner italic"
                                    >
                                        <option value="Inter">Inter [Standard Protocol]</option>
                                        <option value="Outfit">Outfit [High-End Density]</option>
                                        <option value="Plus Jakarta Sans">Jakarta [Fluid Modernity]</option>
                                        <option value="Satoshi">Satoshi [Zero-Friction]</option>
                                    </select>
                                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-[var(--admin-text-muted)] opacity-50">▼</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Brand Presence */}
                <div className="space-y-10">
                    <div className="bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border border-[var(--admin-border)] shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 -mr-32 -mt-32 rounded-full blur-3xl pointer-events-none" />

                        <h3 className="text-xl font-black text-[var(--admin-text-primary)] mb-10 flex items-center gap-4 uppercase italic">
                            <span className="w-12 h-12 rounded-2xl bg-[var(--admin-border)]/20 flex items-center justify-center text-xl shadow-inner group-hover:bg-indigo-500 group-hover:text-white transition-all duration-500">🔱</span>
                            Authority <span className="font-400 opacity-50">Mark</span>
                        </h3>

                        <div className="space-y-10">
                            <div>
                                <label className="block text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-6 ml-4 opacity-60 italic">Prime Hologram Identity</label>
                                <div className="flex items-center gap-8">
                                    <div className="w-28 h-28 bg-[var(--admin-border)]/20 rounded-[2.5rem] border-4 border-dashed border-[var(--admin-border)] flex items-center justify-center text-5xl shadow-inner">
                                        <span className="filter grayscale group-hover:grayscale-0 transition-all duration-700">{config.adminLogo}</span>
                                    </div>
                                    <div className="flex-1 space-y-3">
                                        <input
                                            placeholder="Symbol or Glyph"
                                            value={config.adminLogo}
                                            onChange={(e) => setConfig({ ...config, adminLogo: e.target.value })}
                                            className="w-full px-8 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl font-black text-xs uppercase tracking-widest text-[var(--admin-text-primary)] focus:outline-none focus:border-[var(--admin-primary)] shadow-inner italic"
                                        />
                                        <p className="text-[9px] text-[var(--admin-text-muted)] font-black uppercase tracking-widest leading-relaxed ml-2 opacity-40">Primary visual sentinel for the system sidebar.</p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-10 bg-gradient-to-br from-indigo-900/40 to-purple-900/40 rounded-[2.5rem] border border-indigo-500/30 text-white relative overflow-hidden group/tip">
                                <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl group-hover/tip:scale-150 transition-transform duration-1000" />
                                <h4 className="text-xl font-black mb-4 tracking-tighter uppercase italic leading-none">Pro <span className="opacity-50">Intelligence</span></h4>
                                <p className="text-indigo-100 text-[11px] font-black uppercase tracking-widest leading-relaxed opacity-60 group-hover:opacity-100 transition-opacity italic">
                                    "Your interface reflects your operational mindset. Distinct visual profiles mitigate cognitive friction when managing multiple nodes."
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Live Preview / Simulation */}
                    <div className="bg-black/50 rounded-[4rem] border-4 border-[var(--admin-border)] p-4 overflow-hidden shadow-2xl relative group">
                        <div className="absolute inset-0 pattern-bg opacity-10" />
                        <div className="relative bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border border-[var(--admin-border)]">
                            <div className="flex items-center gap-5 mb-10">
                                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shadow-lg animate-pulse" style={{ backgroundColor: config.adminPrimaryColor + '30', border: `2px solid ${config.adminPrimaryColor}` }}>
                                    <span style={{ filter: config.adminTheme === 'dark' || config.adminTheme === 'obsidian' ? 'invert(0)' : 'invert(0)' }}>{config.adminLogo}</span>
                                </div>
                                <div className="h-4 w-32 bg-[var(--admin-border)]/30 rounded-full" />
                            </div>
                            <div className="space-y-4">
                                <div className="h-3 w-2/3 bg-[var(--admin-border)]/30 rounded-full" />
                                <div className="h-3 w-1/2 bg-[var(--admin-border)]/20 rounded-full" />
                                <div className="h-14 w-full mt-8 rounded-2xl flex items-center justify-center text-[8px] font-black uppercase tracking-[0.4em] italic shadow-inner" style={{ backgroundColor: config.adminPrimaryColor + '15', border: `1px solid ${config.adminPrimaryColor}40`, color: config.adminPrimaryColor }}>
                                    Interface Simulation Active
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
