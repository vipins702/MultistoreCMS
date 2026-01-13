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
                    <div className="text-6xl mb-4">⏳</div>
                    <p className="text-xl text-gray-600">Loading categories...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-8">
                            <Link href="/admin" className="text-2xl font-bold text-gray-900">
                                <span className="text-purple-600">Categories</span> Management
                            </Link>
                        </div>
                        <Link
                            href="/admin/categories/new"
                            className="px-6 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-full hover:shadow-lg transition-all"
                        >
                            + Add Category
                        </Link>
                    </div>
                </div>
            </header>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {categories.length > 0 ? (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {categories.map((category) => (
                            <div
                                key={category.id}
                                className="bg-white rounded-xl shadow-sm border p-6 hover:shadow-lg transition-all"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="flex-1">
                                        <h3 className="text-xl font-bold text-gray-900 mb-2">{category.name}</h3>
                                        <p className="text-sm text-gray-600 mb-2">{category.slug}</p>
                                        {category.description && (
                                            <p className="text-sm text-gray-500 line-clamp-2">{category.description}</p>
                                        )}
                                    </div>
                                    {category.icon && (
                                        <div className="text-4xl ml-4">{category.icon}</div>
                                    )}
                                </div>

                                <div className="flex items-center gap-4 mb-4">
                                    <div className="flex items-center gap-2">
                                        <span className="text-2xl">📦</span>
                                        <span className="text-sm font-medium text-gray-600">
                                            {category._count?.products || 0} products
                                        </span>
                                    </div>
                                    {category.isFeatured && (
                                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded">
                                            ⭐ Featured
                                        </span>
                                    )}
                                </div>

                                <div className="flex gap-2">
                                    <Link
                                        href={`/admin/categories/${category.id}/edit`}
                                        className="flex-1 py-2 bg-blue-100 text-blue-600 font-semibold rounded-lg hover:bg-blue-200 transition-all text-center"
                                    >
                                        Edit
                                    </Link>
                                    <button
                                        onClick={() => deleteCategory(category.id, category.name)}
                                        className="flex-1 py-2 bg-red-100 text-red-600 font-semibold rounded-lg hover:bg-red-200 transition-all"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-white rounded-xl shadow-sm border">
                        <div className="text-8xl mb-6">📁</div>
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">No Categories Yet</h2>
                        <p className="text-xl text-gray-600 mb-8">Start organizing your products with categories!</p>
                        <Link
                            href="/admin/categories/new"
                            className="inline-block px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-full hover:shadow-xl transition-all"
                        >
                            + Add Your First Category
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
