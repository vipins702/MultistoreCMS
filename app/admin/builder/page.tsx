"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useTenant } from "@/contexts/TenantContext";
import ThemeRenderer from "@/app/store/[slug]/ThemeRenderer";
import { showToast } from "@/components/ToastProvider";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";

function BuilderContent() {
    const { selectedTenantId, allTenants } = useTenant();
    const searchParams = useSearchParams();
    const router = useRouter();
    const pageId = searchParams.get("pageId");
    const [availablePages, setAvailablePages] = useState<any[]>([]);

    const [menus, setMenus] = useState<any[]>([]);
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
            loadMenus();
            loadAvailablePages();
        }
    }, [selectedTenantId, pageId]);

    const loadAvailablePages = async () => {
        try {
            const res = await fetch(`/api/pages?tenantId=${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setAvailablePages(data.pages || []);
            }
        } catch (err) {
            console.error("Failed to load pages:", err);
        }
    };

    const loadMenus = async () => {
        try {
            const res = await fetch(`/api/navigation?tenantId=${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setMenus(data.menus || []);
            }
        } catch (err) {
            console.error("Failed to load menus:", err);
        }
    };

    const loadConfig = async () => {
        // Default values
        const defaultColors = { primary: "#000000", secondary: "#ffffff", accent: "#f5f5f5", text: "#000000" };
        const defaultFonts = { heading: "Jost", body: "Poppins" };

        try {
            setLoading(true);

            if (pageId) {
                // Load specific page directly by ID (ensures fresh data)
                const res = await fetch(`/api/pages/${pageId}`);
                if (res.ok) {
                    const data = await res.json();
                    const page = data.page;
                    if (page) {
                        const rawContent = typeof page.content === 'string' ? JSON.parse(page.content || '{}') : (page.content || {});

                        console.log('[Visual Builder] Loaded page content:', rawContent);

                        // Support both formats: 'sections' (Visual Builder) and 'elements' (DnD Builder)
                        let pageSections = rawContent.sections || [];

                        // If no sections but has elements (from DnD Builder), convert them
                        if (pageSections.length === 0 && rawContent.elements && rawContent.elements.length > 0) {
                            console.log('[Visual Builder] Converting elements to sections:', rawContent.elements);
                            pageSections = rawContent.elements.map((el: any) => ({
                                id: el.id,
                                type: el.type,
                                enabled: true,
                                settings: el.props || {}
                            }));
                        }

                        // For pages, we still want global colors/fonts
                        const themeRes = await fetch(`/api/themes/config?tenantId=${selectedTenantId}`);
                        const brandConfig = themeRes.ok ? (await themeRes.json()).config : {};

                        setConfig({
                            colors: { ...defaultColors, ...(brandConfig?.colors || {}) },
                            fonts: { ...defaultFonts, ...(brandConfig?.fonts || {}) },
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
                                    colors: { ...defaultColors, ...(themeData.config.colors || {}) },
                                    fonts: { ...defaultFonts, ...(themeData.config.fonts || {}) },
                                    sections: themeData.config.sections || []
                                });
                            } else {
                                const baseConfig = JSON.parse(active.configJson || '{}');
                                setConfig({
                                    colors: { ...defaultColors, ...(baseConfig.colors || {}) },
                                    fonts: { ...defaultFonts, ...(baseConfig.fonts || {}) },
                                    sections: baseConfig.sections || []
                                });
                            }
                        }
                    } else {
                        // No active theme, use defaults
                        setConfig({
                            colors: defaultColors,
                            fonts: defaultFonts,
                            sections: []
                        });
                    }
                }
            }
        } catch (err) {
            console.error("Failed to load builder config:", err);
            // On error, ensure we have valid config
            setConfig({
                colors: defaultColors,
                fonts: defaultFonts,
                sections: []
            });
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);

            if (pageId) {
                // Convert sections to elements format for DnD Builder compatibility
                const elements = config.sections.map((section: any) => ({
                    id: section.id,
                    type: section.type,
                    props: section.settings || {},
                    children: []
                }));

                // Save to Page table with dual format for cross-builder compatibility
                const res = await fetch(`/api/pages/${pageId}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        content: JSON.stringify({
                            sections: config.sections,  // Visual Builder native format
                            elements,                    // DnD Builder compatible format
                            version: 2,
                            builderType: 'visual',
                            updatedAt: new Date().toISOString()
                        })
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
                <header className="p-6 border-b border-slate-100 flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                        <h2 className="text-xl font-black text-slate-900 tracking-tighter">Visual Builder</h2>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Sovereign Storefront Engine</p>
                    </div>

                    {/* Page Selection Dropdown */}
                    <div className="flex items-center gap-3">
                        {availablePages.length > 0 && (
                            <select
                                value={pageId || ''}
                                onChange={(e) => {
                                    const newPageId = e.target.value;
                                    if (newPageId) {
                                        router.push(`/admin/builder?pageId=${newPageId}`);
                                    } else {
                                        router.push(`/admin/builder`);
                                    }
                                }}
                                className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 max-w-[140px] truncate"
                            >
                                <option value="">🌐 Global</option>
                                {availablePages.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        📄 {p.title}
                                    </option>
                                ))}
                            </select>
                        )}
                        <button
                            onClick={handleSave}
                            disabled={saving}
                            className="btn-primary !px-5 !py-2.5 !text-[10px] !rounded-xl"
                        >
                            {saving ? "Syncing..." : "Deploy"}
                        </button>
                    </div>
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
                                                    {section.type === 'hero' ? '🎬' : section.type === 'hero-banner' ? '🏥' : section.type === 'header' ? '🔝' : section.type === 'healthcare-header' ? '🏥' : section.type === 'footer' ? '🔚' : section.type === 'products' ? '📦' : section.type === 'healthcare-products' ? '💊' : section.type === 'testimonials' ? '⭐' : section.type === 'quote-form' ? '📝' : '🧩'}
                                                </span>
                                                <div>
                                                    <p className="font-800 text-slate-800 text-sm tracking-tight">{section.type.split('-').map((w: string) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</p>
                                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{section.settings?.title || section.settings?.logoText || section.settings?.text || 'Section'}</p>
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
                                                {/* LUXE Theme - Hero Slider */}
                                                {section.type === 'hero' && (
                                                    <>
                                                        <EditorInput label="Hero Title" value={section.settings.slides?.[0]?.title} onChange={(v: string) => {
                                                            const slides = [...(section.settings.slides || [{ title: '', subtitle: '', image: '' }])];
                                                            slides[0].title = v;
                                                            updateSection(idx, { slides });
                                                        }} />
                                                        <EditorInput label="Hero Subtitle" value={section.settings.slides?.[0]?.subtitle} onChange={(v: string) => {
                                                            const slides = [...(section.settings.slides || [{ title: '', subtitle: '', image: '' }])];
                                                            slides[0].subtitle = v;
                                                            updateSection(idx, { slides });
                                                        }} />
                                                        <ImageUploader
                                                            label="Hero Image"
                                                            value={section.settings.slides?.[0]?.image}
                                                            tenantId={selectedTenantId}
                                                            category="hero"
                                                            onChange={(v: string) => {
                                                                const slides = [...(section.settings.slides || [{ title: '', subtitle: '', image: '' }])];
                                                                slides[0].image = v;
                                                                updateSection(idx, { slides });
                                                            }}
                                                        />
                                                    </>
                                                )}

                                                {/* Healthcare Theme - Hero Banner */}
                                                {section.type === 'hero-banner' && (
                                                    <>
                                                        <EditorInput label="Badge Text" value={section.settings.badge} onChange={(v: string) => updateSection(idx, { badge: v })} />
                                                        <EditorInput label="Title" value={section.settings.title} onChange={(v: string) => updateSection(idx, { title: v })} />
                                                        <EditorInput label="Title Highlight (colored text)" value={section.settings.titleHighlight} onChange={(v: string) => updateSection(idx, { titleHighlight: v })} />
                                                        <EditorTextarea label="Subtitle/Description" value={section.settings.subtitle} onChange={(v: string) => updateSection(idx, { subtitle: v })} />
                                                        <ImageUploader
                                                            label="Background Image"
                                                            value={section.settings.backgroundImage}
                                                            tenantId={selectedTenantId}
                                                            category="hero"
                                                            onChange={(v: string) => updateSection(idx, { backgroundImage: v })}
                                                        />
                                                        {/* Overlay Opacity Control */}
                                                        <div>
                                                            <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">
                                                                Overlay Opacity: {Math.round((section.settings.overlayOpacity ?? 0.6) * 100)}%
                                                            </label>
                                                            <input
                                                                type="range"
                                                                min="0"
                                                                max="100"
                                                                value={(section.settings.overlayOpacity ?? 0.6) * 100}
                                                                onChange={(e) => updateSection(idx, { overlayOpacity: parseInt(e.target.value) / 100 })}
                                                                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                                                            />
                                                            <div className="flex justify-between text-[8px] text-slate-400 mt-1">
                                                                <span>0% (Image visible)</span>
                                                                <span>100% (Image hidden)</span>
                                                            </div>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <EditorInput label="Primary CTA Text" value={section.settings.primaryCta?.text} onChange={(v: string) => updateSection(idx, { primaryCta: { ...section.settings.primaryCta, text: v } })} />
                                                            <EditorInput label="Secondary CTA Text" value={section.settings.secondaryCta?.text} onChange={(v: string) => updateSection(idx, { secondaryCta: { ...section.settings.secondaryCta, text: v } })} />
                                                        </div>
                                                    </>
                                                )}

                                                {/* LUXE Header */}
                                                {section.type === 'header' && (
                                                    <div className="space-y-4">
                                                        <EditorInput label="Logo Text" value={section.settings.logoText} onChange={(v: string) => updateSection(idx, { logoText: v })} />
                                                        <MenuSelector
                                                            label="Navigation Menu"
                                                            value={section.settings.menuHandle}
                                                            menus={menus}
                                                            onChange={(v: string) => updateSection(idx, { menuHandle: v })}
                                                        />
                                                        {!section.settings.menuHandle && (
                                                            <div className="pt-4 border-t border-slate-200">
                                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Fallback Navigation Links</h4>
                                                                <NavLinksEditor
                                                                    links={section.settings.navLinks || []}
                                                                    onChange={(links: any[]) => updateSection(idx, { navLinks: links })}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* Healthcare Header */}
                                                {section.type === 'healthcare-header' && (
                                                    <div className="space-y-6">
                                                        <ImageUploader
                                                            label="Logo Image (Optional)"
                                                            value={section.settings.logoImage}
                                                            tenantId={selectedTenantId}
                                                            category="logos"
                                                            onChange={(v: string) => updateSection(idx, { logoImage: v })}
                                                        />
                                                        <EditorInput label="Logo Text" value={section.settings.logoText} onChange={(v: string) => updateSection(idx, { logoText: v })} />
                                                        <EditorInput label="Logo Subtext" value={section.settings.logoSubtext} onChange={(v: string) => updateSection(idx, { logoSubtext: v })} />
                                                        <EditorInput label="CTA Button Text" value={section.settings.ctaButton?.text} onChange={(v: string) => updateSection(idx, { ctaButton: { ...section.settings.ctaButton, text: v } })} />

                                                        <div className="pt-4 border-t border-slate-200">
                                                            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Navigation Links</h4>
                                                            <NavLinksEditor
                                                                links={section.settings.navLinks || []}
                                                                onChange={(links: any[]) => updateSection(idx, { navLinks: links })}
                                                            />
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Announcement Bar */}
                                                {section.type === 'announcement' && (
                                                    <EditorInput label="Message" value={section.settings.text} onChange={(v: string) => updateSection(idx, { text: v })} />
                                                )}

                                                {/* Top Info Bar */}
                                                {section.type === 'top-bar' && (
                                                    <>
                                                        <EditorInput label="Phone" value={section.settings.phone} onChange={(v: string) => updateSection(idx, { phone: v })} />
                                                        <EditorInput label="Email" value={section.settings.email} onChange={(v: string) => updateSection(idx, { email: v })} />
                                                        <EditorInput label="Export Text" value={section.settings.exportText} onChange={(v: string) => updateSection(idx, { exportText: v })} />
                                                    </>
                                                )}

                                                {/* Banner */}
                                                {section.type === 'banner' && (
                                                    <>
                                                        <EditorInput label="Banner Title" value={section.settings.title} onChange={(v: string) => updateSection(idx, { title: v })} />
                                                        <EditorInput label="Banner Highlight" value={section.settings.badge} onChange={(v: string) => updateSection(idx, { badge: v })} />
                                                        <ImageUploader
                                                            label="Banner Image"
                                                            value={section.settings.image}
                                                            tenantId={selectedTenantId}
                                                            category="banners"
                                                            onChange={(v: string) => updateSection(idx, { image: v })}
                                                        />
                                                    </>
                                                )}

                                                {/* Products Grid */}
                                                {(section.type === 'products' || section.type === 'healthcare-products') && (
                                                    <>
                                                        <EditorInput label="Section Title" value={section.settings.title} onChange={(v: string) => updateSection(idx, { title: v })} />
                                                        <EditorInput label="Badge Text" value={section.settings.badge} onChange={(v: string) => updateSection(idx, { badge: v })} />
                                                        <EditorInput label="Product Limit" value={section.settings.limit?.toString()} onChange={(v: string) => updateSection(idx, { limit: parseInt(v) || 8 })} />
                                                    </>
                                                )}

                                                {/* Category Cards */}
                                                {section.type === 'category-cards' && (
                                                    <>
                                                        <EditorInput label="Section Title" value={section.settings.title} onChange={(v: string) => updateSection(idx, { title: v })} />
                                                        <EditorInput label="Badge Text" value={section.settings.badge} onChange={(v: string) => updateSection(idx, { badge: v })} />
                                                        <EditorTextarea label="Subtitle" value={section.settings.subtitle} onChange={(v: string) => updateSection(idx, { subtitle: v })} />
                                                    </>
                                                )}

                                                {/* Why Choose Us */}
                                                {section.type === 'why-choose-us' && (
                                                    <>
                                                        <EditorInput label="Badge Text" value={section.settings.badge} onChange={(v: string) => updateSection(idx, { badge: v })} />
                                                        <EditorInput label="Section Title" value={section.settings.title} onChange={(v: string) => updateSection(idx, { title: v })} />
                                                        <EditorTextarea label="Description" value={section.settings.description} onChange={(v: string) => updateSection(idx, { description: v })} />
                                                        <div className="space-y-3">
                                                            <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">Section Images</label>
                                                            <div className="grid grid-cols-2 gap-3">
                                                                {[0, 1, 2, 3].map((imgIdx) => (
                                                                    <ImageUploader
                                                                        key={imgIdx}
                                                                        label={`Image ${imgIdx + 1}`}
                                                                        value={section.settings.images?.[imgIdx]}
                                                                        tenantId={selectedTenantId}
                                                                        category="sections"
                                                                        onChange={(v: string) => {
                                                                            const images = [...(section.settings.images || [])];
                                                                            images[imgIdx] = v;
                                                                            updateSection(idx, { images });
                                                                        }}
                                                                    />
                                                                ))}
                                                            </div>
                                                        </div>
                                                    </>
                                                )}

                                                {/* Quote Form */}
                                                {section.type === 'quote-form' && (
                                                    <>
                                                        <EditorInput label="Badge Text" value={section.settings.badge} onChange={(v: string) => updateSection(idx, { badge: v })} />
                                                        <EditorInput label="Form Title" value={section.settings.title} onChange={(v: string) => updateSection(idx, { title: v })} />
                                                        <EditorTextarea label="Subtitle" value={section.settings.subtitle} onChange={(v: string) => updateSection(idx, { subtitle: v })} />
                                                        <EditorInput label="Phone Number" value={section.settings.phone} onChange={(v: string) => updateSection(idx, { phone: v })} />
                                                    </>
                                                )}

                                                {/* Testimonials */}
                                                {section.type === 'testimonials' && (
                                                    <>
                                                        <EditorInput label="Badge Text" value={section.settings.badge} onChange={(v: string) => updateSection(idx, { badge: v })} />
                                                        <EditorInput label="Section Title" value={section.settings.title} onChange={(v: string) => updateSection(idx, { title: v })} />
                                                    </>
                                                )}

                                                {/* Footer */}
                                                {(section.type === 'footer' || section.type === 'healthcare-footer') && (
                                                    <div className="space-y-6">
                                                        <ImageUploader
                                                            label="Footer Logo"
                                                            value={section.settings.logoImage}
                                                            tenantId={selectedTenantId}
                                                            category="logos"
                                                            onChange={(v: string) => updateSection(idx, { logoImage: v })}
                                                        />
                                                        <EditorInput label="Logo Text" value={section.settings.logoText} onChange={(v: string) => updateSection(idx, { logoText: v })} />
                                                        <EditorInput label="Logo Subtext" value={section.settings.logoSubtext} onChange={(v: string) => updateSection(idx, { logoSubtext: v })} />
                                                        <EditorTextarea label="Description" value={section.settings.description} onChange={(v: string) => updateSection(idx, { description: v })} />
                                                        <EditorInput label="Copyright Text" value={section.settings.copyright} onChange={(v: string) => updateSection(idx, { copyright: v })} />

                                                        <div className="pt-4 border-t border-slate-200">
                                                            <MenuSelector
                                                                label="Footer Navigation Menu"
                                                                value={section.settings.menuHandle}
                                                                menus={menus}
                                                                onChange={(v: string) => updateSection(idx, { menuHandle: v })}
                                                            />
                                                        </div>

                                                        {!section.settings.menuHandle && (
                                                            <div className="pt-4 border-t border-slate-200">
                                                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Fallback Footer Columns</h4>
                                                                <FooterColumnsEditor
                                                                    columns={section.settings.columns || []}
                                                                    linkKey="links"
                                                                    titleKey="title"
                                                                    onChange={(cols: any[]) => updateSection(idx, { columns: cols })}
                                                                />
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {/* ============ DnD BUILDER ELEMENT TYPES ============ */}

                                                {/* Image Element (from DnD Builder) */}
                                                {section.type === 'image' && (
                                                    <>
                                                        <ImageUploader
                                                            label="Image"
                                                            value={section.settings.src}
                                                            tenantId={selectedTenantId}
                                                            category="pages"
                                                            onChange={(v: string) => updateSection(idx, { src: v })}
                                                        />
                                                        <EditorInput label="Alt Text" value={section.settings.alt} onChange={(v: string) => updateSection(idx, { alt: v })} />
                                                    </>
                                                )}

                                                {/* Heading Element (from DnD Builder) */}
                                                {section.type === 'heading' && (
                                                    <>
                                                        <EditorInput label="Text" value={section.settings.text} onChange={(v: string) => updateSection(idx, { text: v })} />
                                                        <div>
                                                            <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Level</label>
                                                            <select
                                                                value={section.settings.level || 'h2'}
                                                                onChange={(e) => updateSection(idx, { level: e.target.value })}
                                                                className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm"
                                                            >
                                                                <option value="h1">H1 - Main Title</option>
                                                                <option value="h2">H2 - Section Title</option>
                                                                <option value="h3">H3 - Subsection</option>
                                                                <option value="h4">H4 - Minor Title</option>
                                                            </select>
                                                        </div>
                                                    </>
                                                )}

                                                {/* Paragraph Element (from DnD Builder) */}
                                                {section.type === 'paragraph' && (
                                                    <EditorTextarea label="Text" value={section.settings.text} onChange={(v: string) => updateSection(idx, { text: v })} />
                                                )}

                                                {/* Button Element (from DnD Builder) */}
                                                {section.type === 'button' && (
                                                    <>
                                                        <EditorInput label="Button Text" value={section.settings.text} onChange={(v: string) => updateSection(idx, { text: v })} />
                                                        <EditorInput label="Link URL" value={section.settings.url} onChange={(v: string) => updateSection(idx, { url: v })} />
                                                    </>
                                                )}

                                                {/* Video Element (from DnD Builder) */}
                                                {section.type === 'video' && (
                                                    <EditorInput label="Video URL" value={section.settings.url} onChange={(v: string) => updateSection(idx, { url: v })} />
                                                )}

                                                {/* Spacer Element (from DnD Builder) */}
                                                {section.type === 'spacer' && (
                                                    <div>
                                                        <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Height (px)</label>
                                                        <input
                                                            type="number"
                                                            value={section.settings.height || 48}
                                                            onChange={(e) => updateSection(idx, { height: parseInt(e.target.value) || 48 })}
                                                            className="w-full px-4 py-2 border border-slate-200 rounded-lg text-sm"
                                                        />
                                                    </div>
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
                                    <ColorPicker label="Primary" value={config?.colors?.primary || "#000000"} onChange={(v: string) => setConfig({ ...config, colors: { ...(config?.colors || {}), primary: v } })} />
                                    <ColorPicker label="Secondary" value={config?.colors?.secondary || "#ffffff"} onChange={(v: string) => setConfig({ ...config, colors: { ...(config?.colors || {}), secondary: v } })} />
                                    <ColorPicker label="Accent" value={config?.colors?.accent || "#f5f5f5"} onChange={(v: string) => setConfig({ ...config, colors: { ...(config?.colors || {}), accent: v } })} />
                                    <ColorPicker label="Text" value={config?.colors?.text || "#000000"} onChange={(v: string) => setConfig({ ...config, colors: { ...(config?.colors || {}), text: v } })} />
                                </div>
                            </div>

                            <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-6">
                                <h3 className="text-xs font-900 text-slate-800 uppercase tracking-widest border-l-4 border-emerald-500 pl-4 mb-6">Typography</h3>
                                <div className="space-y-4">
                                    <FontSelector label="Heading Font" value={config?.fonts?.heading || "Jost"} onChange={(v: string) => setConfig({ ...config, fonts: { ...(config?.fonts || {}), heading: v } })} />
                                    <FontSelector label="Body Font" value={config?.fonts?.body || "Poppins"} onChange={(v: string) => setConfig({ ...config, fonts: { ...(config?.fonts || {}), body: v } })} />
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

function EditorTextarea({ label, value, onChange }: any) {
    return (
        <div>
            <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">{label}</label>
            <textarea
                rows={3}
                value={value || ""}
                onChange={(e) => onChange(e.target.value)}
                className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl font-800 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none transition-all resize-none"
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

function MenuSelector({ label, value, menus, onChange }: any) {
    return (
        <div>
            <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">{label}</label>
            <select
                value={value || ""}
                onChange={(e) => onChange(e.target.value)}
                className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-800 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none transition-all appearance-none"
            >
                <option value="">Select a Menu...</option>
                {menus.map((m: any) => (
                    <option key={m.id} value={m.handle}>{m.name} ({m.handle})</option>
                ))}
            </select>
            <p className="mt-1 text-[8px] text-slate-400 font-bold uppercase tracking-widest">
                Create menus in the <Link href="/admin/navigation" className="text-indigo-500 hover:underline">Navigation Management</Link> page.
            </p>
        </div>
    );
}

function NavLinksEditor({ links, onChange }: { links: any[], onChange: (links: any[]) => void }) {
    const addLink = () => {
        onChange([...links, { label: "New Link", href: "/" }]);
    };

    const removeLink = (idx: number) => {
        onChange(links.filter((_, i) => i !== idx));
    };

    const updateLink = (idx: number, updates: any) => {
        const newLinks = [...links];
        newLinks[idx] = { ...newLinks[idx], ...updates };
        onChange(newLinks);
    };

    return (
        <div className="space-y-4">
            {links.map((link, idx) => (
                <div key={idx} className="flex gap-2 items-start p-3 bg-white rounded-xl border border-slate-100 shadow-sm relative group">
                    <div className="flex-1 space-y-2">
                        <input
                            placeholder="Label"
                            value={link.label}
                            onChange={e => updateLink(idx, { label: e.target.value })}
                            className="w-full px-3 py-2 bg-slate-50 text-[10px] font-bold border-0 rounded-lg focus:ring-1 focus:ring-indigo-500"
                        />
                        <input
                            placeholder="Path (e.g. /about)"
                            value={link.href}
                            onChange={e => updateLink(idx, { href: e.target.value })}
                            className="w-full px-3 py-2 bg-slate-50 text-[10px] font-mono border-0 rounded-lg focus:ring-1 focus:ring-indigo-500"
                        />
                    </div>
                    <button
                        onClick={() => removeLink(idx)}
                        className="p-2 text-slate-300 hover:text-rose-500 transition-colors"
                    >
                        ✕
                    </button>
                </div>
            ))}
            <button
                onClick={addLink}
                className="w-full py-3 bg-slate-100 border-2 border-dashed border-slate-200 rounded-xl text-[9px] font-black text-slate-400 uppercase tracking-widest hover:bg-slate-200 transition-all"
            >
                + Add Custom Link
            </button>
        </div>
    );
}

function FooterColumnsEditor({ columns, onChange, linkKey = 'children', titleKey = 'label' }: { columns: any[], onChange: (cols: any[]) => void, linkKey?: string, titleKey?: string }) {
    const addColumn = () => {
        onChange([...columns, { [titleKey]: "New Group", [linkKey]: [] }]);
    };

    const removeColumn = (idx: number) => {
        onChange(columns.filter((_, i) => i !== idx));
    };

    const updateColumnLabel = (idx: number, val: string) => {
        const newCols = [...columns];
        newCols[idx] = { ...newCols[idx], [titleKey]: val };
        onChange(newCols);
    };

    const updateColumnLinks = (idx: number, val: any[]) => {
        const newCols = [...columns];
        newCols[idx] = { ...newCols[idx], [linkKey]: val };
        onChange(newCols);
    };

    return (
        <div className="space-y-6">
            {columns.map((col, idx) => (
                <div key={idx} className="p-4 bg-white rounded-2xl border border-slate-100 shadow-sm space-y-4">
                    <div className="flex items-center justify-between">
                        <input
                            value={col[titleKey] || ''}
                            onChange={e => updateColumnLabel(idx, e.target.value)}
                            className="bg-transparent border-0 font-black text-slate-900 uppercase text-xs tracking-widest focus:ring-0 w-full"
                            placeholder="Column Title"
                        />
                        <button onClick={() => removeColumn(idx)} className="text-slate-300 hover:text-rose-500">🗑️</button>
                    </div>
                    <NavLinksEditor
                        links={col[linkKey] || []}
                        onChange={(links) => updateColumnLinks(idx, links.map(l => ({ label: l.label, url: l.href })))}
                    />
                </div>
            ))}
            <button
                onClick={addColumn}
                className="w-full py-3 bg-slate-100 border-2 border-dashed border-slate-200 rounded-xl text-[9px] font-black text-slate-400 uppercase tracking-widest hover:bg-slate-200 transition-all"
            >
                + Add Column Group
            </button>
        </div>
    );
}

function ImageUploader({ label, value, onChange, tenantId, category = "theme" }: any) {
    const [uploading, setUploading] = useState(false);
    const [dragOver, setDragOver] = useState(false);
    const [inputMode, setInputMode] = useState<'url' | 'upload'>('url');
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Recommended sizes based on category
    const sizeHints: { [key: string]: string } = {
        hero: "1920×1080px (16:9)",
        logos: "400×100px or 200×200px",
        banners: "1200×400px (3:1)",
        products: "800×800px (1:1 square)",
        sections: "600×400px (3:2)",
        categories: "600×400px (3:2)",
        theme: "Varies by section"
    };

    const recommendedSize = sizeHints[category] || sizeHints.theme;

    const handleFileUpload = async (file: File) => {
        if (!file) return;

        try {
            setUploading(true);
            const formData = new FormData();
            formData.append("file", file);
            formData.append("tenantId", tenantId || "global");
            formData.append("category", category);

            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
                credentials: 'include'  // Ensure auth cookies are sent
            });

            if (res.ok) {
                const data = await res.json();
                onChange(data.url);
            } else {
                const err = await res.json();
                alert(err.error || "Upload failed");
            }
        } catch (err) {
            console.error("Upload error:", err);
            alert("Failed to upload image");
        } finally {
            setUploading(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(false);
        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith("image/")) {
            handleFileUpload(file);
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setDragOver(true);
    };

    const handleDragLeave = () => setDragOver(false);

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest">{label}</label>
                <div className="flex gap-1 bg-slate-100 rounded-lg p-0.5">
                    <button
                        type="button"
                        onClick={() => setInputMode('url')}
                        className={`px-3 py-1 rounded text-[8px] font-bold uppercase tracking-wider transition-all ${inputMode === 'url' ? 'bg-white text-slate-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        🔗 URL
                    </button>
                    <button
                        type="button"
                        onClick={() => setInputMode('upload')}
                        className={`px-3 py-1 rounded text-[8px] font-bold uppercase tracking-wider transition-all ${inputMode === 'upload' ? 'bg-white text-slate-700 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        📤 Upload
                    </button>
                </div>
            </div>

            {inputMode === 'url' ? (
                <input
                    type="text"
                    value={value || ""}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    className="w-full px-4 py-3 bg-white border-2 border-slate-100 rounded-xl font-800 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none transition-all"
                />
            ) : (
                <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${dragOver ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:border-indigo-300 hover:bg-slate-50'
                        } ${uploading ? 'pointer-events-none opacity-60' : ''}`}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload(file);
                        }}
                    />
                    {uploading ? (
                        <div className="flex flex-col items-center gap-2">
                            <div className="w-8 h-8 border-2 border-slate-200 border-t-indigo-500 rounded-full animate-spin" />
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Uploading...</span>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center gap-2">
                            <span className="text-2xl">📷</span>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                Drop image or click to browse
                            </span>
                            <span className="text-[9px] text-slate-300">JPG, PNG, WebP, GIF (max 5MB)</span>
                            <span className="text-[9px] font-semibold text-indigo-400 bg-indigo-50 px-2 py-0.5 rounded-full">
                                📐 Best size: {recommendedSize}
                            </span>
                        </div>
                    )}
                </div>
            )}

            {/* Image Preview */}
            {value && (
                <div className="relative group">
                    <img
                        src={value}
                        alt="Preview"
                        className="w-full h-24 object-cover rounded-xl border border-slate-100"
                        onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                        }}
                    />
                    <button
                        type="button"
                        onClick={() => onChange('')}
                        className="absolute top-2 right-2 w-6 h-6 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                    >
                        ✕
                    </button>
                    <p className="text-[9px] text-slate-400 mt-1 truncate font-mono">{value}</p>
                </div>
            )}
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
