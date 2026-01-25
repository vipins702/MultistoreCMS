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
    const { selectedTenantId } = useTenant();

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
        if (pageId) {
            loadPage();
        } else if (selectedTenantId) {
            loadAvailablePages();
            loadTemplates();
        } else {
            setLoading(false);
        }
    }, [pageId, selectedTenantId]);

    const loadTemplates = async () => {
        try {
            const res = await fetch('/api/templates');
            if (res.ok) {
                const data = await res.json();
                setTemplates(data.templates || []);
                return;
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

                        if (content.elements) {
                            setInitialElements(content.elements);
                        }
                    } catch (e) {
                        console.error('Failed to parse page content:', e);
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
            const res = await fetch(`/api/pages/${pageId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    content: JSON.stringify({
                        elements,
                        version: 2,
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
            <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
                <div className="max-w-4xl w-full">
                    <div className="text-center mb-12">
                        <div className="w-20 h-20 bg-indigo-600 rounded-3xl flex items-center justify-center text-4xl mb-6 shadow-xl shadow-indigo-200 mx-auto animate-bounce">
                            🧱
                        </div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter mb-4">
                            Drag & Drop <span className="text-indigo-600">Architect</span>
                        </h1>
                        <p className="text-slate-500 font-medium max-w-lg mx-auto">
                            Select an existing page to start building, or initialize a stunning new workspace with a conversion-optimized template.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-8">
                        {/* List of Pages */}
                        <div className="bg-white rounded-[2.5rem] border border-slate-200 p-8 shadow-sm">
                            <h2 className="text-sm font-900 text-slate-400 uppercase tracking-widest mb-6">Current Nodes</h2>
                            <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                                {availablePages.length > 0 ? (
                                    availablePages.map((p) => (
                                        <button
                                            key={p.id}
                                            onClick={() => router.push(`/admin/dnd-builder?pageId=${p.id}`)}
                                            className="w-full group flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-transparent hover:border-indigo-100 hover:bg-white transition-all text-left"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-lg border border-slate-100 group-hover:bg-indigo-600 group-hover:text-white transition-all">
                                                    📄
                                                </div>
                                                <div>
                                                    <p className="text-sm font-800 text-slate-900 group-hover:text-indigo-600 transition-colors">{p.title}</p>
                                                    <p className="text-[10px] text-slate-400 font-mono">/{p.slug}</p>
                                                </div>
                                            </div>
                                            <span className="text-slate-300 group-hover:text-indigo-600 transition-all opacity-0 group-hover:opacity-100 group-hover:translate-x-1">→</span>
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
                        <div className="bg-indigo-600 rounded-[2.5rem] p-10 text-white shadow-2xl shadow-indigo-200 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl group-hover:scale-110 transition-transform duration-1000" />
                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div>
                                    <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest mb-6 border border-white/20">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                                        Stunning Presets Connected
                                    </div>
                                    <h2 className="text-3xl font-900 tracking-tighter mb-4 italic">Initialize New Matrix</h2>
                                    <p className="text-indigo-100/70 text-sm font-medium leading-relaxed">
                                        Choose from high-performance templates or start from zero. Craft a fresh landing page in seconds.
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsCreateModalOpen(true)}
                                    className="w-full mt-10 py-5 bg-white text-indigo-600 font-black rounded-2xl shadow-xl hover:bg-slate-50 transition-all text-xs uppercase tracking-[0.2em] transform active:scale-95"
                                >
                                    Forge New Reality ➕
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="mt-12 text-center">
                        <Link href="/admin" className="text-xs font-900 text-slate-400 uppercase tracking-[0.3em] hover:text-indigo-600 transition-all">
                            ← Control Center
                        </Link>
                    </div>
                </div>

                {/* Create Page Modal */}
                {isCreateModalOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-xl animate-in fade-in duration-300">
                        <div className="relative w-full max-w-4xl bg-white rounded-[4rem] p-12 shadow-2xl animate-in zoom-in-95 duration-500 border border-slate-100 max-h-[90vh] overflow-y-auto custom-scrollbar">
                            <div className="flex items-center justify-between mb-10">
                                <h2 className="text-4xl font-black text-slate-900 tracking-tighter italic">Page Initialization</h2>
                                <button onClick={() => setIsCreateModalOpen(false)} className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 transition-all">✕</button>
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
                            }} className="grid md:grid-cols-2 gap-12">
                                <div className="space-y-8">
                                    <div className="bg-slate-50 p-8 rounded-[2.5rem]">
                                        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6">Registry Details</h3>
                                        <div className="space-y-6">
                                            <div>
                                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">Display Designation</label>
                                                <input name="title" required placeholder="e.g., Nexus Collection" className="w-full px-8 py-5 bg-white border-2 border-transparent rounded-[1.5rem] font-800 text-sm focus:border-indigo-500 focus:outline-none focus:shadow-xl transition-all shadow-sm" />
                                            </div>
                                            <div>
                                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">Digital Path (Slug)</label>
                                                <div className="flex items-center gap-4 bg-white px-8 py-5 rounded-[1.5rem] focus-within:shadow-xl focus-within:border-indigo-500 border-2 border-transparent transition-all shadow-sm">
                                                    <span className="text-slate-300 font-mono text-lg">/</span>
                                                    <input name="slug" required placeholder="collection-v1" className="bg-transparent w-full font-800 text-sm focus:outline-none" />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex gap-4 pt-4">
                                        <button type="submit" className="flex-1 py-6 bg-slate-900 text-white font-900 rounded-3xl text-xs uppercase tracking-widest hover:bg-indigo-600 shadow-2xl shadow-indigo-100 transition-all">Initialize & Start Building</button>
                                    </div>
                                </div>

                                <div className="space-y-8">
                                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-2 ml-2">Select Matrix Preset</h3>
                                    <div className="grid grid-cols-2 gap-4">
                                        <button
                                            type="button"
                                            onClick={() => setSelectedTemplate(null)}
                                            className={`p-6 rounded-[2rem] border-2 transition-all text-left group ${!selectedTemplate ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 bg-slate-50 hover:bg-white hover:border-indigo-200'}`}
                                        >
                                            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-xl mb-4 shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">📄</div>
                                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-900">Blank Node</p>
                                            <p className="text-[8px] text-slate-400 mt-1 uppercase font-bold">Start from zero</p>
                                        </button>

                                        {templates.map(t => (
                                            <button
                                                key={t.id}
                                                type="button"
                                                onClick={() => setSelectedTemplate(t)}
                                                className={`p-6 rounded-[2rem] border-2 transition-all text-left relative overflow-hidden group ${selectedTemplate?.id === t.id ? 'border-indigo-600 bg-indigo-50' : 'border-slate-100 bg-slate-50 hover:bg-white hover:border-indigo-200'}`}
                                            >
                                                <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-xl mb-4 shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                                                    {t.category === 'sales' ? '🔥' : '💎'}
                                                </div>
                                                <p className="text-[10px] font-black uppercase tracking-widest text-slate-900 truncate">{t.name}</p>
                                                <p className="text-[8px] text-slate-400 mt-1 uppercase font-bold">{t.category}</p>
                                                {selectedTemplate?.id === t.id && <div className="absolute top-2 right-2 text-indigo-600 text-[8px] animate-pulse">●</div>}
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
