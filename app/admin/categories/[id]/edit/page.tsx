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
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-4" />
                    <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Loading Category...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-20">
                        <div className="flex items-center gap-6">
                            <Link
                                href="/admin/categories"
                                className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-500 hover:bg-purple-600 hover:text-white transition-all duration-300"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                            </Link>
                            <h1 className="text-2xl font-black tracking-tight text-gray-900 uppercase italic">
                                Edit <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Category</span>
                            </h1>
                        </div>
                        <div className="flex gap-3">
                            <Link
                                href="/admin/categories"
                                className="px-6 py-2.5 bg-gray-100 text-gray-600 font-black rounded-xl hover:bg-gray-200 transition-all text-xs tracking-widest uppercase"
                            >
                                Cancel
                            </Link>
                            <button
                                onClick={handleSubmit}
                                disabled={saving}
                                className="px-8 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black rounded-xl hover:shadow-[0_8px_30px_rgb(147,51,234,0.3)] transition-all transform hover:-translate-y-0.5 active:scale-95 text-xs tracking-widest uppercase disabled:opacity-50"
                            >
                                {saving ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Content */}
            <div className="max-w-5xl mx-auto px-4 mt-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

                    {/* Main Form */}
                    <div className="lg:col-span-2 space-y-10">

                        {/* Section 01: Basics */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                <span className="w-6 h-6 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center text-[10px]">01</span>
                                Essential Details
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                        Category Name *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                        URL Slug
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.slug}
                                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-400"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                        Description
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={4}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 02: Visual Assets */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                <span className="w-6 h-6 bg-pink-100 text-pink-600 rounded-lg flex items-center justify-center text-[10px]">02</span>
                                Visual Assets
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                        Icon (Emoji or Symbol)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.icon}
                                        onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900 text-2xl"
                                        maxLength={2}
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                        Banner Image
                                    </label>
                                    <CategoryImageUploader
                                        value={formData.image}
                                        onChange={(url) => setFormData({ ...formData, image: url })}
                                        tenantId={tenantId}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-10">
                        {/* Section 03: Organization */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-[10px]">03</span>
                                Organization
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                        Parent Category
                                    </label>
                                    <select
                                        value={formData.parentId}
                                        onChange={(e) => setFormData({ ...formData, parentId: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900"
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
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                        Display Order
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.displayOrder}
                                        onChange={(e) => setFormData({ ...formData, displayOrder: parseInt(e.target.value) })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section 04: Visibility */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                <span className="w-6 h-6 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center text-[10px]">04</span>
                                Visibility
                            </h2>

                            <div className="space-y-4">
                                <label className="group flex items-center justify-between p-4 rounded-2xl hover:bg-amber-50 cursor-pointer transition-all border border-transparent hover:border-amber-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center text-sm">⭐</div>
                                        <span className="text-[10px] font-black text-gray-900 uppercase">Featured Category</span>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={formData.isFeatured}
                                        onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                                        className="w-10 h-6 bg-gray-200 checked:bg-amber-500 rounded-full appearance-none transition-all cursor-pointer relative after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:w-4 after:h-4 after:rounded-full after:transition-all checked:after:translate-x-4 shadow-inner"
                                    />
                                </label>

                                <label className="group flex items-center justify-between p-4 rounded-2xl hover:bg-emerald-50 cursor-pointer transition-all border border-transparent hover:border-emerald-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center text-sm">🌐</div>
                                        <span className="text-[10px] font-black text-gray-900 uppercase">Active Status</span>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={formData.isActive}
                                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                        className="w-10 h-6 bg-gray-200 checked:bg-emerald-500 rounded-full appearance-none transition-all cursor-pointer relative after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:w-4 after:h-4 after:rounded-full after:transition-all checked:after:translate-x-4 shadow-inner"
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
