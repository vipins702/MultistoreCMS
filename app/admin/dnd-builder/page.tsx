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
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    // Load page data or list of pages
    useEffect(() => {
        if (pageId) {
            loadPage();
        } else if (selectedTenantId) {
            loadAvailablePages();
        } else {
            setLoading(false);
        }
    }, [pageId, selectedTenantId]);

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
                            Select an existing page to start building, or initialize a new digital workspace.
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
                                    <h2 className="text-2xl font-900 tracking-tighter mb-4 italic">Initialize New Matrix</h2>
                                    <p className="text-indigo-100/70 text-sm font-medium leading-relaxed">
                                        Craft a fresh landing page, collection preview, or site section with zero friction.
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
                        <div className="relative w-full max-w-xl bg-white rounded-[3rem] p-12 shadow-2xl animate-in zoom-in-95 duration-500 border border-slate-100">
                            <h2 className="text-3xl font-black text-slate-900 tracking-tighter mb-10 italic">Page Initialization</h2>

                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                const formData = new FormData(e.currentTarget);
                                const payload = {
                                    tenantId: selectedTenantId,
                                    title: formData.get('title'),
                                    slug: formData.get('slug'),
                                    isActive: true,
                                    content: JSON.stringify({ elements: [] })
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
                                        router.push(`/admin/dnd-builder?pageId=${data.id}`);
                                    }
                                } catch (err) {
                                    showToast('error', 'Forge failed');
                                }
                            }} className="space-y-8">
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">Display Designation</label>
                                    <input name="title" required placeholder="e.g., Nexus Collection" className="w-full px-8 py-5 bg-slate-50 border-2 border-transparent rounded-[1.5rem] font-800 text-sm focus:border-indigo-500 focus:bg-white focus:outline-none focus:shadow-xl transition-all" />
                                </div>
                                <div>
                                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 ml-2">Digital Path (Slug)</label>
                                    <div className="flex items-center gap-4 bg-slate-50 px-8 py-5 rounded-[1.5rem] focus-within:bg-white focus-within:shadow-xl focus-within:border-indigo-500 border-2 border-transparent transition-all">
                                        <span className="text-slate-300 font-mono text-lg">/</span>
                                        <input name="slug" required placeholder="collection-v1" className="bg-transparent w-full font-800 text-sm focus:outline-none" />
                                    </div>
                                </div>

                                <div className="flex gap-4 pt-6">
                                    <button type="button" onClick={() => setIsCreateModalOpen(false)} className="flex-1 py-5 bg-slate-100 text-slate-600 font-900 rounded-2xl text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all">Abort</button>
                                    <button type="submit" className="flex-1 py-5 bg-slate-900 text-white font-900 rounded-2xl text-[10px] uppercase tracking-widest hover:bg-indigo-600 shadow-xl shadow-indigo-100 transition-all">Forge Reality</button>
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
