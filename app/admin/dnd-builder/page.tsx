"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useTenant } from "@/contexts/TenantContext";
import { DndBuilder } from "@/components/page-builder";
import { BuilderElement } from "@/lib/page-builder/element-library";
import { showToast } from "@/components/ToastProvider";
import Link from "next/link";

function DndBuilderContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { selectedTenantId, allTenants } = useTenant();
    const selectedTenant = allTenants.find(t => t.id === selectedTenantId);
    const adminTheme = selectedTenant?.adminTheme || "light";

    const pageId = searchParams.get("pageId");
    const [page, setPage] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [initialElements, setInitialElements] = useState<BuilderElement[]>([]);

    // New state for empty state selection
    const [availablePages, setAvailablePages] = useState<any[]>([]);
    const [templates, setTemplates] = useState<any[]>([]);
    const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Load page data or list of pages
    useEffect(() => {
        if (selectedTenantId) {
            loadAvailablePages();
            if (!pageId) {
                loadTemplates();
            }
        }
        if (pageId) {
            loadPage();
        }
        if (!pageId && !selectedTenantId) {
            setLoading(false);
        }
    }, [pageId, selectedTenantId]);

    const loadTemplates = async () => {
        try {
            const res = await fetch('/api/templates');
            if (res.ok) {
                const data = await res.json();
                if (data.templates && data.templates.length > 0) {
                    setTemplates(data.templates);
                    return;
                }
            }
        } catch (err) {
            console.error('Failed to load templates');
        }

        // Fallback Stunning Templates if API fails
        setTemplates([
            {
                id: 'fallback-sales',
                name: 'Flash Sale Pulse',
                category: 'sales',
                content: JSON.stringify({
                    elements: [
                        { id: 'h1', type: 'heading', props: { content: 'MIDNIGHT FLASH SALE', level: 1, textAlign: 'center', color: '#ef4444' } },
                        { id: 'p1', type: 'text', props: { content: 'Everything must go. Up to 70% off for the next 4 hours only!', textAlign: 'center' } },
                        { id: 'b1', type: 'button', props: { label: 'SHOP THE SALE NOW', variant: 'primary', width: 'full' } },
                        { id: 'g1', type: 'grid', props: { columns: 3, gap: 4 } }
                    ]
                })
            },
            {
                id: 'fallback-landing',
                name: 'Minimalist Portfolio',
                category: 'landing',
                content: JSON.stringify({
                    elements: [
                        { id: 'hero', type: 'hero', props: { title: 'Crafting Digital Excellence', subtitle: 'Design. Strategy. Results.', buttonLabel: 'Our Story' } },
                        { id: 'txt1', type: 'text', props: { content: 'We believe in the power of simplicity. Every pixel has a purpose.', textAlign: 'center' } }
                    ]
                })
            }
        ]);
    };

    const loadAvailablePages = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/pages?tenantId=${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setAvailablePages(data.pages || []);
            }
        } catch (err) {
            showToast('error', 'Failed to load pages');
        } finally {
            setLoading(false);
        }
    };

    const loadPage = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/pages/${pageId}`);
            if (res.ok) {
                const data = await res.json();
                setPage(data.page);

                // Parse content to get elements
                if (data.page?.content) {
                    try {
                        const content = typeof data.page.content === 'string'
                            ? JSON.parse(data.page.content)
                            : data.page.content;

                        console.log('[DnD Builder] Loaded page content:', content);

                        // Support both formats: 'elements' (DnD) and 'sections' (Visual Builder)
                        if (content.elements && content.elements.length > 0) {
                            console.log('[DnD Builder] Using elements format:', content.elements.length, 'items');
                            setInitialElements(content.elements);
                        } else if (content.sections && content.sections.length > 0) {
                            console.log('[DnD Builder] Converting sections to elements:', content.sections.length, 'items');
                            // Convert sections to elements format for DnD Builder
                            // Sections are simpler, we'll wrap each as a container element
                            const convertedElements = content.sections.map((section: any, idx: number) => ({
                                id: section.id || `section-${idx}`,
                                type: section.type || 'section',
                                props: section.settings || {},
                                children: []
                            }));
                            setInitialElements(convertedElements);
                        } else {
                            console.log('[DnD Builder] No elements or sections found, starting empty');
                            setInitialElements([]);
                        }
                    } catch (e) {
                        console.error('Failed to parse page content:', e);
                        setInitialElements([]);
                    }
                }
            }
        } catch (err) {
            showToast('error', 'Failed to load page');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (elements: BuilderElement[]) => {
        if (!pageId) {
            showToast('error', 'No page selected');
            return;
        }

        try {
            // Convert elements to sections format for Visual Builder compatibility
            const sections = elements.map((el) => ({
                id: el.id,
                type: el.type,
                enabled: true,
                settings: el.props || {}
            }));

            const res = await fetch(`/api/pages/${pageId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    content: JSON.stringify({
                        elements,        // DnD Builder native format
                        sections,        // Visual Builder compatible format
                        version: 2,
                        builderType: 'dnd',
                        updatedAt: new Date().toISOString()
                    })
                })
            });

            if (res.ok) {
                showToast('success', 'Page saved successfully!');
            } else {
                throw new Error('Failed to save');
            }
        } catch (err) {
            showToast('error', 'Failed to save page');
            throw err;
        }
    };

    if (!pageId) {
        return (
            <div className={`min-h-screen flex items-center justify-center p-6 transition-colors duration-500 ${adminTheme !== 'light' ? 'bg-[#0a0a0f]' : 'bg-slate-50'}`}>
                <div className="max-w-4xl w-full">
                    <div className="text-center mb-12">
                        <div className="w-24 h-24 bg-gradient-to-br from-indigo-600 to-purple-700 rounded-[2rem] flex items-center justify-center text-5xl mb-8 shadow-2xl shadow-indigo-500/20 mx-auto animate-bounce relative">
                            <div className="absolute inset-0 bg-white/20 rounded-[2rem] blur-xl animate-pulse" />
                            <span className="relative z-10">🧱</span>
                        </div>
                        <h1 className={`text-5xl font-black tracking-tighter mb-4 italic ${adminTheme !== 'light' ? 'text-white' : 'text-slate-900'}`}>
                            Drag & Drop <span className="text-indigo-500">Architect</span>
                        </h1>
                        <p className={`font-medium max-w-lg mx-auto uppercase text-[10px] tracking-[0.2em] ${adminTheme !== 'light' ? 'text-slate-400' : 'text-slate-500'}`}>
                            Select an existing page to start building, or initialize a stunning new workspace with a conversion-optimized template.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-10">
                        {/* List of Pages */}
                        <div className={`rounded-[3rem] border p-10 shadow-2xl transition-all ${adminTheme !== 'light' ? 'bg-slate-900/40 border-white/10 backdrop-blur-xl' : 'bg-white border-slate-200 shadow-sm'}`}>
                            <h2 className="text-[10px] font-900 text-slate-400 uppercase tracking-[0.3em] mb-8 italic">Current Nodes</h2>
                            <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {availablePages.length > 0 ? (
                                    availablePages.map((p) => (
                                        <button
                                            key={p.id}
                                            onClick={() => router.push(`/admin/dnd-builder?pageId=${p.id}`)}
                                            className={`w-full group flex items-center justify-between p-5 rounded-3xl border transition-all text-left ${adminTheme !== 'light'
                                                ? 'bg-white/5 border-white/5 hover:border-indigo-500/50 hover:bg-white/10'
                                                : 'bg-slate-50 border-transparent hover:border-indigo-100 hover:bg-white'
                                                }`}
                                        >
                                            <div className="flex items-center gap-5">
                                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl border transition-all ${adminTheme !== 'light'
                                                    ? 'bg-slate-800 border-white/10 group-hover:bg-indigo-600 group-hover:text-white'
                                                    : 'bg-white border-slate-100 group-hover:bg-indigo-600 group-hover:text-white'
                                                    }`}>
                                                    📄
                                                </div>
                                                <div>
                                                    <p className={`text-sm font-800 transition-colors ${adminTheme !== 'light' ? 'text-white group-hover:text-indigo-400' : 'text-slate-900 group-hover:text-indigo-600'}`}>{p.title}</p>
                                                    <p className={`text-[10px] font-mono opacity-50 ${adminTheme !== 'light' ? 'text-slate-400' : 'text-slate-500'}`}>/{p.slug}</p>
                                                </div>
                                            </div>
                                            <span className="text-indigo-500 transition-all opacity-0 group-hover:opacity-100 group-hover:translate-x-1">→</span>
                                        </button>
                                    ))
                                ) : (
                                    <div className="py-12 text-center">
                                        <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">No pages found</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Create New Call-to-Action */}
                        <div className={`rounded-[3.5rem] p-12 text-white shadow-2xl relative overflow-hidden group ${adminTheme !== 'light' ? 'bg-indigo-600 shadow-indigo-500/10' : 'bg-indigo-600 shadow-indigo-200'}`}>
                            <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:scale-125 transition-transform duration-1000" />
                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div>
                                    <div className="inline-flex items-center gap-2 px-5 py-2 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest mb-8 border border-white/20 backdrop-blur-md">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                        Stunning Presets Connected
                                    </div>
                                    <h2 className="text-4xl font-900 tracking-tighter mb-4 italic leading-tight">Initialize<br />New Matrix</h2>
                                    <p className="text-indigo-100/70 text-sm font-medium leading-relaxed max-w-[280px]">
                                        Choose from high-performance templates or start from zero.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsCreateModalOpen(true)}
                                    className="w-full mt-12 py-6 bg-white text-indigo-600 font-black rounded-[1.5rem] shadow-xl hover:bg-slate-50 transition-all text-[11px] uppercase tracking-[0.2em] transform active:scale-95 shadow-white/10"
                                >
                                    Forge New Reality ➕
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-16 text-center">
                        <Link href="/admin" className={`text-[10px] font-900 uppercase tracking-[0.4em] transition-all hover:text-indigo-500 ${adminTheme !== 'light' ? 'text-slate-500' : 'text-slate-400'}`}>
                            ← Control Center
                        </Link>
                    </div>
                </div>

                {/* Create Page Modal */}
                {isCreateModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-3xl animate-in fade-in duration-500">
                        <div className={`relative w-full max-w-4xl rounded-[4rem] p-16 shadow-2xl animate-in zoom-in-95 duration-500 border max-h-[90vh] overflow-y-auto custom-scrollbar ${adminTheme !== 'light' ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-100'
                            }`}>
                            <div className="flex items-center justify-between mb-12">
                                <h2 className={`text-4xl font-black tracking-tighter italic ${adminTheme !== 'light' ? 'text-white' : 'text-slate-900'}`}>Page Initialization</h2>
                                <button onClick={() => setIsCreateModalOpen(false)} className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${adminTheme !== 'light' ? 'bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                                    }`}>✕</button>
                            </div>

                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                const formData = new FormData(e.currentTarget);
                                const payload = {
                                    tenantId: selectedTenantId,
                                    title: formData.get('title'),
                                    slug: formData.get('slug'),
                                    isActive: true,
                                    content: selectedTemplate ? selectedTemplate.content : JSON.stringify({ elements: [] })
                                };

                                try {
                                    const res = await fetch('/api/pages', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify(payload)
                                    });
                                    if (res.ok) {
                                        const data = await res.json();
                                        showToast('success', 'Page forged successfully!');
                                        router.push(`/admin/dnd-builder?pageId=${data.page.id}`);
                                    }
                                } catch (err) {
                                    showToast('error', 'Forge failed');
                                }
                            }} className="grid md:grid-cols-2 gap-16">
                                <div className="space-y-10">
                                    <div className={`p-10 rounded-[3rem] transition-colors ${adminTheme !== 'light' ? 'bg-white/5' : 'bg-slate-50'}`}>
                                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8 italic">Registry Details</h3>
                                        <div className="space-y-8">
                                            <div>
                                                <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4 ml-2">Display Designation</label>
                                                <input name="title" required placeholder="e.g., Nexus Collection" className={`w-full px-8 py-5 border-2 border-transparent rounded-[1.5rem] font-800 text-sm focus:border-indigo-500 focus:outline-none focus:shadow-2xl transition-all shadow-sm ${adminTheme !== 'light' ? 'bg-slate-800 text-white placeholder:text-slate-600' : 'bg-white text-slate-900'
                                                    }`} />
                                            </div>
                                            <div>
                                                <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4 ml-2">Digital Path (Slug)</label>
                                                <div className={`flex items-center gap-4 px-8 py-5 rounded-[1.5rem] focus-within:shadow-2xl focus-within:border-indigo-500 border-2 border-transparent transition-all shadow-sm ${adminTheme !== 'light' ? 'bg-slate-800' : 'bg-white'
                                                    }`}>
                                                    <span className="text-slate-500 font-mono text-lg">/</span>
                                                    <input name="slug" required placeholder="collection-v1" className={`bg-transparent w-full font-800 text-sm focus:outline-none ${adminTheme !== 'light' ? 'text-white' : 'text-slate-900'}`} />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button type="submit" className="flex-1 py-6 bg-slate-900 text-white font-900 rounded-3xl text-xs uppercase tracking-widest hover:bg-indigo-600 shadow-2xl shadow-indigo-100 transition-all">Initialize & Start Building</button>
                                    </div>
                                </div>

                                <div className="space-y-10">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4 ml-2 italic">Select Matrix Preset</h3>
                                    <div className="grid grid-cols-2 gap-6">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedTemplate(null)}
                                            className={`p-8 rounded-[2.5rem] border-2 transition-all text-left group flex flex-col items-center justify-center text-center ${!selectedTemplate
                                                ? 'border-indigo-600 bg-indigo-500/10'
                                                : (adminTheme !== 'light' ? 'border-white/5 bg-white/5 hover:bg-white/10 hover:border-indigo-500/30' : 'border-slate-100 bg-slate-50 hover:bg-white hover:border-indigo-200 shadow-sm')
                                                }`}
                                        >
                                            <div className={`w-14 h-14 rounded-[1.25rem] flex items-center justify-center text-3xl mb-4 transition-all ${adminTheme !== 'light' ? 'bg-slate-800' : 'bg-white shadow-sm'}`}>📄</div>
                                            <p className={`text-[10px] font-black uppercase tracking-widest ${adminTheme !== 'light' ? 'text-white' : 'text-slate-900'}`}>Blank Node</p>
                                            <p className="text-[8px] text-slate-500 mt-2 uppercase font-black opacity-50 tracking-tighter">Start from zero</p>
                                        </button>

                                        {templates.map(t => (
                                            <button
                                                key={t.id}
                                                type="button"
                                                onClick={() => setSelectedTemplate(t)}
                                                className={`p-8 rounded-[2.5rem] border-2 transition-all text-left relative overflow-hidden group flex flex-col items-center justify-center text-center ${selectedTemplate?.id === t.id
                                                    ? 'border-indigo-600 bg-indigo-500/10'
                                                    : (adminTheme !== 'light' ? 'border-white/5 bg-white/5 hover:bg-white/10 hover:border-indigo-500/30' : 'border-slate-100 bg-slate-50 hover:bg-white hover:border-indigo-200 shadow-sm')
                                                    }`}
                                            >
                                                <div className={`w-14 h-14 rounded-[1.25rem] flex items-center justify-center text-3xl mb-4 transition-all ${adminTheme !== 'light' ? 'bg-slate-800' : 'bg-white shadow-sm'}`}>
                                                    {t.category === 'sales' ? '🔥' : '💎'}
                                                </div>
                                                <p className={`text-[10px] font-black uppercase tracking-widest truncate max-w-full ${adminTheme !== 'light' ? 'text-white' : 'text-slate-900'}`}>{t.name}</p>
                                                <p className="text-[8px] text-indigo-400 mt-2 uppercase font-black tracking-widest">{t.category}</p>
                                                {selectedTemplate?.id === t.id && <div className="absolute top-4 right-4 text-indigo-500 text-[10px] animate-pulse">●</div>}
                                            </button>
                                        ))}
                                    </div>
                                    <div className="p-6 bg-emerald-50 rounded-[2rem] border border-emerald-100">
                                        <p className="text-[9px] text-emerald-700 font-bold uppercase tracking-wider leading-relaxed italic">
                                            "Pro Tip: Choose a Stunning Template to get pre-optimized layouts for sales and promotions instantly."
                                        </p>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-slate-100">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-500 font-medium">Loading page builder...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen overflow-hidden">
            {/* Page info bar */}
            <div className="h-10 bg-slate-900 text-white flex items-center px-4 justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/admin/pages" className="text-slate-400 hover:text-white transition-colors">
                        ← Back
                    </Link>
                    <div className="h-4 w-px bg-slate-700" />
                    <span className="font-semibold">{page?.title || 'Untitled Page'}</span>
                    <span className="text-slate-400 text-sm font-mono">/{page?.slug}</span>
                </div>
                <div className="flex items-center gap-3">
                    <Link
                        href={`/admin/builder?pageId=${pageId}`}
                        className="text-xs text-slate-400 hover:text-white transition-colors"
                    >
                        Switch to Classic Builder
                    </Link>
                </div>
            </div>

            {/* DnD Builder */}
            <div className="h-[calc(100vh-40px)]">
                <DndBuilder
                    initialElements={initialElements}
                    onSave={handleSave}
                    pageId={pageId}
                    pageName={page?.title}
                    availablePages={availablePages}
                    onPageChange={(newPageId) => router.push(`/admin/dnd-builder?pageId=${newPageId}`)}
                />
            </div>
        </div>
    );
}

export default function DndBuilderPage() {
    return (
        <Suspense fallback={
            <div className="h-screen flex items-center justify-center bg-slate-100">
                <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        }>
            <DndBuilderContent />
        </Suspense>
    );
}
