"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";

export default function EditProductPage() {
    const router = useRouter();
    const params = useParams();
    const productId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        comparePrice: "",
        categoryId: "",
        stock: "",
        sku: "",
        isFeatured: false,
        isActive: true,
        tags: "",
        images: [{ url: "", alt: "" }],
    });

    useEffect(() => {
        loadProduct();
    }, [productId]);

    const loadProduct = async () => {
        try {
            // Load product
            const productRes = await fetch(`/api/products/${productId}`);
            const productData = await productRes.json();

            if (productData.product) {
                const p = productData.product;
                setFormData({
                    name: p.name,
                    description: p.description || "",
                    price: p.price.toString(),
                    comparePrice: p.comparePrice?.toString() || "",
                    categoryId: p.categoryId,
                    stock: p.stock.toString(),
                    sku: p.sku || "",
                    isFeatured: p.isFeatured,
                    isActive: p.isActive,
                    tags: p.tags || "",
                    images: p.images.length > 0
                        ? p.images.map((img: any) => ({ url: img.url, alt: img.alt || "" }))
                        : [{ url: "", alt: "" }],
                });

                // Load categories
                const catRes = await fetch(`/api/categories?tenantId=${p.tenantId}`);
                const catData = await catRes.json();
                setCategories(catData.categories || []);
            }
        } catch (err) {
            console.error("Error loading product:", err);
            alert("Failed to load product");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const res = await fetch(`/api/products/${productId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    images: formData.images.filter((img) => img.url),
                }),
            });

            const data = await res.json();

            if (res.ok) {
                alert("✅ Product updated successfully!");
                router.push("/admin/products");
            } else {
                alert(`❌ Error: ${data.error}`);
            }
        } catch (err) {
            console.error("Error updating product:", err);
            alert("❌ Failed to update product");
        } finally {
            setSaving(false);
        }
    };

    const addImageField = () => {
        setFormData({
            ...formData,
            images: [...formData.images, { url: "", alt: "" }],
        });
    };

    const removeImageField = (index: number) => {
        setFormData({
            ...formData,
            images: formData.images.filter((_, i) => i !== index),
        });
    };

    const updateImage = (index: number, field: string, value: string) => {
        const newImages = [...formData.images];
        newImages[index] = { ...newImages[index], [field]: value };
        setFormData({ ...formData, images: newImages });
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center font-bold text-gray-400 animate-pulse text-xl">
                    <span className="text-4xl block mb-2">⚡</span>
                    PREPARING PRODUCT...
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
                                href="/admin/products"
                                className="w-10 h-10 bg-gray-100 rounded-xl flex items-center justify-center text-gray-500 hover:bg-purple-600 hover:text-white transition-all duration-300"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                            </Link>
                            <h1 className="text-2xl font-black tracking-tight text-gray-900 uppercase italic">
                                Edit <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Product</span>
                            </h1>
                        </div>
                        <div className="flex gap-3">
                            <Link
                                href="/admin/products"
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

                    {/* Main Form Content */}
                    <div className="lg:col-span-2 space-y-10">

                        {/* Section: Basic Info */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                <span className="w-6 h-6 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center text-[10px]">01</span>
                                Essential Details
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                        Product Reference Name
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900 placeholder-gray-300"
                                        placeholder="Enter product title..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                        Story & Description
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={6}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900 placeholder-gray-300"
                                        placeholder="Tell your customers about this product..."
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                            Category Segment
                                        </label>
                                        <select
                                            required
                                            value={formData.categoryId}
                                            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                            className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900"
                                        >
                                            <option value="">Choose category</option>
                                            {categories.map((cat) => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                            Stock Keeping Unit (SKU)
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.sku}
                                            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                            className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900"
                                            placeholder="e.g. PRD-2024-X1"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section: Image Gallery */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] flex items-center gap-2">
                                    <span className="w-6 h-6 bg-pink-100 text-pink-600 rounded-lg flex items-center justify-center text-[10px]">02</span>
                                    Visual Assets
                                </h2>
                                <button
                                    type="button"
                                    onClick={addImageField}
                                    className="px-4 py-2 bg-purple-50 text-purple-600 rounded-xl hover:bg-purple-100 transition-all text-[10px] font-black uppercase tracking-widest"
                                >
                                    + Add New Asset
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {formData.images.map((image, index) => (
                                    <div
                                        key={index}
                                        className={`group relative p-6 rounded-3xl border transition-all duration-500 ${index === 0
                                            ? 'bg-gradient-to-br from-purple-50/50 to-pink-50/50 border-purple-100'
                                            : 'bg-white border-gray-100 hover:border-purple-200'
                                            }`}
                                    >
                                        {/* Image Preview Container */}
                                        <div className="aspect-square rounded-2xl overflow-hidden bg-white shadow-inner mb-6 relative group-hover:scale-[1.02] transition-transform duration-500">
                                            {image.url ? (
                                                (image.url.startsWith('http') || image.url.startsWith('data:')) ? (
                                                    <img
                                                        src={image.url}
                                                        alt="preview"
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                            e.currentTarget.parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center text-4xl">❌</div>';
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-6xl select-none text-gray-300">🖼️</div>
                                                )
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-200 text-4xl font-black italic">EMPTY</div>
                                            )}

                                            {/* Top Badges */}
                                            <div className="absolute top-4 left-4 flex gap-2">
                                                <span className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase border backdrop-blur-md ${index === 0 ? 'bg-purple-600 text-white border-purple-500' : 'bg-white/80 text-gray-500 border-gray-200'
                                                    }`}>
                                                    {index === 0 ? 'COVER' : `ASSET ${index + 1}`}
                                                </span>
                                            </div>

                                            {/* Remove Button Overlay */}
                                            {formData.images.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removeImageField(index)}
                                                    className="absolute top-4 right-4 w-8 h-8 bg-white/90 backdrop-blur-md text-rose-500 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                                                </button>
                                            )}
                                        </div>

                                        {/* Inputs */}
                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 block ml-1">Asset URL / Emoji</label>
                                                <input
                                                    type="text"
                                                    value={image.url}
                                                    onChange={(e) => updateImage(index, "url", e.target.value)}
                                                    placeholder="https://... or ✨"
                                                    className="w-full px-4 py-3 bg-white/80 border border-gray-100 rounded-xl text-xs font-bold focus:ring-2 focus:ring-purple-100 transition-all"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 block ml-1">Alt Text</label>
                                                <input
                                                    type="text"
                                                    value={image.alt}
                                                    onChange={(e) => updateImage(index, "alt", e.target.value)}
                                                    placeholder="Image description..."
                                                    className="w-full px-4 py-3 bg-white/80 border border-gray-100 rounded-xl text-xs font-bold focus:ring-2 focus:ring-purple-100 transition-all"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar: Pricing & Meta */}
                    <div className="space-y-10">
                        {/* Section: Pricing */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                <span className="w-6 h-6 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center text-[10px]">03</span>
                                Revenue & Logic
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">List Price ($)</label>
                                    <div className="relative">
                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-gray-400 text-lg">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            required
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                            className="w-full pl-10 pr-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-black text-xl text-gray-900"
                                            placeholder="49.99"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Strike-through Price ($)</label>
                                    <div className="relative">
                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-gray-300 text-lg">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={formData.comparePrice}
                                            onChange={(e) => setFormData({ ...formData, comparePrice: e.target.value })}
                                            className="w-full pl-10 pr-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-400 line-through"
                                            placeholder="59.99"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Available Inventory</label>
                                    <input
                                        type="number"
                                        value={formData.stock}
                                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-black text-gray-700"
                                        placeholder="0"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section: Discovery & Meta */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                <span className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center text-[10px]">04</span>
                                Discoverability
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Search Keywords (Tags)</label>
                                    <textarea
                                        value={formData.tags}
                                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-700 text-sm"
                                        placeholder="summer, limited, luxury..."
                                        rows={3}
                                    />
                                </div>

                                <div className="space-y-4 pt-4 border-t border-gray-50">
                                    <label className="group flex items-center justify-between p-4 rounded-2xl hover:bg-amber-50 cursor-pointer transition-all border border-transparent hover:border-amber-100">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-xl">⭐</div>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-gray-900 uppercase">Featured Unit</span>
                                                <span className="text-[10px] text-gray-400 font-bold">Top of catalog display</span>
                                            </div>
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={formData.isFeatured}
                                            onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                                            className="w-10 h-6 bg-gray-200 checked:bg-amber-500 rounded-full appearance-none transition-all cursor-pointer relative after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:w-4 after:h-4 after:rounded-full after:transition-all checked:after:translate-x-4 shadow-inner"
                                        />
                                    </label>

                                    <label className="group flex items-center justify-between p-4 rounded-2xl hover:bg-emerald-50 cursor-pointer transition-all border border-transparent hover:border-emerald-100">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center text-xl">🌐</div>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-gray-900 uppercase">Live Publicly</span>
                                                <span className="text-[10px] text-gray-400 font-bold">Visible to customers</span>
                                            </div>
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

            <style jsx global>{`
                input[type="number"]::-webkit-inner-spin-button,
                input[type="number"]::-webkit-outer-spin-button {
                    -webkit-appearance: none;
                    margin: 0;
                }
            `}</style>
        </div>
    );
}
