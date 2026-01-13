"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NewCategoryPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [tenantId, setTenantId] = useState("");
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        slug: "",
        icon: "",
        isFeatured: false,
    });

    useEffect(() => {
        fetch("/api/tenants/latest")
            .then((res) => res.json())
            .then((data) => {
                if (data.tenant) {
                    setTenantId(data.tenant.id);
                }
            })
            .catch((err) => console.error("Error loading tenant:", err));
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch("/api/categories", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    tenantId,
                }),
            });

            const data = await res.json();

            if (res.ok) {
                alert("✅ Category created successfully!");
                router.push("/admin/categories");
            } else {
                alert(`❌ Error: ${data.error}`);
            }
        } catch (err) {
            console.error("Error creating category:", err);
            alert("❌ Failed to create category");
        } finally {
            setLoading(false);
        }
    };

    const generateSlug = (name: string) => {
        return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    };

    const handleNameChange = (name: string) => {
        setFormData({
            ...formData,
            name,
            slug: formData.slug || generateSlug(name),
        });
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <header className="bg-white border-b sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-4">
                            <Link href="/admin/categories" className="text-purple-600 hover:underline">
                                ← Back to Categories
                            </Link>
                            <h1 className="text-2xl font-bold text-gray-900">Add New Category</h1>
                        </div>
                    </div>
                </div>
            </header>

            {/* Form */}
            <div className="max-w-2xl mx-auto px-4 py-8">
                <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border p-8 space-y-6">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 mb-4">Category Information</h2>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Category Name *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => handleNameChange(e.target.value)}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                    placeholder="e.g., Electronics"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Slug
                                </label>
                                <input
                                    type="text"
                                    value={formData.slug}
                                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                    placeholder="Auto-generated from name"
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    URL-friendly version (auto-generated if empty)
                                </p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Description
                                </label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={3}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                    placeholder="Describe this category..."
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Icon (Emoji)
                                </label>
                                <input
                                    type="text"
                                    value={formData.icon}
                                    onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                    placeholder="e.g., 📱, 👗, 🛋️"
                                    maxLength={2}
                                />
                                <p className="text-xs text-gray-500 mt-1">
                                    💡 Use an emoji to represent this category
                                </p>
                            </div>

                            <div className="flex items-center gap-3 pt-4">
                                <input
                                    type="checkbox"
                                    id="featured"
                                    checked={formData.isFeatured}
                                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                                    className="w-5 h-5 text-purple-600 rounded focus:ring-2 focus:ring-purple-600"
                                />
                                <label htmlFor="featured" className="text-sm font-medium text-gray-700">
                                    ⭐ Feature this category on homepage
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Submit */}
                    <div className="border-t pt-6 flex gap-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-lg hover:shadow-xl transition-all disabled:opacity-50"
                        >
                            {loading ? "Creating..." : "✅ Create Category"}
                        </button>
                        <Link
                            href="/admin/categories"
                            className="px-8 py-4 border-2 border-gray-300 text-gray-700 font-bold rounded-lg hover:border-purple-600 transition-all text-center"
                        >
                            Cancel
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}
