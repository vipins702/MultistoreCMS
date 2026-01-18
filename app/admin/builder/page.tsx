"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";
import ThemeRenderer from "@/app/store/[slug]/ThemeRenderer";
import { showToast } from "@/components/ToastProvider";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function BuilderContent() {
    const { selectedTenantId, allTenants } = useTenant();
    const searchParams = useSearchParams();
    const pageId = searchParams.get("pageId");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeTab, setActiveTab] = useState("sections"); // sections, branding, settings
    const [selectedSectionIdx, setSelectedSectionIdx] = useState<number | null>(null);

    // Core state that mirrors the storefront config
    const [config, setConfig] = useState<any>({
        colors: {
            primary: "#000000",
            secondary: "#ffffff",
            accent: "#f5f5f5",
            text: "#000000"
        },
        fonts: {
            heading: "Jost",
            body: "Poppins"
        },
        sections: []
    });

    const tenant = allTenants.find(t => t.id === selectedTenantId);

    useEffect(() => {
        if (selectedTenantId) {
            loadConfig();
        }
    }, [selectedTenantId]);

    const loadConfig = async () => {
        try {
            setLoading(true);

            if (pageId) {
                // Load specific page config
                const res = await fetch(`/api/pages?tenantId=${selectedTenantId}`);
                if (res.ok) {
                    const data = await res.json();
                    const page = data.pages?.find((p: any) => p.id === pageId);
                    if (page) {
                        const rawContent = typeof page.content === 'string' ? JSON.parse(page.content || '{}') : (page.content || {});
                        const pageSections = rawContent.sections || [];

                        // For pages, we still want global colors/fonts
                        const themeRes = await fetch(`/api/themes/config?tenantId=${selectedTenantId}`);
                        const brandConfig = themeRes.ok ? (await themeRes.json()).config : {};

                        setConfig({
                            colors: brandConfig?.colors || config.colors,
                            fonts: brandConfig?.fonts || config.fonts,
                            sections: pageSections
                        });
                    }
                }
            } else {
                // Load global theme config
                const res = await fetch(`/api/themes?tenantId=${selectedTenantId}`);
                if (res.ok) {
                    const data = await res.json();
                    const active = data.themes?.find((t: any) => t.isActive);
                    if (active) {
                        const themeRes = await fetch(`/api/themes/config?tenantId=${selectedTenantId}`);
                        if (themeRes.ok) {
                            const themeData = await themeRes.json();
                            if (themeData.config) {
                                setConfig({
                                    ...themeData.config,
                                    sections: themeData.config.sections || []
                                });
                            } else {
                                const baseConfig = JSON.parse(active.configJson || '{}');
                                setConfig({
                                    ...baseConfig,
                                    sections: baseConfig.sections || []
                                });
                            }
                        }
                    }
                }
            }
        } catch (err) {
            console.error("Failed to load builder config:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);

            if (pageId) {
                // Save to Page table (this needs a new API or extended Page API)
                const res = await fetch(`/api/pages/${pageId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        content: JSON.stringify({ sections: config.sections })
                    })
                });
                if (res.ok) showToast('success', 'Page layout saved!');
            } else {
                const res = await fetch('/api/themes/config', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        tenantId: selectedTenantId,
                        config: config
                    })
                });

                if (res.ok) {
                    showToast('success', 'Store design deployed successfully!');
                } else {
                    throw new Error("Failed to save");
                }
            }
        } catch (err) {
            showToast('error', 'Critical: Sync failed');
        } finally {
            setSaving(false);
        }
    };

    const addSection = (type: string) => {
        const newSection = {
            id: `section-${Date.now()}`,
            type,
            enabled: true,
            settings: getInitialSettings(type)
        };
        setConfig({ ...config, sections: [...config.sections, newSection] });
        setSelectedSectionIdx(config.sections.length);
        showToast('success', `Added ${type} section`);
    };

    const removeSection = (idx: number) => {
        const newSections = config.sections.filter((_: any, i: number) => i !== idx);
        setConfig({ ...config, sections: newSections });
        setSelectedSectionIdx(null);
    };

    const moveSection = (idx: number, direction: 'up' | 'down') => {
        const newSections = [...config.sections];
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= newSections.length) return;
        [newSections[idx], newSections[targetIdx]] = [newSections[targetIdx], newSections[idx]];
        setConfig({ ...config, sections: newSections });
        setSelectedSectionIdx(targetIdx);
    };

    const getInitialSettings = (type: string) => {
        switch (type) {
            case 'hero': return { slides: [{ title: 'New Arrival', subtitle: 'Explore now', image: '' }] };
            case 'products': return { title: 'Featured Products', layout: 'grid', limit: 8 };
            case 'announcement': return { text: 'Welcome to our store!', backgroundColor: '#000000', textColor: '#ffffff' };
            case 'banner': return { title: 'Limited Offer', badge: 'Save 50%', image: '' };
            default: return {};
        }
    };

    const updateSection = (idx: number, updates: any) => {
        const newSections = [...config.sections];
        newSections[idx] = { ...newSections[idx], settings: { ...newSections[idx].settings, ...updates } };
        setConfig({ ...config, sections: newSections });
    };

    const toggleSection = (idx: number) => {
        const newSections = [...config.sections];
        newSections[idx].enabled = !newSections[idx].enabled;
        setConfig({ ...config, sections: newSections });
    };

    if (loading) return <BuilderLoading />;

    return (
        <div className="h-[calc(100vh-10rem)] flex overflow-hidden -m-12 bg-slate-950">
            {/* Left Sidebar: Control Panel */}
            <aside className="w-[400px] bg-white border-r border-slate-200 flex flex-col shadow-2xl z-20">
                <header className="p-8 border-b border-slate-100 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-black text-slate-900 tracking-tighter">Visual Builder</h2>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Sovereign Storefront Engine</p>
                    </div>
                    <button
                        onClick={handleSave}
                        disabled={saving}
                        className="btn-primary !px-6 !py-3 !text-[10px] !rounded-xl"
                    >
                        {saving ? "Syncing..." : "Deploy"}
                    </button>
                </header>

                {/* Tabs */}
                <div className="flex border-b border-slate-100">
                    {['sections', 'branding', 'settings'].map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 py-4 text-[10px] font-900 uppercase tracking-widest transition-all ${activeTab === tab ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/30' : 'text-slate-400 hover:bg-slate-50'}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto p-6 scroll-smooth custom-scrollbar">
                    {activeTab === 'sections' && (
                        <div className="space-y-6">
                            {/* Add Section Buttons */}
                            <div className="grid grid-cols-2 gap-3 mb-8">
                                {['hero', 'products', 'announcement', 'banner'].map(type => (
                                    <button
                                        key={type}
                                        onClick={() => addSection(type)}
                                        className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[10px] font-900 uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all flex items-center justify-center gap-2"
                                    >
                                        <span>➕</span> {type}
                                    </button>
                                ))}
                            </div>

                            <div className="space-y-4">
                                {(config?.sections || []).map((section: any, idx: number) => (
                                    <div key={section.id} className="space-y-3">
                                        <div
                                            onClick={() => setSelectedSectionIdx(selectedSectionIdx === idx ? null : idx)}
                                            className={`w-full p-5 rounded-2xl border-2 text-left transition-all flex items-center justify-between group cursor-pointer ${selectedSectionIdx === idx ? 'border-indigo-500 bg-indigo-50/50 shadow-lg' : 'border-slate-50 bg-white hover:border-slate-200 shadow-sm'}`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="flex flex-col gap-1 mr-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button onClick={(e) => { e.stopPropagation(); moveSection(idx, 'up'); }} className="text-[10px] hover:text-indigo-600">▲</button>
                                                    <button onClick={(e) => { e.stopPropagation(); moveSection(idx, 'down'); }} className="text-[10px] hover:text-indigo-600">▼</button>
                                                </div>
                                                <span className="text-xl grayscale group-hover:grayscale-0 transition-all">
                                                    {section.type === 'hero' ? '🎬' : section.type === 'header' ? '🔝' : section.type === 'footer' ? '🔚' : section.type === 'products' ? '📦' : '🧩'}
                                                </span>
                                                <div>
                                                    <p className="font-800 text-slate-800 text-sm tracking-tight">{section.type.charAt(0).toUpperCase() + section.type.slice(1)}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{section.settings?.title || section.settings?.text || 'System Section'}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); removeSection(idx); }}
                                                    className="opacity-0 group-hover:opacity-100 text-rose-500 hover:scale-110 transition-all text-sm"
                                                >
                                                    🗑️
                                                </button>
                                                <input
                                                    type="checkbox"
                                                    checked={section.enabled}
                                                    onChange={(e) => { e.stopPropagation(); toggleSection(idx); }}
                                                    className="w-5 h-5 rounded-md accent-indigo-500 transition-all cursor-pointer"
                                                />
                                            </div>
                                        </div>

                                        {/* Section Editor Controls */}
                                        {selectedSectionIdx === idx && (
                                            <div className="p-6 bg-slate-50 rounded-2xl border-2 border-indigo-100 animate-in fade-in slide-in-from-top-4 duration-300 space-y-6">
                                                {section.type === 'hero' && (
                                                    <>
                                                        <EditorInput label="Hero Title" value={section.settings.slides?.[0]?.title} onChange={(v: string) => {
                                                            const slides = [...section.settings.slides];
                                                            slides[0].title = v;
                                                            updateSection(idx, { slides });
                                                        }} />
                                                        <EditorInput label="Hero Subtitle" value={section.settings.slides?.[0]?.subtitle} onChange={(v: string) => {
                                                            const slides = [...section.settings.slides];
                                                            slides[0].subtitle = v;
                                                            updateSection(idx, { slides });
                                                        }} />
                                                        <EditorInput label="Image URL" value={section.settings.slides?.[0]?.image} onChange={(v: string) => {
                                                            const slides = [...section.settings.slides];
                                                            slides[0].image = v;
                                                            updateSection(idx, { slides });
                                                        }} />
                                                    </>
                                                )}
                                                {section.type === 'header' && (
                                                    <EditorInput label="Logo Text" value={section.settings.logoText} onChange={(v: string) => updateSection(idx, { logoText: v })} />
                                                )}
                                                {section.type === 'announcement' && (
                                                    <EditorInput label="Message" value={section.settings.text} onChange={(v: string) => updateSection(idx, { text: v })} />
                                                )}
                                                {section.type === 'banner' && (
                                                    <>
                                                        <EditorInput label="Banner Title" value={section.settings.title} onChange={(v: string) => updateSection(idx, { title: v })} />
                                                        <EditorInput label="Banner Highlight" value={section.settings.badge} onChange={(v: string) => updateSection(idx, { badge: v })} />
                                                    </>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'branding' && (
                        <div className="space-y-8">
                            <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-6">
                                <h3 className="text-xs font-900 text-slate-800 uppercase tracking-widest border-l-4 border-indigo-500 pl-4 mb-6">Color DNA</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <ColorPicker label="Primary" value={config.colors.primary} onChange={(v: string) => setConfig({ ...config, colors: { ...config.colors, primary: v } })} />
                                    <ColorPicker label="Secondary" value={config.colors.secondary} onChange={(v: string) => setConfig({ ...config, colors: { ...config.colors, secondary: v } })} />
                                    <ColorPicker label="Accent" value={config.colors.accent} onChange={(v: string) => setConfig({ ...config, colors: { ...config.colors, accent: v } })} />
                                    <ColorPicker label="Text" value={config.colors.text} onChange={(v: string) => setConfig({ ...config, colors: { ...config.colors, text: v } })} />
                                </div>
                            </div>

                            <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-6">
                                <h3 className="text-xs font-900 text-slate-800 uppercase tracking-widest border-l-4 border-emerald-500 pl-4 mb-6">Typography</h3>
                                <div className="space-y-4">
                                    <FontSelector label="Heading Font" value={config.fonts.heading} onChange={(v: string) => setConfig({ ...config, fonts: { ...config.fonts, heading: v } })} />
                                    <FontSelector label="Body Font" value={config.fonts.body} onChange={(v: string) => setConfig({ ...config, fonts: { ...config.fonts, body: v } })} />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </aside>

            {/* Right Side: Virtual Store Preview */}
            <main className="flex-1 bg-slate-900 p-10 overflow-hidden relative">
                <div className="absolute inset-0 pattern-bg opacity-10 pointer-events-none" />

                <div className="h-full bg-white rounded-[3rem] shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] overflow-y-auto custom-scrollbar relative">
                    <div className="sticky top-0 z-50 bg-slate-100 h-8 flex items-center justify-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-slate-300" />
                        <div className="w-16 h-1 rounded-full bg-slate-300" />
                        <div className="w-2 h-2 rounded-full bg-slate-300" />
                    </div>

                    <ThemeRenderer
                        tenant={tenant || { name: "Virtual Store" }}
                        theme={{ configJson: JSON.stringify(config) }}
                        products={[]}
                        categories={[]}
                        customConfig={config}
                    />

                    {(config?.sections || []).filter((s: any) => s.enabled).length === 0 && (
                        <div className="h-96 flex flex-col items-center justify-center text-center p-20">
                            <div className="text-6xl mb-6">🎭</div>
                            <h3 className="text-2xl font-black text-slate-300">Stage is Empty</h3>
                            <p className="text-slate-400 mt-2 font-medium">Enable some sections in the left panel to begin your broadcast.</p>
                        </div>
                    )}
                </div>

                <div className="absolute top-16 right-16 flex items-center gap-3 px-5 py-2.5 bg-rose-500 text-white rounded-full text-[10px] font-900 uppercase tracking-widest shadow-2xl animate-pulse">
                    <span className="w-2 h-2 bg-white rounded-full animate-ping" />
                    Live Virtual Preview
                </div>
            </main>
        </div>
    );
}

export default function VisualBuilderPage() {
    return (
        <Suspense fallback={<BuilderLoading />}>
            <BuilderContent />
        </Suspense>
    );
}

function EditorInput({ label, value, onChange }: any) {
    return (
        <div>
            <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">{label}</label>
            <input
                type="text"
                value={value || ""}
                onChange={(e) => onChange(e.target.value)}
                className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl font-800 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none transition-all"
            />
        </div>
    );
}

function ColorPicker({ label, value, onChange }: any) {
    return (
        <div className="flex flex-col gap-2">
            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</label>
            <div className="flex items-center gap-3 p-2 bg-slate-50 rounded-xl border border-slate-100 hover:border-indigo-200 transition-all">
                <input
                    type="color"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    className="w-8 h-8 rounded-lg overflow-hidden border-none p-0 bg-transparent cursor-pointer"
                />
                <span className="text-[10px] font-mono font-bold text-slate-500">{value?.toUpperCase()}</span>
            </div>
        </div>
    );
}

function FontSelector({ label, value, onChange }: any) {
    const fonts = ["Jost", "Poppins", "Outfit", "Inter", "Satoshi", "Plus Jakarta Sans"];
    return (
        <div>
            <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">{label}</label>
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-800 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none transition-all appearance-none"
            >
                {fonts.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
        </div>
    );
}

function BuilderLoading() {
    return (
        <div className="h-screen w-full flex items-center justify-center bg-slate-950">
            <div className="text-center">
                <div className="w-24 h-24 border-[8px] border-slate-800 border-t-indigo-500 rounded-full animate-spin mx-auto mb-10 shadow-2xl shadow-indigo-500/20" />
                <h2 className="text-4xl font-black text-white tracking-tight mb-2">Initializing Stage</h2>
                <p className="text-slate-500 font-900 uppercase text-[10px] tracking-[0.4em]">Calibrating Design Matrix...</p>
            </div>
        </div>
    );
}
