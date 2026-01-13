"use client";

import { useState, useRef, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";

export default function AIStudioPage() {
    const { selectedTenantId } = useTenant();
    const [activeTab, setActiveTab] = useState('image'); // 'image' or 'content'
    const [generating, setGenerating] = useState(false);
    const [mapping, setMapping] = useState(false);
    const [prompt, setPrompt] = useState('');
    const [resultImage, setResultImage] = useState<string | null>(null);
    const [resultText, setResultText] = useState<string | null>(null);

    // Metadata for mapping
    const [products, setProducts] = useState<any[]>([]);
    const [selectedProductId, setSelectedProductId] = useState('');

    // Advanced Image Inputs
    const [productImage, setProductImage] = useState<string | null>(null);
    const [modelImage, setModelImage] = useState<string | null>(null);

    const productInputRef = useRef<HTMLInputElement>(null);
    const modelInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (selectedTenantId) {
            loadProducts();
        }
    }, [selectedTenantId]);

    const loadProducts = async () => {
        try {
            const res = await fetch(`/api/products?tenantId=${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setProducts(data.products || []);
                if (data.products?.length > 0) {
                    setSelectedProductId(data.products[0].id);
                }
            }
        } catch (err) {
            console.error("Failed to load products:", err);
        }
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'product' | 'model') => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                if (type === 'product') setProductImage(reader.result as string);
                else setModelImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleGenerate = async () => {
        if (!prompt) return;
        setGenerating(true);
        try {
            const res = await fetch('/api/ai/studio', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: activeTab,
                    prompt,
                    productImage,
                    modelImage,
                    modelType: 'gemini-1.5-flash',
                    tenantId: selectedTenantId
                })
            });
            const data = await res.json();
            if (activeTab === 'image') {
                setResultImage(data.url);
            } else {
                setResultText(data.content);
            }
        } catch (err) {
            console.error("AI Generation failed:", err);
        } finally {
            setGenerating(false);
        }
    };

    const handleAddToProduct = async () => {
        if (!selectedProductId) {
            alert("Please select a target product first.");
            return;
        }

        setMapping(true);
        try {
            const payload: any = {};
            if (activeTab === 'image' && resultImage) {
                // For images, we append to the product's imagery
                // Note: In a real app, you'd upload the base64 to storage first
                payload.images = [{ url: resultImage, alt: prompt }];
            } else if (activeTab === 'content' && resultText) {
                payload.description = resultText;
            }

            const res = await fetch(`/api/products/${selectedProductId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                alert(`✅ Successfully mapped to ${products.find(p => p.id === selectedProductId)?.name}!`);
            } else {
                const errData = await res.json();
                alert(`❌ Mapping failed: ${errData.error}`);
            }
        } catch (err) {
            console.error("Mapping failed:", err);
            alert("❌ Network error during product mapping.");
        } finally {
            setMapping(false);
        }
    };

    if (!selectedTenantId) {
        return (
            <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="text-7xl mb-6 text-slate-200">🤖</div>
                <h3 className="text-2xl font-black text-slate-300 uppercase tracking-tighter">No Tenant Selected</h3>
                <p className="text-slate-400 font-medium mt-2">Select a store to access the AI Creative Studio</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-10">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">LUXE AI Studio</h1>
                    <p className="text-slate-500 font-medium tracking-tight">Generate professional assets and map them directly to your products.</p>
                </div>
                <div className="flex bg-slate-100 p-1.5 rounded-2xl">
                    <button
                        onClick={() => setActiveTab('image')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-800 transition-all ${activeTab === 'image' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        🖼️ Visual Lab
                    </button>
                    <button
                        onClick={() => setActiveTab('content')}
                        className={`px-6 py-2.5 rounded-xl text-sm font-800 transition-all ${activeTab === 'content' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        ✍️ Copywriter
                    </button>
                </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-8">
                {/* Control Panel */}
                <div className="lg:col-span-5 space-y-6">
                    <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/40">
                        <h3 className="text-xl font-900 text-slate-800 mb-8 flex items-center gap-3">
                            {activeTab === 'image' ? '🎨 Image Synthesis' : '📝 Smart Description'}
                        </h3>

                        <div className="space-y-8">
                            {/* Product Selector for Mapping */}
                            <div className="p-5 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                                <label className="text-[10px] font-900 text-indigo-500 uppercase tracking-widest ml-1 mb-2 block">Target Product Mapping</label>
                                <select
                                    value={selectedProductId}
                                    onChange={(e) => setSelectedProductId(e.target.value)}
                                    className="w-full px-4 py-3 bg-white rounded-xl border-none shadow-sm font-bold text-slate-700 text-sm focus:ring-2 focus:ring-indigo-500 appearance-none"
                                >
                                    {products.map(p => (
                                        <option key={p.id} value={p.id}>
                                            {p.name} ({p.category?.name || 'Uncategorized'})
                                        </option>
                                    ))}
                                    {products.length === 0 && <option disabled>No products found</option>}
                                </select>
                                <p className="text-[10px] text-indigo-400 font-bold mt-2 uppercase tracking-tighter">ID: {selectedProductId || '---'}</p>
                            </div>

                            {activeTab === 'image' && (
                                <div className="grid grid-cols-2 gap-4">
                                    <div
                                        onClick={() => productInputRef.current?.click()}
                                        className={`aspect-square rounded-2xl border-2 border-dashed cursor-pointer flex flex-col items-center justify-center p-4 transition-all ${productImage ? 'bg-emerald-50 border-emerald-200' : 'bg-slate-50 border-slate-200 hover:border-slate-300'}`}
                                    >
                                        <input type="file" ref={productInputRef} className="hidden" onChange={(e) => handleImageUpload(e, 'product')} />
                                        {productImage ? (
                                            <img src={productImage} className="w-full h-full object-cover rounded-xl" />
                                        ) : (
                                            <>
                                                <span className="text-2xl mb-2">🎁</span>
                                                <span className="text-[10px] font-900 text-slate-400 uppercase tracking-widest text-center leading-tight">Product Photo</span>
                                            </>
                                        )}
                                    </div>
                                    <div
                                        onClick={() => modelInputRef.current?.click()}
                                        className={`aspect-square rounded-2xl border-2 border-dashed cursor-pointer flex flex-col items-center justify-center p-4 transition-all ${modelImage ? 'bg-purple-50 border-purple-200' : 'bg-slate-50 border-slate-200 hover:border-slate-300'}`}
                                    >
                                        <input type="file" ref={modelInputRef} className="hidden" onChange={(e) => handleImageUpload(e, 'model')} />
                                        {modelImage ? (
                                            <img src={modelImage} className="w-full h-full object-cover rounded-xl" />
                                        ) : (
                                            <>
                                                <span className="text-2xl mb-2">👤</span>
                                                <span className="text-[10px] font-900 text-slate-400 uppercase tracking-widest text-center leading-tight">Model Pose</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="text-[10px] font-900 text-slate-400 uppercase tracking-widest ml-1 mb-2 block"> Creative Prompt </label>
                                <textarea
                                    value={prompt}
                                    onChange={(e) => setPrompt(e.target.value)}
                                    placeholder="Describe the desired output..."
                                    className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-medium text-slate-700 h-28 resize-none text-sm"
                                />
                            </div>

                            <button
                                onClick={handleGenerate}
                                disabled={generating || !prompt}
                                className="w-full font-black py-4 bg-slate-900 text-white rounded-2xl shadow-2xl transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                            >
                                {generating ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "⚡ Generate for Product"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Output Panel */}
                <div className="lg:col-span-7">
                    <div className="bg-slate-50 rounded-[3rem] border-4 border-dashed border-slate-200 min-h-[550px] flex items-center justify-center relative overflow-hidden">
                        {!resultImage && !resultText && !generating && (
                            <div className="text-center">
                                <span className="text-6xl block mb-4 opacity-50">🎭</span>
                                <h4 className="text-lg font-900 text-slate-300 uppercase tracking-tighter">Waiting for Synthesis</h4>
                            </div>
                        )}

                        {generating && (
                            <div className="absolute inset-0 bg-white/60 backdrop-blur-md z-10 flex flex-col items-center justify-center">
                                <div className="w-20 h-20 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                                <p className="mt-4 text-slate-900 font-black uppercase tracking-widest text-xs">AI Processing...</p>
                            </div>
                        )}

                        {activeTab === 'image' && resultImage && (
                            <div className="w-full h-full p-6 animate-in fade-in duration-500">
                                <img src={resultImage} alt="AI Generated" className="max-h-[500px] mx-auto object-contain rounded-[2rem] shadow-2xl border-4 border-white" />
                                <div className="mt-8 flex justify-center">
                                    <button
                                        onClick={handleAddToProduct}
                                        disabled={mapping}
                                        className="px-10 py-4 bg-emerald-500 text-white font-900 rounded-2xl shadow-xl hover:bg-emerald-400 transition-all flex items-center gap-3 disabled:opacity-50"
                                    >
                                        {mapping ? "Mapping..." : "✅ Apply Image to Product"}
                                    </button>
                                </div>
                            </div>
                        )}

                        {activeTab === 'content' && resultText && (
                            <div className="w-full h-full p-10 bg-white animate-in slide-in-from-bottom-2">
                                <div className="prose prose-indigo max-w-none">
                                    <h3 className="text-xl font-900 text-slate-900 mb-6 flex items-center gap-2">
                                        ✨ Optimized Description
                                    </h3>
                                    <div className="whitespace-pre-wrap text-slate-500 font-medium leading-relaxed italic border-l-4 border-indigo-100 pl-6">
                                        {resultText}
                                    </div>
                                </div>
                                <div className="mt-10 flex justify-end">
                                    <button
                                        onClick={handleAddToProduct}
                                        disabled={mapping}
                                        className="px-10 py-4 bg-indigo-600 text-white font-900 rounded-2xl shadow-xl hover:bg-indigo-500 transition-all flex items-center gap-3 disabled:opacity-50"
                                    >
                                        {mapping ? "Syncing..." : "🔄 Update Product Description"}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
