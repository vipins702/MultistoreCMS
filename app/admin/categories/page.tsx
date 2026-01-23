"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTenant } from "@/contexts/TenantContext";
import { showToast } from "@/components/ToastProvider";

export default function CategoriesManagement() {
    const { selectedTenantId } = useTenant();
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (selectedTenantId) {
            loadCategories();
        }
    }, [selectedTenantId]);

    const loadCategories = async () => {
        if (!selectedTenantId) return;
        try {
            setLoading(true);
            const res = await fetch(`/api/categories?tenantId=${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setCategories(data.categories || []);
            }
        } catch (err) {
            console.error("Error loading categories:", err);
            showToast('error', "Failed to load categories");
        } finally {
            setLoading(false);
        }
    };

    const deleteCategory = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

        const toastId = showToast('loading', `Deleting ${name}...`);
        try {
            const res = await fetch(`/api/categories/${id}`, {
                method: "DELETE",
            });

            if (res.ok) {
                showToast('success', "Category vanished from system", toastId);
                loadCategories();
            } else {
                const data = await res.json();
                showToast('error', data.error || "Failed to delete category", toastId);
            }
        } catch (err) {
            console.error("Error deleting category:", err);
            showToast('error', "System malfunction during deletion", toastId);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-[var(--admin-border)] border-t-[var(--admin-primary)] rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-[10px] font-900 text-[var(--admin-text-muted)] uppercase tracking-[0.4em]">Optimizing Taxonomy Layer...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Command Deck Header */}
            <div className="bg-[var(--admin-bg-surface)] rounded-3xl shadow-xl border border-[var(--admin-border)] overflow-hidden relative">
                <div className="absolute inset-0 bg-gradient-to-r from-[var(--admin-primary)]/5 via-transparent to-transparent" />
                <div className="px-8 py-6 flex items-center justify-between relative">
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-[var(--admin-primary)]/10 rounded-2xl flex items-center justify-center text-2xl border border-[var(--admin-primary)]/20 shadow-glow relative overflow-hidden group">
                            <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            📁
                        </div>
                        <div>
                            <h1 className="text-xl font-black text-[var(--admin-text-primary)] tracking-tight uppercase italic flex items-center gap-3">
                                Taxonomy <span className="text-[var(--admin-text-muted)] font-normal opacity-40">Vault</span>
                            </h1>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                                <span className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] opacity-60">
                                    {categories.length} Nodes Operational
                                </span>
                            </div>
                        </div>
                    </div>

                    <Link
                        href="/admin/categories/new"
                        className="px-6 py-3 bg-[var(--admin-primary)] text-white font-black rounded-xl shadow-glow transition-all hover:scale-105 active:scale-95 text-[10px] tracking-[0.2em] uppercase"
                    >
                        + Initialize Node
                    </Link>
                </div>
            </div>

            {/* Premium Category Grid */}
            <div className="">
                {categories.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categories.map((category) => (
                            <div
                                key={category.id}
                                className="group relative bg-[var(--admin-bg-surface)] rounded-[1.5rem] border border-[var(--admin-border)] overflow-hidden transition-all duration-300 hover:shadow-2xl hover:shadow-[var(--admin-primary)]/5 hover:-translate-y-1"
                            >
                                {/* Media Layer */}
                                <div className="aspect-[16/9] relative overflow-hidden bg-[var(--admin-bg-base)]">
                                    {category.image ? (
                                        <img
                                            src={category.image}
                                            alt={category.name}
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-5xl opacity-10 group-hover:scale-110 transition-transform duration-500">
                                            {category.icon || "📁"}
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--admin-bg-surface)] via-transparent to-transparent opacity-80" />

                                    {/* Glass Badges */}
                                    <div className="absolute top-4 left-4 flex gap-2">
                                        {category.isFeatured && (
                                            <div className="px-3 py-1 bg-amber-500/20 backdrop-blur-md border border-amber-500/30 rounded-lg">
                                                <span className="text-[8px] font-black text-amber-500 uppercase tracking-widest leading-none">Featured</span>
                                            </div>
                                        )}
                                        {!category.isActive && (
                                            <div className="px-3 py-1 bg-rose-500/20 backdrop-blur-md border border-rose-500/30 rounded-lg">
                                                <span className="text-[8px] font-black text-rose-500 uppercase tracking-widest leading-none">Hidden</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="absolute -bottom-4 right-6 w-12 h-12 bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] shadow-xl rounded-xl flex items-center justify-center text-2xl group-hover:rotate-6 transition-transform duration-300">
                                        {category.icon || "📁"}
                                    </div>
                                </div>

                                {/* Content Layer */}
                                <div className="p-6 pt-8">
                                    <div className="mb-4">
                                        <h3 className="text-lg font-black text-[var(--admin-text-primary)] uppercase italic tracking-tight group-hover:text-[var(--admin-primary)] transition-colors line-clamp-1">
                                            {category.name}
                                        </h3>
                                        <div className="flex items-center gap-2 mt-1 opacity-30">
                                            <span className="text-[8px] font-black uppercase tracking-widest text-[var(--admin-text-muted)]">Core://</span>
                                            <span className="text-[8px] font-bold text-[var(--admin-text-primary)]">{category.slug}</span>
                                        </div>
                                    </div>

                                    {category.description && (
                                        <p className="text-[11px] text-[var(--admin-text-muted)] font-medium line-clamp-2 leading-relaxed mb-6 opacity-60">
                                            {category.description}
                                        </p>
                                    )}

                                    <div className="flex items-center justify-between py-4 border-y border-[var(--admin-border)]/50 mb-6">
                                        <div>
                                            <p className="text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest mb-1 opacity-40">Loadout</p>
                                            <div className="flex items-center gap-2">
                                                <span className="text-sm font-black text-[var(--admin-text-primary)]">{category._count?.products || 0}</span>
                                                <span className="text-[8px] font-bold text-[var(--admin-text-muted)] uppercase opacity-30 tracking-widest">Units</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest mb-1 opacity-40">Priority</p>
                                            <span className="text-sm font-black text-[var(--admin-primary)] tracking-tighter">NODE_{category.displayOrder}</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <Link
                                            href={`/admin/categories/${category.id}/edit`}
                                            className="flex-1 py-3 bg-[var(--admin-border)]/20 text-[var(--admin-text-primary)] font-black rounded-xl hover:bg-[var(--admin-primary)] hover:text-white transition-all text-[9px] tracking-[0.2em] uppercase text-center border border-[var(--admin-border)]/50"
                                        >
                                            Modify Logic
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => deleteCategory(category.id, category.name)}
                                            className="w-10 h-10 flex items-center justify-center bg-rose-500/5 text-rose-500 rounded-xl border border-rose-500/10 hover:bg-rose-500 hover:text-white transition-all group/del"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="py-24 text-center bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] rounded-[2rem] shadow-xl relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-b from-[var(--admin-primary)]/5 to-transparent opacity-50" />
                        <div className="relative">
                            <div className="text-8xl mb-8 grayscale opacity-20">📁</div>
                            <h2 className="text-3xl font-black text-[var(--admin-text-primary)] mb-4 tracking-tighter uppercase italic">Archive Empty</h2>
                            <p className="text-[var(--admin-text-muted)] font-black mb-10 uppercase tracking-[0.2em] text-[10px] opacity-40">Initialize your taxonomy node matrix to begin cataloging</p>
                            <Link
                                href="/admin/categories/new"
                                className="inline-block px-10 py-4 bg-[var(--admin-primary)] text-white font-black rounded-xl shadow-glow hover:scale-105 active:scale-95 transition-all text-[10px] tracking-[0.3em] uppercase"
                            >
                                Init Taxonomy Matrix
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
