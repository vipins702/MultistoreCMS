"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProductImageUploader from "@/components/admin/ProductImageUploader";

export default function NewProductPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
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
        stock: "0",
        sku: "",
        brand: "",
        weight: "",
        lowStockThreshold: "5",
        barcode: "",
        status: "published",
        isFeatured: false,
        isActive: true, // Default to true for new products
        tags: "",
        images: [{ url: "", alt: "" }],
        variants: []
    });

    useEffect(() => {
        // Get tenant ID from latest tenant
        fetch("/api/tenants/latest")
            .then((res) => res.json())
            .then((data) => {
                if (data.tenant) {
                    setTenantId(data.tenant.id);
                    loadCategories(data.tenant.id);
                }
            })
            .catch((err) => console.error("Error loading tenant:", err));
    }, []);

    const loadCategories = async (tid: string) => {
        try {
            const res = await fetch(`/api/categories?tenantId=${tid}`);
            const data = await res.json();
            setCategories(data.categories || []);
        } catch (err) {
            console.error("Error loading categories:", err);
        }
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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Validate required fields
            if (!tenantId) {
                alert("❌ Error: Tenant not found. Please refresh the page.");
                setLoading(false);
                return;
            }

            if (!formData.categoryId) {
                alert("❌ Error: Please select a category.");
                setLoading(false);
                return;
            }

            const payload = {
                ...formData,
                tenantId,
                images: formData.images.filter((img: any) => img.url),
            };

            const res = await fetch("/api/products", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (res.ok) {
                alert("✅ Product created successfully!");
                router.push("/admin/products");
            } else {
                alert(`❌ Error: ${data.error || "Failed to create product"}`);
            }
        } catch (err) {
            console.error("❌ Exception:", err);
            alert("❌ Failed to create product.");
        } finally {
            setLoading(false);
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
                                Manifest <span className="text-[var(--admin-text-muted)] font-400 opacity-50 uppercase">New Asset</span>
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
                                disabled={loading}
                                className="px-6 py-2.5 bg-[var(--admin-primary)] text-white font-black rounded-lg shadow-glow hover:opacity-90 transition-all active:scale-95 text-[9px] tracking-widest uppercase disabled:opacity-50"
                            >
                                {loading ? "Synchronizing..." : "Initiate Manifest"}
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
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">
                                        Intelligence Dossier (Long Description)
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={6}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-sm placeholder-[var(--admin-text-muted)]/20 shadow-inner"
                                        placeholder="Synchronize detailed product specifications..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">
                                        Burst Update (Short Description) *
                                    </label>
                                    <textarea
                                        required
                                        value={formData.shortDesc}
                                        onChange={(e) => setFormData({ ...formData, shortDesc: e.target.value })}
                                        rows={2}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-sm placeholder-[var(--admin-text-muted)]/20 shadow-inner"
                                        placeholder="High-frequency summary for rapid scanning..."
                                    />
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
                                        onChange={(url: string) => updateImage(index, "url", url)}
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
                                    <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">03</span>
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
                                                    <label className="text-[9px] font-black text-gray-400 uppercase mb-1 block">Variant Name</label>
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
                                                        className="flex-1 px-4 py-2 bg-white border border-gray-100 rounded-xl text-sm font-bold"
                                                    />
                                                    <input
                                                        type="text"
                                                        id={`val-${vIndex}`}
                                                        placeholder="Value"
                                                        className="flex-1 px-4 py-2 bg-white border border-gray-100 rounded-xl text-sm font-bold"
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

                    {/* Sidebar */}
                    <div className="space-y-10">
                        {/* Section: Pricing & Logic */}
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-8 flex items-center gap-3 opacity-40">
                                <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">04</span>
                                Financial Value
                            </h2>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Market Val ($) *</label>
                                    <div className="relative font-mono">
                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-[var(--admin-text-muted)] text-lg opacity-30">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            required
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                            className="w-full pl-10 pr-6 py-4 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-2xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-black text-2xl text-[var(--admin-text-primary)] shadow-inner"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Retail Anchor ($)</label>
                                    <div className="relative font-mono">
                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-[var(--admin-text-muted)] text-lg opacity-20">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={formData.comparePrice}
                                            onChange={(e) => setFormData({ ...formData, comparePrice: e.target.value })}
                                            className="w-full pl-10 pr-6 py-4 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-2xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-muted)] line-through opacity-40 shadow-inner"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Logistics Cost ($)</label>
                                    <div className="relative font-mono">
                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-[var(--admin-text-muted)] text-lg opacity-20">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={formData.costPrice}
                                            onChange={(e) => setFormData({ ...formData, costPrice: e.target.value })}
                                            className="w-full pl-10 pr-6 py-4 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-2xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] shadow-inner"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Yield (%)</label>
                                    <div className="px-6 py-4 bg-[var(--admin-primary)]/5 text-[var(--admin-text-primary)] border border-[var(--admin-primary)]/10 rounded-2xl font-black text-2xl shadow-glow">
                                        {formData.price && formData.costPrice
                                            ? Math.round(((parseFloat(formData.price) - parseFloat(formData.costPrice)) / parseFloat(formData.price)) * 100)
                                            : 0}%
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Section: Logistics */}
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-8 flex items-center gap-3 opacity-40">
                                <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">05</span>
                                Logistics & Inventory
                            </h2>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">SKU Reference</label>
                                    <input
                                        type="text"
                                        value={formData.sku}
                                        onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-sm shadow-inner"
                                        placeholder="SKU-..."
                                    />
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Barcode / EAN</label>
                                    <input
                                        type="text"
                                        value={formData.barcode}
                                        onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-sm shadow-inner"
                                        placeholder="000000000000"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Initial Reserve</label>
                                    <input
                                        type="number"
                                        value={formData.stock}
                                        onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-black text-[var(--admin-text-primary)] text-sm shadow-inner"
                                        placeholder="0"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Low Stock Trigger</label>
                                    <input
                                        type="number"
                                        value={formData.lowStockThreshold}
                                        onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-rose-500 text-sm shadow-inner"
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
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-sm shadow-inner"
                                        placeholder="0.00"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Section: Settings */}
                        <div className="bg-[var(--admin-bg-surface)] rounded-[2rem] shadow-xl border border-[var(--admin-border)] p-8">
                            <h2 className="text-[9px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] mb-8 flex items-center gap-3 opacity-40">
                                <span className="w-6 h-6 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-[10px] border border-[var(--admin-primary)]/20 shadow-glow">06</span>
                                Final Validation
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[8px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] mb-2.5 ml-1 opacity-60">Discovery Tags</label>
                                    <input
                                        type="text"
                                        value={formData.tags}
                                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-[var(--admin-bg-base)]/50 border border-[var(--admin-border)] rounded-xl focus:border-[var(--admin-primary)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] text-sm shadow-inner"
                                        placeholder="tag1, tag2, tag3"
                                    />
                                </div>

                                <div className="space-y-4 pt-6 border-t border-[var(--admin-border)]/50">
                                    <label className="group flex items-center justify-between p-4 rounded-xl hover:bg-[var(--admin-primary)]/5 cursor-pointer transition-all border border-transparent hover:border-[var(--admin-primary)]/20">
                                        <div className="flex items-center gap-4">
                                            <div className="w-9 h-9 bg-[var(--admin-primary)]/10 text-[var(--admin-primary)] rounded-lg flex items-center justify-center text-lg border border-[var(--admin-primary)]/20">⭐</div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-[var(--admin-text-primary)] uppercase tracking-tight">Priority Status</span>
                                                <span className="text-[8px] text-[var(--admin-text-muted)] font-black uppercase tracking-widest opacity-40">Featured Exposure</span>
                                            </div>
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={formData.isFeatured}
                                            onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                                            className="w-10 h-6 bg-[var(--admin-border)] checked:bg-[var(--admin-primary)] rounded-full appearance-none transition-all cursor-pointer relative after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:w-4 after:h-4 after:rounded-full after:transition-all checked:after:translate-x-4 shadow-inner"
                                        />
                                    </label>

                                    <label className="group flex items-center justify-between p-4 rounded-xl hover:bg-emerald-500/5 cursor-pointer transition-all border border-transparent hover:border-emerald-500/20">
                                        <div className="flex items-center gap-4">
                                            <div className="w-9 h-9 bg-emerald-500/10 text-emerald-500 rounded-lg flex items-center justify-center text-lg border border-emerald-500/20">🌐</div>
                                            <div className="flex flex-col">
                                                <span className="text-[10px] font-black text-[var(--admin-text-primary)] uppercase tracking-tight">Active Protocol</span>
                                                <span className="text-[8px] text-[var(--admin-text-muted)] font-black uppercase tracking-widest opacity-40">Public Synchronization</span>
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
        </div>
    );
}
