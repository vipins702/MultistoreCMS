"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";
import { showToast } from "@/components/ToastProvider";
import Link from "next/link";

export default function PagesManagement() {
    const { selectedTenantId, allTenants } = useTenant();
    const [pages, setPages] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const selectedTenant = allTenants.find(t => t.id === selectedTenantId);

    useEffect(() => {
        if (selectedTenantId) {
            loadPages();
        } else {
            setLoading(false);
        }
    }, [selectedTenantId]);

    const loadPages = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/pages?tenantId=${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setPages(data.pages || []);
            }
        } catch (err) {
            showToast('error', 'Failed to load pages');
        } finally {
            setLoading(false);
        }
    };

    if (!selectedTenantId) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] bg-white rounded-[3rem] border-2 border-dashed border-slate-200 p-20 text-center">
                <div className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center text-5xl mb-8 animate-bounce">
                    🏗️
                </div>
                <h2 className="text-3xl font-900 text-slate-900 tracking-tighter mb-4">No Store Selected</h2>
                <p className="text-slate-500 font-medium max-w-md mx-auto mb-10 leading-relaxed">
                    Please select a tenant store from the sidebar dropdown to manage its pages and content.
                </p>
                <Link
                    href="/admin/tenants"
                    className="px-8 py-4 bg-indigo-600 text-white font-900 rounded-2xl shadow-xl shadow-indigo-500/25 hover:bg-indigo-700 transition-all flex items-center gap-3"
                >
                    <span>🏢</span> Browse All Tenants
                </Link>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="h-96 flex flex-col items-center justify-center space-y-4">
                <div className="w-12 h-12 border-4 border-slate-100 border-t-indigo-500 rounded-full animate-spin" />
                <p className="text-[10px] font-900 text-slate-400 uppercase tracking-widest">Compiling Content Matrix...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter mb-2">Pages & Content</h1>
                    <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        Managing content for {selectedTenant?.name}
                    </p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="btn-primary flex items-center gap-3 icon-scale"
                >
                    <span>➕</span> Create New Page
                </button>
            </div>

            {/* Pages Grid */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {pages.length > 0 ? (
                    pages.map((page, idx) => (
                        <div
                            key={page.id}
                            className="group bg-white rounded-[2.5rem] border-2 border-slate-50 hover:border-indigo-100 p-8 transition-all hover:shadow-2xl hover:shadow-indigo-500/10 relative overflow-hidden fade-in"
                            style={{ animationDelay: `${idx * 0.1}s` }}
                        >
                            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full -mr-16 -mt-16 group-hover:bg-indigo-100/50 transition-colors" />

                            <div className="relative z-10">
                                <div className="flex items-center justify-between mb-6">
                                    <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-2xl group-hover:bg-indigo-500 group-hover:text-white transition-all shadow-sm">
                                        📄
                                    </div>
                                    <span className={`px-3 py-1 rounded-lg text-[10px] font-900 uppercase tracking-widest ${page.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                        {page.isActive ? 'Live' : 'Draft'}
                                    </span>
                                </div>

                                <h3 className="text-xl font-900 text-slate-900 mb-2 truncate group-hover:text-indigo-600 transition-colors tracking-tight">
                                    {page.title}
                                </h3>
                                <p className="text-[11px] font-bold text-slate-400 font-mono mb-6 truncate bg-slate-50 p-2 rounded-lg">
                                    /{page.slug}
                                </p>

                                <div className="space-y-2">
                                    <Link
                                        href={`/admin/builder?pageId=${page.id}`}
                                        className="flex-1 w-full py-3 bg-indigo-600 text-white font-900 rounded-xl text-[10px] uppercase tracking-widest hover:bg-indigo-700 transition-all text-center block"
                                    >
                                        Visual Store Builder
                                    </Link>
                                    <div className="flex items-center gap-2">
                                        <Link
                                            href={`/admin/dnd-builder?pageId=${page.id}`}
                                            className="flex-1 py-3 bg-slate-100 text-slate-600 font-800 rounded-xl text-[10px] uppercase tracking-widest hover:bg-slate-900 hover:text-white transition-all text-center"
                                        >
                                            Drag & Drop
                                        </Link>
                                        <button className="px-4 py-3 bg-slate-50 text-slate-400 hover:text-rose-500 rounded-xl transition-all">
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full py-20 bg-slate-50 rounded-[2.5rem] text-center border-2 border-dashed border-slate-200">
                        <div className="text-5xl mb-6 grayscale opacity-30">📚</div>
                        <h3 className="text-xl font-900 text-slate-400 tracking-tight">No pages crafted yet</h3>
                        <p className="text-slate-400 font-medium text-sm mt-2">Start by creating your first landing or policy page.</p>
                    </div>
                )}
            </div>

            {/* Create Page Modal */}
            {isCreateModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
                    <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-xl" onClick={() => setIsCreateModalOpen(false)} />
                    <div className="relative w-full max-w-xl card-2026 p-10 animate-in zoom-in-95 duration-500">
                        <h2 className="text-3xl font-black text-slate-900 tracking-tighter mb-8">Craft New Reality</h2>

                        <form onSubmit={async (e) => {
                            e.preventDefault();
                            const formData = new FormData(e.currentTarget);
                            const payload = {
                                tenantId: selectedTenantId,
                                title: formData.get('title'),
                                slug: formData.get('slug'),
                                isActive: true,
                                content: JSON.stringify({ sections: [] })
                            };

                            try {
                                const res = await fetch('/api/pages', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify(payload)
                                });
                                if (res.ok) {
                                    showToast('success', 'Page forged successfully!');
                                    setIsCreateModalOpen(false);
                                    loadPages();
                                }
                            } catch (err) {
                                showToast('error', 'Forge failed');
                            }
                        }} className="space-y-6">
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Display Title</label>
                                <input name="title" required placeholder="e.g., Summer Collection" className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl font-800 text-sm focus:border-indigo-500 focus:outline-none transition-all" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Universe Path (Slug)</label>
                                <div className="flex items-center gap-3">
                                    <span className="text-slate-300 font-mono">/</span>
                                    <input name="slug" required placeholder="summer-2026" className="w-full px-6 py-4 bg-slate-50 border-2 border-transparent rounded-2xl font-800 text-sm focus:border-indigo-500 focus:outline-none transition-all" />
                                </div>
                            </div>

                            <div className="flex gap-4 pt-4">
                                <button type="button" onClick={() => setIsCreateModalOpen(false)} className="flex-1 py-4 bg-slate-100 text-slate-600 font-900 rounded-2xl text-[10px] uppercase tracking-widest hover:bg-slate-200 transition-all">Cancel</button>
                                <button type="submit" className="flex-1 py-4 bg-slate-900 text-white font-900 rounded-2xl text-[10px] uppercase tracking-widest hover:bg-indigo-600 shadow-xl shadow-indigo-500/20 transition-all">Initialize Page</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
