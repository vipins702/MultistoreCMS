"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import ProductImageUploader from "@/components/admin/ProductImageUploader";

export default function EditProductPage() {
    const router = useRouter();
    const params = useParams();
    const productId = params.id as string;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);
    const [tenantId, setTenantId] = useState("");
    const [formData, setFormData] = useState<any>({
        name: "",
        description: "",
        shortDesc: "",
        price: "",
        comparePrice: "",
        costPrice: "",
        categoryId: "",
        stock: "",
        sku: "",
        brand: "",
        weight: "",
        lowStockThreshold: "5",
        barcode: "",
        status: "draft",
        isFeatured: false,
        isActive: true,
        tags: "",
        images: [{ url: "", alt: "" }],
        variants: []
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
                    shortDesc: p.shortDesc || "",
                    price: p.price.toString(),
                    comparePrice: p.comparePrice?.toString() || "",
                    costPrice: p.costPrice?.toString() || "",
                    categoryId: p.categoryId,
                    stock: p.stock.toString(),
                    sku: p.sku || "",
                    brand: p.brand || "",
                    weight: p.weight?.toString() || "",
                    lowStockThreshold: p.lowStockThreshold?.toString() || "5",
                    barcode: p.barcode || "",
                    status: p.status || "draft",
                    isFeatured: p.isFeatured,
                    isActive: p.isActive,
                    tags: p.tags || "",
                    images: p.images.length > 0
                        ? p.images.map((img: any) => ({ url: img.url, alt: img.alt || "" }))
                        : [{ url: "", alt: "" }],
                    variants: p.variants || []
                });

                // Store tenantId
                setTenantId(p.tenantId);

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
                    images: formData.images.filter((img: any) => img.url),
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
            images: formData.images.filter((_: any, i: number) => i !== index),
        });
    };

    const updateImage = (index: number, field: string, value: string) => {
        const newImages = [...formData.images];
        newImages[index] = { ...newImages[index], [field]: value };
        setFormData({ ...formData, images: newImages });
    };

    // Variant Helpers
    const addVariant = () => {
        setFormData({
            ...formData,
            variants: [
                ...formData.variants,
                { name: "", sku: "", price: "", stock: "0", attributes: {}, isActive: true }
            ]
        });
    };

    const removeVariant = (index: number) => {
        setFormData({
            ...formData,
            variants: formData.variants.filter((_: any, i: number) => i !== index)
        });
    };

    const updateVariant = (index: number, field: string, value: any) => {
        const newVariants = [...formData.variants];
        newVariants[index] = { ...newVariants[index], [field]: value };
        setFormData({ ...formData, variants: newVariants });
    };

    const updateVariantAttribute = (vIndex: number, key: string, value: string) => {
        const newVariants = [...formData.variants];
        const newAttributes = { ...newVariants[vIndex].attributes, [key]: value };
        newVariants[vIndex] = { ...newVariants[vIndex], attributes: newAttributes };
        setFormData({ ...formData, variants: newVariants });
    };

    const removeVariantAttribute = (vIndex: number, key: string) => {
        const newVariants = [...formData.variants];
        const newAttributes = { ...newVariants[vIndex].attributes };
        delete newAttributes[key];
        newVariants[vIndex] = { ...newVariants[vIndex], attributes: newAttributes };
        setFormData({ ...formData, variants: newVariants });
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
                                        The Story (Long Description)
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={6}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900 placeholder-gray-300"
                                        placeholder="Tell your customers about this product..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                        Quick Summary (Short Description) *
                                    </label>
                                    <textarea
                                        required
                                        value={formData.shortDesc}
                                        onChange={(e) => setFormData({ ...formData, shortDesc: e.target.value })}
                                        rows={2}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900 placeholder-gray-300"
                                        placeholder="A brief punchy summary for lists..."
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                            Category Domain
                                        </label>
                                        <select
                                            required
                                            value={formData.categoryId}
                                            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                            className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900"
                                        >
                                            <option value="">Choose category</option>
                                            {categories.map((cat: any) => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                            Brand / Manufacturer
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.brand}
                                            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                            className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900"
                                            placeholder="e.g. Pfizer, Sony, Nike"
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
                                {formData.images.map((image: any, index: number) => (
                                    <ProductImageUploader
                                        key={index}
                                        value={image.url}
                                        onChange={(url) => updateImage(index, "url", url)}
                                        tenantId={tenantId}
                                        index={index}
                                        isPrimary={index === 0}
                                        showRemove={formData.images.length > 1}
                                        onRemove={() => removeImageField(index)}
                                    />
                                ))}
                            </div>
                        </div>

                        {/* Section: Product Variants */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] flex items-center gap-2">
                                    <span className="w-6 h-6 bg-purple-100 text-purple-600 rounded-lg flex items-center justify-center text-[10px]">05</span>
                                    Product Variants (Options)
                                </h2>
                                <button
                                    type="button"
                                    onClick={addVariant}
                                    className="px-4 py-2 bg-purple-600 text-white rounded-xl hover:shadow-lg transition-all text-[10px] font-black uppercase tracking-widest"
                                >
                                    + Add Variant
                                </button>
                            </div>

                            {formData.variants.length === 0 ? (
                                <div className="text-center py-12 bg-gray-50 rounded-2xl border-2 border-dashed border-gray-200">
                                    <span className="text-4xl mb-4 block">🎭</span>
                                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No variants defined yet</p>
                                    <button onClick={addVariant} className="mt-4 text-purple-600 text-[10px] font-black underline uppercase tracking-widest">Create first option</button>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {formData.variants.map((variant: any, vIndex: number) => (
                                        <div key={vIndex} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 relative group">
                                            <button
                                                onClick={() => removeVariant(vIndex)}
                                                className="absolute top-4 right-4 text-rose-500 opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                                            </button>

                                            <div className="grid md:grid-cols-4 gap-4 mb-4">
                                                <div className="md:col-span-2">
                                                    <label className="text-[9px] font-black text-gray-400 uppercase mb-1 block">Variant Name (e.g. 1kg / Chocolate)</label>
                                                    <input
                                                        type="text"
                                                        value={variant.name}
                                                        onChange={(e) => updateVariant(vIndex, "name", e.target.value)}
                                                        className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold"
                                                        placeholder="Small / Red / 500mg"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[9px] font-black text-gray-400 uppercase mb-1 block">SKU Override</label>
                                                    <input
                                                        type="text"
                                                        value={variant.sku}
                                                        onChange={(e) => updateVariant(vIndex, "sku", e.target.value)}
                                                        className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold"
                                                        placeholder="SKU-VAR"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[9px] font-black text-gray-400 uppercase mb-1 block">Status</label>
                                                    <select
                                                        value={variant.isActive ? "active" : "inactive"}
                                                        onChange={(e) => updateVariant(vIndex, "isActive", e.target.value === "active")}
                                                        className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-bold"
                                                    >
                                                        <option value="active">Active</option>
                                                        <option value="inactive">Disabled</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[9px] font-black text-gray-400 uppercase mb-1 block">Variant Price ($)</label>
                                                    <input
                                                        type="number"
                                                        value={variant.price}
                                                        onChange={(e) => updateVariant(vIndex, "price", e.target.value)}
                                                        className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-black"
                                                        placeholder="Inherit base price"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[9px] font-black text-gray-400 uppercase mb-1 block">Stock Level</label>
                                                    <input
                                                        type="number"
                                                        value={variant.stock}
                                                        onChange={(e) => updateVariant(vIndex, "stock", e.target.value)}
                                                        className="w-full px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-black text-purple-600"
                                                    />
                                                </div>
                                            </div>

                                            {/* Attribute Builder */}
                                            <div className="mt-4 pt-4 border-t border-gray-100">
                                                <label className="text-[9px] font-black text-gray-400 uppercase mb-2 block">Technical Attributes (JSON)</label>
                                                <div className="flex flex-wrap gap-2 mb-3">
                                                    {Object.entries(variant.attributes || {}).map(([key, val]: [string, any]) => (
                                                        <div key={key} className="flex items-center gap-2 bg-white border border-purple-100 px-3 py-1 rounded-lg">
                                                            <span className="text-[10px] font-black text-purple-600 uppercase">{key}:</span>
                                                            <span className="text-[10px] font-bold text-gray-700">{val}</span>
                                                            <button onClick={() => removeVariantAttribute(vIndex, key)} className="text-gray-300 hover:text-rose-500">
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        id={`key-${vIndex}`}
                                                        placeholder="Size / Color / Dosage"
                                                        className="flex-1 px-4 py-2 bg-white border border-gray-100 rounded-xl text-[10px] font-bold"
                                                    />
                                                    <input
                                                        type="text"
                                                        id={`val-${vIndex}`}
                                                        placeholder="Value"
                                                        className="flex-1 px-4 py-2 bg-white border border-gray-100 rounded-xl text-[10px] font-bold"
                                                    />
                                                    <button
                                                        onClick={() => {
                                                            const k = (document.getElementById(`key-${vIndex}`) as HTMLInputElement).value;
                                                            const v = (document.getElementById(`val-${vIndex}`) as HTMLInputElement).value;
                                                            if (k && v) {
                                                                updateVariantAttribute(vIndex, k, v);
                                                                (document.getElementById(`key-${vIndex}`) as HTMLInputElement).value = "";
                                                                (document.getElementById(`val-${vIndex}`) as HTMLInputElement).value = "";
                                                            }
                                                        }}
                                                        className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-xl text-[9px] font-black uppercase tracking-widest"
                                                    >
                                                        Add Attr
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar: pricing & Meta reorder ... */}
                    <div className="space-y-10">
                        {/* Section: Pricing & Logic */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                <span className="w-6 h-6 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center text-[10px]">03</span>
                                Financial Value
                            </h2>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Market Price ($) *</label>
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
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Retail Price (Comparison)</label>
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
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Cost of Goods (Admin Only)</label>
                                    <div className="relative">
                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-gray-300 text-lg">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={formData.costPrice}
                                            onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                                            className="w-full pl-10 pr-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900"
                                            placeholder="25.00"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Target Margin (%)</label>
                                    <div className="px-6 py-4 bg-emerald-50 text-emerald-700 rounded-2xl font-black text-lg">
                                        {formData.price && formData.costPrice
                                            ? Math.round(((parseFloat(formData.price) - parseFloat(formData.costPrice)) / parseFloat(formData.price)) * 100)
                                            : 0}%
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section: Inventory & Supply Chain */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                <span className="w-6 h-6 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center text-[10px]">04</span>
                                Logistics & Inventory
                            </h2>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">SKU</label>
                                    <input
                                        type="text"
                                        value={formData.sku}
                                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-700"
                                        placeholder="SKU-..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Barcode (EAN/UPC)</label>
                                    <input
                                        type="text"
                                        value={formData.barcode}
                                        onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-700"
                                        placeholder="000000000000"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Current Stock Level</label>
                                    <input
                                        type="number"
                                        value={formData.stock}
                                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-black text-gray-700"
                                        placeholder="0"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Low Stock Alert (Threshold)</label>
                                    <input
                                        type="number"
                                        value={formData.lowStockThreshold}
                                        onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-rose-500"
                                        placeholder="5"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Shipping Weight (kg)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.weight}
                                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-700"
                                        placeholder="0.00kg"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section: Discovery & Meta */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                <span className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center text-[10px]">06</span>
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
        </div >
    );
}
