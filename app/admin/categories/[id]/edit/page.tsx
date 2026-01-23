"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import CategoryImageUploader from "@/components/admin/CategoryImageUploader";

export default function EditCategoryPage() {
    const router = useRouter();
    const params = useParams();
    const categoryId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [tenantId, setTenantId] = useState("");
    const [categories, setCategories] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        slug: "",
        icon: "",
        image: "",
        parentId: "",
        isFeatured: false,
        isActive: true,
        displayOrder: 0
    });

    useEffect(() => {
        fetch("/api/tenants/latest")
            .then((res) => res.json())
            .then((data) => {
                if (data.tenant) {
                    setTenantId(data.tenant.id);
                    loadCategories(data.tenant.id);
                    loadCategory();
                }
            })
            .catch((err) => console.error("Error loading tenant:", err));
    }, [categoryId]);

    const loadCategories = async (tid: string) => {
        try {
            const res = await fetch(`/api/categories?tenantId=${tid}`);
            const data = await res.json();
            setCategories(data.categories || []);
        } catch (err) {
            console.error("Error loading categories:", err);
        }
    };

    const loadCategory = async () => {
        try {
            const res = await fetch(`/api/categories/${categoryId}`);
            const data = await res.json();

            if (data.category) {
                const c = data.category;
                setFormData({
                    name: c.name,
                    description: c.description || "",
                    slug: c.slug,
                    icon: c.icon || "",
                    image: c.image || "",
                    parentId: c.parentId || "",
                    isFeatured: c.isFeatured,
                    isActive: c.isActive,
                    displayOrder: c.displayOrder || 0
                });
            }
        } catch (err) {
            console.error("Error loading category:", err);
            alert("Failed to load category");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const res = await fetch(`/api/categories/${categoryId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    parentId: formData.parentId || null,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                alert("✅ Category updated successfully!");
                router.push("/admin/categories");
            } else {
                alert(`❌ Error: ${data.error}`);
            }
        } catch (err) {
            console.error("Error updating category:", err);
            alert("❌ Failed to update category");
        } finally {
            setSaving(false);
        }
    };

    const generateSlug = (name: string) => {
        return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--admin-bg-base)] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-2 border-[var(--admin-border)] border-t-[var(--admin-primary)] rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.4em] opacity-40">Accessing Node Database...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--admin-bg-base)] pb-20">
            {/* Header */}
            <header className="bg-[var(--admin-bg-surface)]/80 backdrop-blur-xl border-b border-[var(--admin-border)] sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-6">
                            <Link
                                href="/admin/categories"
                                className="w-9 h-9 bg-[var(--admin-bg-base)] border border-[var(--admin-border)] rounded-lg flex items-center justify-center text-[var(--admin-text-muted)] hover:bg-[var(--admin-primary)] hover:text-white transition-all shadow-inner group"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="group-hover:scale-110 transition-transform"><path d="m15 18-6-6 6-6" /></svg>
                            </Link>
                            <div>
                                <h1 className="text-base font-black tracking-tight text-[var(--admin-text-primary)] uppercase italic leading-none">
                                    Modify <span className="text-[var(--admin-primary)]">Node</span>
                                </h1>
                                <p className="text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest mt-1 opacity-40">Update Category Logic State</p>
                            </div>
                        </div>
                        <div className="flex gap-3">
                            <Link
                                href="/admin/categories"
                                className="px-5 py-2.5 bg-[var(--admin-bg-base)] text-[var(--admin-text-muted)] font-black rounded-xl hover:bg-[var(--admin-border)] transition-all text-[9px] tracking-widest uppercase border border-[var(--admin-border)]"
                            >
                                Cancel
                            </Link>
                            <button
                                onClick={handleSubmit}
                                disabled={saving}
                                className="px-6 py-2.5 bg-[var(--admin-primary)] text-white font-black rounded-xl shadow-glow hover:scale-[1.02] active:scale-95 transition-all text-[9px] tracking-widest uppercase disabled:opacity-50"
                            >
                                {saving ? "Syncing..." : "Sync Changes"}
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Content */}
            <div className="max-w-6xl mx-auto px-6 mt-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">

                    {/* Main Form */}
                    <div className="lg:col-span-8 space-y-8">

                        {/* Section 01: Basics */}
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-8 flex items-center gap-3 opacity-40">
                                <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">01</span>
                                Essential Logic
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">
                                        Node Designation *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-black text-base text-[var(--admin-text-primary)] shadow-inner"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">
                                        System Protocol (Slug)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.slug}
                                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-muted)] shadow-inner opacity-70"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">
                                        Data Summary
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={4}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-medium text-[var(--admin-text-primary)] shadow-inner text-sm"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 02: Visual Assets */}
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-8 flex items-center gap-3 opacity-40">
                                <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">02</span>
                                Interface Assets
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">
                                        Symbol / Glyph
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.icon}
                                        onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-2xl shadow-inner w-24 text-center"
                                        maxLength={2}
                                    />
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">
                                        Visual Matrix (Banner)
                                    </label>
                                    <div className="rounded-2xl border border-[var(--admin-border)] overflow-hidden shadow-inner">
                                        <CategoryImageUploader
                                            value={formData.image}
                                            onChange={(url) => setFormData({ ...formData, image: url })}
                                            tenantId={tenantId}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="lg:col-span-4 space-y-8">
                        {/* Section 03: Organization */}
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-8 flex items-center gap-3 opacity-40">
                                <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">03</span>
                                Hierarchy
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">
                                        Parent Origin
                                    </label>
                                    <select
                                        value={formData.parentId}
                                        onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] shadow-inner appearance-none"
                                    >
                                        <option value="">None (Top Level)</option>
                                        {categories
                                            .filter(c => !c.parentId && c.id !== categoryId)
                                            .map((cat) => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))
                                        }
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">
                                        Priority Index
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.displayOrder}
                                        onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-black text-[var(--admin-text-primary)] shadow-inner"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 04: Visibility */}
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-8 flex items-center gap-3 opacity-40">
                                <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">04</span>
                                Broadcasting
                            </h2>

                            <div className="space-y-4">
                                <label className="group flex items-center justify-between p-4 rounded-2xl hover:bg-[var(--admin-bg-base)]/30 cursor-pointer transition-all border border-transparent hover:border-[var(--admin-border)]/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-[var(--admin-primary)]/10 rounded-xl flex items-center justify-center text-xl shadow-glow">⭐</div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-[var(--admin-text-primary)] uppercase">Promoted Node</span>
                                            <span className="text-[8px] text-[var(--admin-text-muted)] font-bold uppercase opacity-50">Priority Display</span>
                                        </div>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={formData.isFeatured}
                                        onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                                        className="w-10 h-6 bg-[var(--admin-border)] checked:bg-[var(--admin-primary)] rounded-full appearance-none transition-all cursor-pointer relative after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:w-4 after:h-4 after:rounded-full after:transition-all checked:after:translate-x-4 shadow-inner"
                                    />
                                </label>

                                <label className="group flex items-center justify-between p-4 rounded-2xl hover:bg-[var(--admin-bg-base)]/30 cursor-pointer transition-all border border-transparent hover:border-[var(--admin-border)]/50">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-xl">🌐</div>
                                        <div className="flex flex-col">
                                            <span className="text-[10px] font-black text-[var(--admin-text-primary)] uppercase">Active Link</span>
                                            <span className="text-[8px] text-[var(--admin-text-muted)] font-bold uppercase opacity-50">Visible to Public</span>
                                        </div>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={formData.isActive}
                                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                        className="w-10 h-6 bg-[var(--admin-border)] checked:bg-emerald-500 rounded-full appearance-none transition-all cursor-pointer relative after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:w-4 after:h-4 after:rounded-full after:transition-all checked:after:translate-x-4 shadow-inner"
                                    />
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
