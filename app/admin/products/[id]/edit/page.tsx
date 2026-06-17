"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import ProductImageUploader from "@/components/admin/ProductImageUploader";
import AIGenerateButton from "@/components/ai/AIGenerateButton";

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
            <div className="min-h-screen bg-[var(--admin-bg-base)] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-[var(--admin-primary)] border-t-transparent rounded-full animate-spin mx-auto mb-6" />
                    <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.5em] animate-pulse">Synchronizing Neural Assets...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--admin-bg-base)] pb-20">
            {/* Header */}
            <header className="bg-[var(--admin-bg-surface)]/80 backdrop-blur-3xl border-b border-[var(--admin-border)] sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 sm:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-6">
                            <Link
                                href="/admin/products"
                                className="w-9 h-9 bg-[var(--admin-border)]/20 rounded-lg flex items-center justify-center text-[var(--admin-text-muted)] hover:bg-[var(--admin-primary)] hover:text-white transition-all duration-300"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                            </Link>
                            <h1 className="text-xl font-black tracking-tight text-[var(--admin-text-primary)] uppercase italic">
                                Modify <span className="text-[var(--admin-text-muted)] font-400 opacity-50 uppercase">Asset Configuration</span>
                            </h1>
                        </div>
                        <div className="flex gap-3">
                            <Link
                                href="/admin/products"
                                className="px-5 py-2.5 bg-[var(--admin-border)]/20 text-[var(--admin-text-muted)] font-black rounded-lg hover:bg-[var(--admin-border)] hover:text-[var(--admin-text-primary)] transition-all text-[9px] tracking-widest uppercase"
                            >
                                Abort
                            </Link>
                            <button
                                onClick={handleSubmit}
                                disabled={saving}
                                className="px-6 py-2.5 bg-[var(--admin-primary)] text-white font-black rounded-lg shadow-glow hover:opacity-90 transition-all active:scale-95 text-[9px] tracking-widest uppercase disabled:opacity-50"
                            >
                                {saving ? "Updating..." : "Push Changes"}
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
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-8 flex items-center gap-3 opacity-40">
                                <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">01</span>
                                Essential Payload
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">
                                        Asset Identity *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-sm placeholder-[var(--admin-text-muted)]/20 shadow-inner"
                                        placeholder="e.g. Ultra-Light Combat Boots"
                                    />
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-2.5 ml-1">
                                        <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] opacity-60">
                                            Intelligence Dossier (Long Description)
                                        </label>
                                    </div>
                                    <div className="flex gap-3">
                                        <textarea
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                            rows={6}
                                            className="flex-1 px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-sm placeholder-[var(--admin-text-muted)]/20 shadow-inner"
                                            placeholder="Synchronize detailed product specifications..."
                                        />
                                        <div className="pt-1">
                                            <AIGenerateButton
                                                contentType="product"
                                                dataType="long-description"
                                                data={{ name: formData.name, category: formData.categoryId, price: formData.price }}
                                                onGenerate={(content) => setFormData({ ...formData, description: content })}
                                                label="Auto-write"
                                                size="sm"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-2.5 ml-1">
                                        <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] opacity-60">
                                            Burst Update (Short Description) *
                                        </label>
                                    </div>
                                    <div className="flex gap-3">
                                        <textarea
                                            required
                                            value={formData.shortDesc}
                                            onChange={(e) => setFormData({ ...formData, shortDesc: e.target.value })}
                                            rows={2}
                                            className="flex-1 px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-sm placeholder-[var(--admin-text-muted)]/20 shadow-inner"
                                            placeholder="High-frequency summary for rapid scanning..."
                                        />
                                        <div className="pt-1">
                                            <AIGenerateButton
                                                contentType="product"
                                                dataType="short-description"
                                                data={{ name: formData.name, category: formData.categoryId, price: formData.price }}
                                                onGenerate={(content) => setFormData({ ...formData, shortDesc: content })}
                                                label="Auto-write"
                                                size="sm"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">
                                            Quadrant Classification
                                        </label>
                                        <select
                                            required
                                            value={formData.categoryId}
                                            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                            className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-sm shadow-inner"
                                        >
                                            <option value="">Select a quadrant</option>
                                            {categories.map((cat) => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">
                                            Manufacturer / Origin
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.brand}
                                            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                            className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-sm shadow-inner"
                                            placeholder="e.g. Atlas Corp, Lumina Tech"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section: Image Gallery */}
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] flex items-center gap-3 opacity-40">
                                    <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">02</span>
                                    Visual Capture
                                </h2>
                                <button
                                    type="button"
                                    onClick={addImageField}
                                    className="px-4 py-2 bg-[var(--admin-border)]/20 text-[var(--admin-text-primary)] rounded-lg hover:bg-[var(--admin-primary)] hover:text-white transition-all text-[9px] font-black uppercase tracking-widest border border-[var(--admin-border)]/50"
                                >
                                    + Add Sensor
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
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] flex items-center gap-3 opacity-40">
                                    <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">05</span>
                                    Variant Matrices
                                </h2>
                                <button
                                    type="button"
                                    onClick={addVariant}
                                    className="px-4 py-2 bg-[var(--admin-primary)] text-white rounded-lg hover:opacity-90 shadow-glow transition-all text-[9px] font-black uppercase tracking-widest"
                                >
                                    + New Variant
                                </button>
                            </div>

                            {formData.variants.length === 0 ? (
                                <div className="text-center py-12 bg-[var(--admin-bg-base)]/50 rounded-2xl border-2 border-dashed border-[var(--admin-border)]">
                                    <span className="text-4xl mb-4 block opacity-50 gray-scale">🎭</span>
                                    <p className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest opacity-40">No variants archived</p>
                                    <button onClick={addVariant} className="mt-4 text-[var(--admin-primary)] text-[9px] font-black underline uppercase tracking-widest hover:opacity-80">Initialize unit</button>
                                </div>
                            ) : (
                                <div className="space-y-6">
                                    {formData.variants.map((variant: any, vIndex: number) => (
                                        <div key={vIndex} className="p-6 bg-[var(--admin-bg-base)]/30 rounded-2xl border border-[var(--admin-border)]/50 relative group">
                                            <button
                                                type="button"
                                                onClick={() => removeVariant(vIndex)}
                                                className="absolute top-4 right-4 text-rose-500/50 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                                            </button>

                                            <div className="grid md:grid-cols-4 gap-4 mb-4">
                                                <div className="md:col-span-2">
                                                    <label className="text-[8px] font-black text-[var(--admin-text-muted)] uppercase mb-2 block opacity-60">Matrix Reference (e.g. XL / Matte)</label>
                                                    <input
                                                        type="text"
                                                        value={variant.name}
                                                        onChange={(e) => updateVariant(vIndex, "name", e.target.value)}
                                                        className="w-full px-4 py-2 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl text-xs font-bold text-[var(--admin-text-primary)] focus:border-[var(--admin-primary)] focus:outline-none transition-all"
                                                        placeholder="Alpha / Beta / Gamma"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[8px] font-black text-[var(--admin-text-muted)] uppercase mb-2 block opacity-60">ID Override</label>
                                                    <input
                                                        type="text"
                                                        value={variant.sku}
                                                        onChange={(e) => updateVariant(vIndex, "sku", e.target.value)}
                                                        className="w-full px-4 py-2 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl text-xs font-bold text-[var(--admin-text-primary)] focus:border-[var(--admin-primary)] focus:outline-none transition-all"
                                                        placeholder="SKU-XXX"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[8px] font-black text-[var(--admin-text-muted)] uppercase mb-2 block opacity-60">Operational</label>
                                                    <select
                                                        value={variant.isActive ? "active" : "inactive"}
                                                        onChange={(e) => updateVariant(vIndex, "isActive", e.target.value === "active")}
                                                        className="w-full px-4 py-2 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl text-xs font-bold text-[var(--admin-text-primary)] focus:border-[var(--admin-primary)] focus:outline-none transition-all"
                                                    >
                                                        <option value="active">Enabled</option>
                                                        <option value="inactive">Disabled</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div className="grid md:grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[8px] font-black text-[var(--admin-text-muted)] uppercase mb-2 block opacity-60">Matrix Price ($)</label>
                                                    <input
                                                        type="number"
                                                        value={variant.price}
                                                        onChange={(e) => updateVariant(vIndex, "price", e.target.value)}
                                                        className="w-full px-4 py-2 bg-[var(--admin-bg-base)] border border-[var(--admin-border)] rounded-xl text-xs font-black text-[var(--admin-text-primary)] focus:border-[var(--admin-primary)] focus:outline-none transition-all"
                                                        placeholder="Auto-inherit"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[8px] font-black text-[var(--admin-text-muted)] uppercase mb-2 block opacity-60">Unit Count</label>
                                                    <input
                                                        type="number"
                                                        value={variant.stock}
                                                        onChange={(e) => updateVariant(vIndex, "stock", e.target.value)}
                                                        className="w-full px-4 py-2 bg-[var(--admin-bg-base)] border border-[var(--admin-border)] rounded-xl text-xs font-black text-[var(--admin-primary)] focus:border-[var(--admin-primary)] focus:outline-none transition-all"
                                                    />
                                                </div>
                                            </div>

                                            {/* Attribute Builder */}
                                            <div className="mt-4 pt-4 border-t border-[var(--admin-border)]/50">
                                                <label className="text-[8px] font-black text-[var(--admin-text-muted)] uppercase mb-3 block opacity-60">Core Attributes (JSON)</label>
                                                <div className="flex flex-wrap gap-2 mb-4">
                                                    {Object.entries(variant.attributes || {}).map(([key, val]: [string, any]) => (
                                                        <div key={key} className="flex items-center gap-2 bg-[var(--admin-primary)]/5 border border-[var(--admin-primary)]/20 px-3 py-1.5 rounded-lg">
                                                            <span className="text-[9px] font-black text-[var(--admin-primary)] uppercase tracking-tighter">{key}:</span>
                                                            <span className="text-[9px] font-bold text-[var(--admin-text-primary)]">{val}</span>
                                                            <button
                                                                type="button"
                                                                onClick={() => removeVariantAttribute(vIndex, key)}
                                                                className="text-[var(--admin-text-muted)] hover:text-rose-500 transition-colors"
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                                <div className="flex gap-2">
                                                    <input
                                                        type="text"
                                                        id={`key-${vIndex}`}
                                                        placeholder="Key (e.g. Size)"
                                                        className="flex-1 px-4 py-2 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl text-[10px] font-black text-[var(--admin-text-primary)] focus:border-[var(--admin-primary)] focus:outline-none"
                                                    />
                                                    <input
                                                        type="text"
                                                        id={`val-${vIndex}`}
                                                        placeholder="Value"
                                                        className="flex-1 px-4 py-2 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl text-[10px] font-black text-[var(--admin-text-primary)] focus:border-[var(--admin-primary)] focus:outline-none"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const k = (document.getElementById(`key-${vIndex}`) as HTMLInputElement).value;
                                                            const v = (document.getElementById(`val-${vIndex}`) as HTMLInputElement).value;
                                                            if (k && v) {
                                                                updateVariantAttribute(vIndex, k, v);
                                                                (document.getElementById(`key-${vIndex}`) as HTMLInputElement).value = "";
                                                                (document.getElementById(`val-${vIndex}`) as HTMLInputElement).value = "";
                                                            }
                                                        }}
                                                        className="px-4 py-2 bg-[var(--admin-border)]/20 hover:bg-[var(--admin-primary)] hover:text-white rounded-xl text-[9px] font-black uppercase tracking-widest transition-all"
                                                    >
                                                        Sync
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Sidebar: pricing & Meta */}
                    <div className="space-y-10">
                        {/* Section: Pricing & Logic */}
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-8 flex items-center gap-3 opacity-40">
                                <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">03</span>
                                Financial Value
                            </h2>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Market Credits ($) *</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-[var(--admin-text-muted)] text-base opacity-40">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            required
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                            className="w-full pl-9 pr-4 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-black text-lg text-[var(--admin-text-primary)] shadow-inner"
                                            placeholder="49.99"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Retail Anchor</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-[var(--admin-text-muted)] text-base opacity-20">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={formData.comparePrice}
                                            onChange={(e) => setFormData({ ...formData, comparePrice: e.target.value })}
                                            className="w-full pl-9 pr-4 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-muted)] line-through shadow-inner opacity-60"
                                            placeholder="59.99"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Asset Cost (Internal)</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 font-black text-[var(--admin-text-muted)] text-base opacity-20">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={formData.costPrice}
                                            onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                                            className="w-full pl-9 pr-4 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] shadow-inner"
                                            placeholder="25.00"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Target Margin</label>
                                    <div className="px-5 py-3.5 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-xl font-black text-lg border border-[var(--admin-primary)]/20 shadow-glow flex items-center justify-center">
                                        {formData.price && formData.costPrice
                                            ? Math.round(((parseFloat(formData.price) - parseFloat(formData.costPrice)) / parseFloat(formData.price)) * 100)
                                            : 0}%
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section: Inventory & Supply Chain */}
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-8 flex items-center gap-3 opacity-40">
                                <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">04</span>
                                Logistics & Inventory
                            </h2>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">SKU Reference</label>
                                    <input
                                        type="text"
                                        value={formData.sku}
                                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] shadow-inner"
                                        placeholder="SKU-..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Barcode (EAN)</label>
                                    <input
                                        type="text"
                                        value={formData.barcode}
                                        onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] shadow-inner"
                                        placeholder="000000..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Reserve Units</label>
                                    <input
                                        type="number"
                                        value={formData.stock}
                                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-black text-[var(--admin-text-primary)] shadow-inner"
                                        placeholder="0"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Alert Threshold</label>
                                    <input
                                        type="number"
                                        value={formData.lowStockThreshold}
                                        onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-rose-500 shadow-inner"
                                        placeholder="5"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Mass Displacement (kg)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        value={formData.weight}
                                        onChange={(e) => setFormData({ ...formData, weight: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] shadow-inner"
                                        placeholder="0.00kg"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section: Discovery & Meta */}
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-8 flex items-center gap-3 opacity-40">
                                <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">06</span>
                                Discoverability
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Search Identifiers (Tags)</label>
                                    <textarea
                                        value={formData.tags}
                                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-sm shadow-inner"
                                        placeholder="summer, limited, luxury..."
                                        rows={3}
                                    />
                                </div>

                                <div className="space-y-4 pt-4 border-t border-[var(--admin-border)]/50">
                                    <label className="group flex items-center justify-between p-4 rounded-2xl hover:bg-[var(--admin-bg-base)]/30 cursor-pointer transition-all border border-transparent hover:border-[var(--admin-border)]/50">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-[var(--admin-primary)]/10 rounded-xl flex items-center justify-center text-xl shadow-glow">⭐</div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-[var(--admin-text-primary)] uppercase">Promoted Slot</span>
                                                <span className="text-[8px] text-[var(--admin-text-muted)] font-bold uppercase opacity-50">Priority display</span>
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
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-xl">🌐</div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-[var(--admin-text-primary)] uppercase">Terminal Broadcast</span>
                                                <span className="text-[8px] text-[var(--admin-text-muted)] font-bold uppercase opacity-50">Visible to units</span>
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
