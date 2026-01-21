"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

export default function CategoriesManagement() {
    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [tenantId, setTenantId] = useState("");

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const tenantRes = await fetch("/api/tenants/latest");
            const tenantData = await tenantRes.json();

            if (tenantData.tenant) {
                setTenantId(tenantData.tenant.id);

                const catRes = await fetch(`/api/categories?tenantId=${tenantData.tenant.id}`);
                const catData = await catRes.json();
                setCategories(catData.categories || []);
            }
        } catch (err) {
            console.error("Error loading data:", err);
        } finally {
            setLoading(false);
        }
    };

    const deleteCategory = async (id: string, name: string) => {
        if (!confirm(`Are you sure you want to delete "${name}"?`)) return;

        try {
            const res = await fetch(`/api/categories/${id}`, {
                method: "DELETE",
            });

            const data = await res.json();

            if (res.ok) {
                alert("✅ Category deleted successfully!");
                loadData();
            } else {
                alert(`❌ Error: ${data.error}`);
            }
        } catch (err) {
            console.error("Error deleting category:", err);
            alert("❌ Failed to delete category");
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-4" />
                    <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Loading categories...</p>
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
                        <div className="flex items-center gap-8">
                            <h1 className="text-2xl font-black tracking-tight text-gray-900 uppercase italic">
                                <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Categories</span> Management
                            </h1>
                        </div>
                        <Link
                            href="/admin/categories/new"
                            className="px-8 py-3 bg-black text-white font-black rounded-xl hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)] transition-all transform hover:-translate-y-0.5 active:scale-95 text-xs tracking-widest uppercase flex items-center gap-2"
                        >
                            <span>+</span> Add Category
                        </Link>
                    </div>
                </div>
            </header>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {categories.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                        {categories.map((category) => (
                            <div
                                key={category.id}
                                className="group bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] transition-all duration-500"
                            >
                                {/* Banner Preview */}
                                <div className="aspect-video w-full bg-gray-100 relative overflow-hidden">
                                    {category.image ? (
                                        <img
                                            src={category.image}
                                            alt={category.name}
                                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-6xl opacity-20 grayscale">
                                            {category.icon || "📁"}
                                        </div>
                                    )}
                                    <div className="absolute top-4 left-4 flex gap-2">
                                        {category.isFeatured && (
                                            <span className="px-3 py-1 bg-amber-500 text-white text-[8px] font-black uppercase tracking-widest rounded-lg shadow-lg">
                                                Featured
                                            </span>
                                        )}
                                        {!category.isActive && (
                                            <span className="px-3 py-1 bg-gray-500 text-white text-[8px] font-black uppercase tracking-widest rounded-lg shadow-lg">
                                                Hidden
                                            </span>
                                        )}
                                    </div>
                                    <div className="absolute bottom-4 right-4 w-12 h-12 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center text-2xl shadow-xl">
                                        {category.icon || "📁"}
                                    </div>
                                </div>

                                <div className="p-8">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex-1">
                                            <h3 className="text-xl font-black text-gray-900 group-hover:text-purple-600 transition-colors uppercase italic tracking-tight">{category.name}</h3>
                                            <div className="flex items-center gap-2 mt-1">
                                                <span className="text-[10px] font-bold text-gray-400 font-mono tracking-tighter uppercase">Slug:</span>
                                                <span className="text-[10px] font-black text-purple-600/50">{category.slug}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {category.description && (
                                        <p className="text-sm text-gray-500 line-clamp-2 mb-6 font-medium leading-relaxed">
                                            {category.description}
                                        </p>
                                    )}

                                    <div className="flex items-center gap-6 mb-8 py-4 border-y border-gray-50">
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Inventory</span>
                                            <span className="text-sm font-black text-gray-900">{category._count?.products || 0} Products</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Priority</span>
                                            <span className="text-sm font-black text-gray-900">#{category.displayOrder}</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <Link
                                            href={`/admin/categories/${category.id}/edit`}
                                            className="flex-1 py-3 bg-gray-50 text-gray-900 font-black rounded-xl hover:bg-purple-600 hover:text-white transition-all text-[10px] tracking-widest uppercase text-center"
                                        >
                                            Modify
                                        </Link>
                                        <button
                                            onClick={() => deleteCategory(category.id, category.name)}
                                            className="w-12 h-12 bg-gray-50 text-gray-400 font-black rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-all flex items-center justify-center"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-32 bg-white rounded-[3rem] shadow-sm border border-gray-100">
                        <div className="text-8xl mb-8 animate-bounce">📁</div>
                        <h2 className="text-4xl font-black text-gray-900 mb-4 uppercase italic tracking-tight">Empty Archive</h2>
                        <p className="text-gray-500 mb-10 font-medium tracking-wide">Ready to categorize your luxury inventory?</p>
                        <Link
                            href="/admin/categories/new"
                            className="inline-block px-12 py-5 bg-black text-white font-black rounded-2xl hover:shadow-[0_20px_50px_rgba(0,0,0,0.15)] transition-all transform hover:-translate-y-1 active:scale-95 text-sm tracking-[0.2em] uppercase"
                        >
                            Init Category Layer
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
