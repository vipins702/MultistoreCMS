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
        <div className="space-y-8">
            {/* Premium Header */}
            <div className="relative overflow-hidden rounded-[2.5rem] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] shadow-2xl p-10">
                <div className="absolute inset-0 bg-gradient-to-br from-[var(--admin-primary)]/5 via-transparent to-transparent opacity-50" />
                <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-8">
                        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[var(--admin-primary)] to-[var(--admin-primary)]/60 flex items-center justify-center text-white text-4xl shadow-2xl rotate-3">
                            📁
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-[var(--admin-text-primary)] tracking-tight uppercase italic leading-none mb-3">
                                Category <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Vault</span>
                            </h1>
                            <div className="flex items-center gap-3">
                                <span className="px-4 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
                                    {categories.length} Taxonomies ACTIVE
                                </span>
                            </div>
                        </div>
                    </div>
                    <Link
                        href="/admin/categories/new"
                        className="group relative px-10 py-5 bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] font-black rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-xs tracking-[0.2em] uppercase overflow-hidden"
                    >
                        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        <span className="relative">+ Add Category</span>
                    </Link>
                </div>
            </div>

            {/* Premium Category Grid */}
            <div className="px-4 py-6">
                {categories.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                        {categories.map((category) => (
                            <div
                                key={category.id}
                                className="group relative bg-[var(--admin-bg-surface)] rounded-[2.5rem] border border-[var(--admin-border)] overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-[var(--admin-primary)]/10 hover:-translate-y-2"
                            >
                                {/* Media Layer */}
                                <div className="aspect-[16/10] relative overflow-hidden bg-[var(--admin-border)]/20">
                                    {category.image ? (
                                        <img
                                            src={category.image}
                                            alt={category.name}
                                            className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-7xl opacity-10 group-hover:scale-125 transition-transform duration-700">
                                            {category.icon || "📁"}
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--admin-bg-surface)] via-transparent to-transparent opacity-60" />

                                    {/* Glass Badges */}
                                    <div className="absolute top-6 left-6 flex gap-3">
                                        {category.isFeatured && (
                                            <div className="px-4 py-1.5 bg-amber-500/20 backdrop-blur-md border border-amber-500/30 rounded-xl">
                                                <span className="text-[10px] font-900 text-amber-500 uppercase tracking-widest">Featured</span>
                                            </div>
                                        )}
                                        {!category.isActive && (
                                            <div className="px-4 py-1.5 bg-rose-500/20 backdrop-blur-md border border-rose-500/30 rounded-xl">
                                                <span className="text-[10px] font-900 text-rose-500 uppercase tracking-widest">Hidden</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="absolute -bottom-6 right-8 w-16 h-16 bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] shadow-2xl rounded-2xl flex items-center justify-center text-3xl group-hover:rotate-12 transition-transform duration-500">
                                        {category.icon || "📁"}
                                    </div>
                                </div>

                                {/* Content Layer */}
                                <div className="p-10 pt-12">
                                    <h3 className="text-2xl font-black text-[var(--admin-text-primary)] mb-2 uppercase italic tracking-tighter group-hover:text-[var(--admin-primary)] transition-colors">
                                        {category.name}
                                    </h3>
                                    <div className="flex items-center gap-2 mb-6 opacity-40">
                                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[var(--admin-text-muted)]">Slug:</span>
                                        <span className="text-[10px] font-bold text-[var(--admin-text-primary)]">{category.slug}</span>
                                    </div>

                                    {category.description && (
                                        <p className="text-sm text-[var(--admin-text-muted)] font-600 line-clamp-2 leading-relaxed mb-8">
                                            {category.description}
                                        </p>
                                    )}

                                    <div className="flex items-center justify-between py-6 border-y border-[var(--admin-border)]/50 mb-8">
                                        <div>
                                            <p className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-1">Inventory</p>
                                            <div className="flex items-center gap-2">
                                                <span className="text-lg font-black text-[var(--admin-text-primary)]">{category._count?.products || 0}</span>
                                                <span className="text-[10px] font-700 text-[var(--admin-text-muted)] uppercase opacity-50">Assets</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-1">Rank</p>
                                            <span className="text-lg font-black text-[var(--admin-primary)]">#{category.displayOrder}</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-4">
                                        <Link
                                            href={`/admin/categories/${category.id}/edit`}
                                            className="flex-1 py-4 bg-[var(--admin-border)]/30 text-[var(--admin-text-primary)] font-900 rounded-2xl hover:bg-[var(--admin-primary)] hover:text-white transition-all text-[10px] tracking-widest uppercase text-center border border-[var(--admin-border)]"
                                        >
                                            Modify Logic
                                        </Link>
                                        <button
                                            onClick={() => deleteCategory(category.id, category.name)}
                                            className="w-14 h-14 flex items-center justify-center bg-rose-500/5 text-rose-500 rounded-2xl border border-rose-500/10 hover:bg-rose-500 hover:text-white transition-all duration-300"
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="py-40 text-center bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] rounded-[4rem] shadow-2xl relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-b from-[var(--admin-primary)]/5 to-transparent" />
                        <div className="relative">
                            <div className="text-[120px] mb-8 grayscale mix-blend-overlay">📁</div>
                            <h2 className="text-5xl font-black text-[var(--admin-text-primary)] mb-4 tracking-tighter uppercase italic">Null Archive Detected</h2>
                            <p className="text-[var(--admin-text-muted)] font-700 mb-12 uppercase tracking-widest text-xs opacity-60">Initialize your product taxonomy layer to begin</p>
                            <Link
                                href="/admin/categories/new"
                                className="inline-block px-12 py-6 bg-[var(--admin-primary)] text-white font-black rounded-3xl shadow-2xl shadow-[var(--admin-primary)]/20 hover:scale-110 active:scale-95 transition-all text-xs tracking-[0.3em] uppercase"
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
