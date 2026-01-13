"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function NewProductPage() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [categories, setCategories] = useState<any[]>([]);
    const [tenantId, setTenantId] = useState("");
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        comparePrice: "",
        categoryId: "",
        stock: "",
        sku: "",
        isFeatured: false,
        isActive: true, // Default to true for new products
        tags: "",
        images: [{ url: "", alt: "" }],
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
                images: formData.images.filter((img) => img.url),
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
            images: formData.images.filter((_, i) => i !== index),
        });
    };

    const updateImage = (index: number, field: string, value: string) => {
        const newImages = [...formData.images];
        newImages[index] = { ...newImages[index], [field]: value };
        setFormData({ ...formData, images: newImages });
    };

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
                                New <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Product</span>
                            </h1>
                        </div>
                        <div className="flex gap-3">
                            <Link
                                href="/admin/products"
                                className="px-6 py-2.5 bg-gray-100 text-gray-600 font-black rounded-xl hover:bg-gray-200 transition-all text-xs tracking-widest uppercase"
                            >
                                Back
                            </Link>
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="px-8 py-2.5 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black rounded-xl hover:shadow-[0_8px_30px_rgb(147,51,234,0.3)] transition-all transform hover:-translate-y-0.5 active:scale-95 text-xs tracking-widest uppercase disabled:opacity-50"
                            >
                                {loading ? "Creating..." : "Launch Product"}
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
                                General Specs
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                        What's it called? *
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900 placeholder-gray-300"
                                        placeholder="e.g. Minimalist Gold Watch"
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                        The Story (Description)
                                    </label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        rows={6}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900 placeholder-gray-300"
                                        placeholder="Describe the magic behind this product..."
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                            Classification Category
                                        </label>
                                        <select
                                            required
                                            value={formData.categoryId}
                                            onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                                            className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900"
                                        >
                                            <option value="">Select a domain</option>
                                            {categories.map((cat) => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">
                                            Product SKU Identifier
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.sku}
                                            onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                                            className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-900 text-sm"
                                            placeholder="AUTO-GENERATED IF EMPTY"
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
                                    Gallery Assets
                                </h2>
                                <button
                                    type="button"
                                    onClick={addImageField}
                                    className="px-4 py-2 bg-purple-50 text-purple-600 rounded-xl hover:bg-purple-100 transition-all text-[10px] font-black uppercase tracking-widest"
                                >
                                    + Add More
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
                                        <div className="aspect-square rounded-2xl overflow-hidden bg-white shadow-inner mb-6 relative group-hover:scale-[1.02] transition-transform duration-500">
                                            {image.url ? (
                                                image.url.startsWith('http') ? (
                                                    <img
                                                        src={image.url}
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                            e.currentTarget.parentElement!.innerHTML = '<div class="w-full h-full flex items-center justify-center text-4xl">❌</div>';
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-6xl select-none">{image.url}</div>
                                                )
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-200 text-4xl font-black italic">SLOT {index + 1}</div>
                                            )}

                                            <div className="absolute top-4 left-4">
                                                <span className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase border backdrop-blur-md ${index === 0 ? 'bg-purple-600 text-white border-purple-500' : 'bg-white/80 text-gray-500 border-gray-200'
                                                    }`}>
                                                    {index === 0 ? 'PRIMARY' : 'SECONDARY'}
                                                </span>
                                            </div>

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

                                        <div className="space-y-4">
                                            <div>
                                                <label className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1 block">Static URL or Icon</label>
                                                <input
                                                    type="text"
                                                    value={image.url}
                                                    onChange={(e) => updateImage(index, "url", e.target.value)}
                                                    placeholder="URL or 👗"
                                                    className="w-full px-4 py-3 bg-white/80 border border-gray-100 rounded-xl text-xs font-bold focus:ring-2 focus:ring-purple-100 transition-all"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-10">
                        {/* Section: Pricing */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                <span className="w-6 h-6 bg-amber-100 text-amber-600 rounded-lg flex items-center justify-center text-[10px]">03</span>
                                Financials
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Market Price ($)</label>
                                    <div className="relative font-mono">
                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-gray-400 text-lg">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            required
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                            className="w-full pl-10 pr-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-black text-xl text-gray-900"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Retail Price ($)</label>
                                    <div className="relative font-mono">
                                        <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-gray-300 text-lg">$</span>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={formData.comparePrice}
                                            onChange={(e) => setFormData({ ...formData, comparePrice: e.target.value })}
                                            className="w-full pl-10 pr-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-400 line-through"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Initial Stock</label>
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

                        {/* Section: Settings */}
                        <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-8">
                            <h2 className="text-xs font-black text-gray-400 uppercase tracking-[0.3em] mb-8 flex items-center gap-2">
                                <span className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center text-[10px]">04</span>
                                Final Settings
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2 ml-1">Search Metadata (Tags)</label>
                                    <input
                                        type="text"
                                        value={formData.tags}
                                        onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                                        className="w-full px-6 py-4 bg-gray-50 border-none rounded-2xl focus:ring-4 focus:ring-purple-100 transition-all font-bold text-gray-700 text-sm"
                                        placeholder="tag1, tag2, tag3"
                                    />
                                </div>

                                <div className="space-y-4 pt-4">
                                    <label className="group flex items-center justify-between p-4 rounded-2xl hover:bg-purple-50 cursor-pointer transition-all border border-transparent hover:border-purple-100">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center text-xl">⭐</div>
                                            <div className="flex flex-col">
                                                <span className="text-xs font-black text-gray-900 uppercase">Featured</span>
                                                <span className="text-[10px] text-gray-400 font-bold">Front-row visibility</span>
                                            </div>
                                        </div>
                                        <input
                                            type="checkbox"
                                            checked={formData.isFeatured}
                                            onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                                            className="w-10 h-6 bg-gray-200 checked:bg-purple-600 rounded-full appearance-none transition-all cursor-pointer relative after:content-[''] after:absolute after:top-1 after:left-1 after:bg-white after:w-4 after:h-4 after:rounded-full after:transition-all checked:after:translate-x-4 shadow-inner"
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
