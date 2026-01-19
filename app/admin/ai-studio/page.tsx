"use client";

import { useState, useRef, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";
import { useSession } from "next-auth/react";
import ThemeLab from "./ThemeLab";

export default function AIStudioPage() {
    const { selectedTenantId } = useTenant();
    const [activeTab, setActiveTab] = useState('image'); // 'image', 'content', or 'theme'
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

    // Dynamic Templates & Styles
    const [templates, setTemplates] = useState<any[]>([]);
    const [styles, setStyles] = useState<any[]>([]);
    const [showStyleGallery, setShowStyleGallery] = useState(false);
    const [showTemplateManager, setShowTemplateManager] = useState(false); // Placeholder for future manager
    const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);

    const productInputRef = useRef<HTMLInputElement>(null);
    const modelInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (selectedTenantId) {
            loadProducts();
            loadTemplates();
        }
    }, [selectedTenantId]);

    const loadTemplates = async () => {
        setIsLoadingTemplates(true);
        try {
            const res = await fetch('/api/ai/templates');
            if (res.ok) {
                const data = await res.json();
                setTemplates(data.templates || []);
                setStyles(data.styles || []);
            }
        } catch (e) {
            console.error("Failed directly loading templates:", e);
        } finally {
            setIsLoadingTemplates(false);
        }
    };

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
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    // Create canvas for compression
                    const canvas = document.createElement('canvas');
                    const MAX_WIDTH = 1200;
                    const MAX_HEIGHT = 1200;
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > MAX_WIDTH) {
                            height *= MAX_WIDTH / width;
                            width = MAX_WIDTH;
                        }
                    } else {
                        if (height > MAX_HEIGHT) {
                            width *= MAX_HEIGHT / height;
                            height = MAX_HEIGHT;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);

                    // Convert to webp with 0.8 quality
                    const dataUrl = canvas.toDataURL('image/webp', 0.8);

                    if (type === 'product') setProductImage(dataUrl);
                    else setModelImage(dataUrl);
                };
                img.src = event.target?.result as string;
            };
            reader.readAsDataURL(file);
        }
    };

    const [newTemplateName, setNewTemplateName] = useState('');
    const [newTemplateDesc, setNewTemplateDesc] = useState('');
    const [newTemplatePrompt, setNewTemplatePrompt] = useState('');

    const [isSavingTemplate, setIsSavingTemplate] = useState(false);
    const [saveModelReference, setSaveModelReference] = useState(false);

    const { data: session } = useSession(); // Add this hook

    const handleSaveTemplate = async (coverImageOverride?: string | null) => {
        if (!newTemplateName || !newTemplatePrompt) return;
        setIsSavingTemplate(true);
        try {
            const res = await fetch('/api/ai/templates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    type: 'template',
                    name: newTemplateName,
                    description: newTemplateDesc,
                    coverImage: coverImageOverride || null,
                    referenceImage: saveModelReference ? modelImage : null,
                    config: {
                        requiresProduct: true, // Defaulting to true for now
                        requiresModel: !!(saveModelReference && modelImage)
                    },
                    data: newTemplatePrompt,
                    category: 'custom',
                    tenantId: selectedTenantId,
                    userId: session?.user?.id // Assuming session has ID
                })
            });
            if (res.ok) {
                await loadTemplates();
                setNewTemplateName('');
                setNewTemplateDesc('');
                setNewTemplatePrompt('');
                setSaveModelReference(false);
                setShowTemplateManager(false);
                alert("✨ Template Saved!");
            }
        } catch (e) {
            console.error("Save failed", e);
            alert("Failed to save template");
        } finally {
            setIsSavingTemplate(false);
        }
    };

    const handleDelete = async (id: string, type: 'template' | 'style') => {
        if (!confirm("Are you sure?")) return;
        try {
            await fetch(`/api/ai/templates?id=${id}&type=${type}`, { method: 'DELETE' });
            loadTemplates();
        } catch (e) {
            console.error("Delete failed", e);
        }
    };

    const handleGenerate = async () => {
        if (!prompt) return;
        setGenerating(true);
        setResultImage(null);
        setResultText(null);

        try {
            const body = {
                type: activeTab,
                prompt,
                productImage, // Note: large base64 strings
                modelImage,
                modelType: 'gemini-1.5-flash',
                tenantId: selectedTenantId
            };

            const bodySize = JSON.stringify(body).length;
            console.log(`Sending payload of size: ${(bodySize / 1024 / 1024).toFixed(2)} MB`);

            const res = await fetch('/api/ai/studio', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ error: 'Server Error' }));
                throw new Error(errorData.error || `HTTP ${res.status}`);
            }

            const data = await res.json();
            if (activeTab === 'image') {
                if (data.url) {
                    setResultImage(data.url);
                } else {
                    throw new Error("No image URL returned from AI");
                }
            } else {
                if (data.content) {
                    setResultText(data.content);
                } else {
                    throw new Error("No content returned from AI");
                }
            }
        } catch (err: any) {
            console.error("AI Generation failed:", err);
            alert(`⚠️ AI Studio Error: ${err.message}. ${err.message.includes('413') || err.message.includes('too large') ? 'Please try using smaller images.' : 'Please check your API key and try again.'}`);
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
                // Find existing images to preserve them (APPEND, don't OVERWRITE)
                const targetProduct = products.find(p => p.id === selectedProductId);
                const existingImages = targetProduct?.images?.map((img: any) => ({
                    url: img.url,
                    alt: img.alt
                })) || [];

                payload.images = [
                    ...existingImages,
                    { url: resultImage, alt: prompt }
                ];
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
                    <p className="text-slate-500 font-medium tracking-tight">Generate professional assets, content, and complete themes powered by AI.</p>
                </div>
                <div className="flex bg-slate-100 p-1.5 rounded-2xl gap-1">
                    <button
                        onClick={() => setActiveTab('image')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'image' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        🖼️ Visual Lab
                    </button>
                    <button
                        onClick={() => setActiveTab('content')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'content' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        ✍️ Copywriter
                    </button>
                    <button
                        onClick={() => setActiveTab('theme')}
                        className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${activeTab === 'theme' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-200' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        🎨 Theme Lab
                    </button>
                </div>
            </div>

            {/* THEME LAB TAB */}
            {activeTab === 'theme' && (
                <ThemeLab tenantId={selectedTenantId} />
            )}

            {/* IMAGE & CONTENT GENERATION TABS */}
            {(activeTab === 'image' || activeTab === 'content') && (
                <>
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
                                                        <span className="text-[10px] font-900 text-slate-400 uppercase tracking-widest text-center leading-tight">Product Photo (Optional)</span>
                                                    </>
                                                )}
                                            </div>
                                            <div
                                                onClick={() => modelInputRef.current?.click()}
                                                className={`relative aspect-square rounded-2xl border-2 border-dashed cursor-pointer flex flex-col items-center justify-center p-4 transition-all ${modelImage ? 'bg-purple-50 border-purple-200' : 'bg-slate-50 border-slate-200 hover:border-slate-300'}`}
                                            >
                                                {/* Hidden File Input for Manual Upload */}
                                                <input type="file" ref={modelInputRef} className="hidden" onChange={(e) => handleImageUpload(e, 'model')} onClick={(e) => e.stopPropagation()} />

                                                {modelImage ? (
                                                    <img src={modelImage} className="w-full h-full object-cover rounded-xl" />
                                                ) : (
                                                    <>
                                                        <span className="text-2xl mb-2">👤</span>
                                                        <span className="text-[10px] font-900 text-slate-400 uppercase tracking-widest text-center leading-tight">Style / Model (Optional)</span>
                                                        <span
                                                            onClick={(e) => { e.stopPropagation(); setShowStyleGallery(true); }}
                                                            className="mt-2 text-[9px] bg-slate-200 text-slate-500 px-2 py-1 rounded-full font-bold hover:bg-slate-300 transition-colors"
                                                        >
                                                            Browse Gallery
                                                        </span>
                                                    </>
                                                )}
                                                {modelImage && (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); setModelImage(null); }}
                                                        className="absolute top-2 right-2 bg-white/80 p-1 rounded-full shadow-sm hover:bg-white"
                                                    >
                                                        ❌
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    <div>
                                        <div className="flex justify-between items-end mb-2">
                                            <label className="text-[10px] font-900 text-slate-400 uppercase tracking-widest ml-1 block"> Creative Prompt </label>
                                            <span className="text-[10px] text-indigo-500 font-bold cursor-pointer hover:underline" onClick={() => setShowTemplateManager(true)}>+ Manage Templates</span>
                                        </div>

                                        {/* Quick Templates Removed in favor of Visual Gallery below */}

                                        <textarea
                                            value={prompt}
                                            onChange={(e) => setPrompt(e.target.value)}
                                            placeholder="Describe the desired output..."
                                            className="w-full px-5 py-4 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-medium text-slate-700 h-28 resize-none text-sm"
                                        />
                                        <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
                                            <span onClick={() => setPrompt(p => p + " {{product_image}}")} className="px-2 py-1 bg-slate-100 text-slate-500 text-[10px] font-bold rounded-lg cursor-pointer hover:bg-slate-200 hover:text-indigo-600 transition-colors">
                                                + Product Image
                                            </span>
                                            <span onClick={() => setPrompt(p => p + " {{model_image}}")} className="px-2 py-1 bg-slate-100 text-slate-500 text-[10px] font-bold rounded-lg cursor-pointer hover:bg-slate-200 hover:text-indigo-600 transition-colors">
                                                + Style Reference
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleGenerate}
                                        disabled={generating || !prompt}
                                        className="w-full font-black py-4 bg-slate-900 text-white rounded-2xl shadow-2xl transition-all flex items-center justify-center gap-3 disabled:opacity-50"
                                    >
                                        {generating ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : (generating ? "Processing..." : "⚡ Generate for Product")}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Output Panel */}
                        <div className="lg:col-span-7">
                            <div className="bg-slate-50 rounded-[3rem] border-4 border-dashed border-slate-200 min-h-[550px] flex items-center justify-center relative overflow-hidden group">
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
                                    <div className="w-full h-full p-6 animate-in fade-in duration-500 relative">
                                        <img src={resultImage} alt="AI Generated" className="max-h-[500px] mx-auto object-contain rounded-[2rem] shadow-2xl border-4 border-white" />
                                        <div className="mt-8 flex justify-center gap-4">
                                            <button
                                                onClick={handleAddToProduct}
                                                disabled={mapping}
                                                className="px-8 py-3 bg-emerald-500 text-white font-900 rounded-xl shadow-xl hover:bg-emerald-400 transition-all flex items-center gap-2 disabled:opacity-50 text-sm"
                                            >
                                                {mapping ? "Mapping..." : "✅ Use for Product"}
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setNewTemplatePrompt(prompt);
                                                    setShowTemplateManager(true);
                                                }}
                                                className="px-6 py-3 bg-white text-indigo-600 font-900 rounded-xl shadow-lg hover:bg-slate-50 transition-all gap-2 text-sm hidden group-hover:flex"
                                            >
                                                💾 Save as Template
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

                    {/* NEW VISUAL TEMPLATE GALLERY */}
                    <div className="pt-10 border-t border-slate-100">
                        <div className="flex items-center gap-4 mb-8">
                            <span className="text-4xl">🎨</span>
                            <div>
                                <h3 className="text-2xl font-black text-slate-900">Creative Styles</h3>
                                <p className="text-slate-500 text-sm font-medium">Select a preset to instantly configure the AI logic.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                            {templates.map(t => (
                                <div
                                    key={t.id}
                                    onClick={() => {
                                        setPrompt(t.promptText);
                                        if (t.referenceImage) setModelImage(t.referenceImage);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="group cursor-pointer bg-white rounded-3xl p-3 border border-slate-100 hover:border-indigo-500 hover:shadow-xl hover:shadow-indigo-100/50 transition-all duration-300 relative overflow-hidden"
                                >
                                    <div className="aspect-[4/5] rounded-2xl bg-slate-100 mb-3 overflow-hidden relative">
                                        {t.coverImage ? (
                                            <img src={t.coverImage} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-3xl opacity-20 bg-gradient-to-br from-indigo-50 to-purple-50">✨</div>
                                        )}
                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
                                    </div>
                                    <h4 className="font-bold text-slate-800 text-sm px-1 truncate">{t.name}</h4>
                                    <p className="text-[10px] text-slate-400 font-medium px-1 line-clamp-1">{t.category?.toUpperCase() || 'STYLE'}</p>

                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDelete(t.id, 'template'); }}
                                        className="absolute top-4 right-4 bg-white/90 w-8 h-8 rounded-full shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs hover:text-red-500 hover:bg-white"
                                        title="Delete Template"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            ))}

                            {/* Add New Card */}
                            <div
                                onClick={() => setShowTemplateManager(true)}
                                className="cursor-pointer bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/50 transition-all flex flex-col items-center justify-center gap-3 text-slate-400 hover:text-indigo-500 min-h-[250px]"
                            >
                                <div className="w-12 h-12 rounded-full bg-white shadow-sm flex items-center justify-center text-xl font-bold">+</div>
                                <span className="font-bold text-xs uppercase tracking-widest">Create New</span>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* STYLE GALLERY MODAL */}
            {showStyleGallery && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowStyleGallery(false)} />
                    <div className="bg-white w-full max-w-2xl rounded-[2.5rem] p-8 relative z-10 shadow-2xl animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-2xl font-black text-slate-900">Style Gallery</h3>
                            <button onClick={() => setShowStyleGallery(false)} className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 hover:bg-slate-200 font-bold">✕</button>
                        </div>

                        <div className="grid grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto pr-2">
                            {styles.map(s => (
                                <div
                                    key={s.id}
                                    onClick={() => {
                                        fetch(s.imageUrl)
                                            .then(r => r.blob())
                                            .then(b => {
                                                const reader = new FileReader();
                                                reader.onload = () => {
                                                    setModelImage(reader.result as string);
                                                    setShowStyleGallery(false);
                                                };
                                                reader.readAsDataURL(b);
                                            });
                                    }}
                                    className="group cursor-pointer relative aspect-square rounded-2xl overflow-hidden border-2 border-slate-100 hover:border-indigo-500 transition-all"
                                >
                                    <img src={s.imageUrl} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 p-3 pt-10">
                                        <p className="text-white text-[10px] font-bold uppercase tracking-wider truncate">{s.name}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* TEMPLATE MANAGER MODAL */}
            {showTemplateManager && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setShowTemplateManager(false)} />
                    <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-8 relative z-10 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto">

                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-black text-slate-900">Save Custom Style</h3>
                            <button onClick={() => setShowTemplateManager(false)} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold">✕</button>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <label className="text-[10px] font-900 text-slate-400 uppercase tracking-widest block mb-2">Template Name</label>
                                <input
                                    value={newTemplateName}
                                    onChange={(e) => setNewTemplateName(e.target.value)}
                                    placeholder="e.g. 'Luxury Dark Mode'"
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-500 focus:bg-white focus:outline-none font-bold text-slate-700 text-sm"
                                />
                            </div>

                            {/* Visual Preview / Cover Selection */}
                            {resultImage && (
                                <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 flex items-center gap-4">
                                    <img src={resultImage} className="w-16 h-16 rounded-lg object-cover bg-white shadow-sm" />
                                    <div className="flex-1">
                                        <h5 className="font-bold text-indigo-900 text-sm">Use Generated Image?</h5>
                                        <p className="text-[10px] text-indigo-600">This will be the cover image for your template.</p>
                                    </div>
                                </div>
                            )}

                            <div>
                                <label className="text-[10px] font-900 text-slate-400 uppercase tracking-widest block mb-2">Description (Optional)</label>
                                <input
                                    value={newTemplateDesc}
                                    onChange={(e) => setNewTemplateDesc(e.target.value)}
                                    placeholder="What is this used for?"
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-500 focus:bg-white focus:outline-none font-medium text-slate-600 text-sm"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-900 text-slate-400 uppercase tracking-widest block mb-2">Detailed Prompt Logic</label>
                                <textarea
                                    value={newTemplatePrompt}
                                    onChange={(e) => setNewTemplatePrompt(e.target.value)}
                                    placeholder="Enter the full instruction set..."
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-indigo-500 focus:bg-white focus:outline-none font-medium text-slate-600 text-sm h-32 resize-none"
                                />
                            </div>

                            {/* Option to save current style reference */}
                            {modelImage && (
                                <div className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl border border-slate-100">
                                    <input
                                        type="checkbox"
                                        checked={saveModelReference}
                                        onChange={(e) => setSaveModelReference(e.target.checked)}
                                        className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500 cursor-pointer"
                                    />
                                    <div className="flex-1">
                                        <label className="text-xs font-bold text-slate-700 block">Include Style Reference</label>
                                        <p className="text-[10px] text-slate-400">Save the current active style image with this template so it auto-loads next time.</p>
                                    </div>
                                    <img src={modelImage} className="w-10 h-10 rounded-lg object-cover bg-white" />
                                </div>
                            )}

                            <button
                                onClick={() => handleSaveTemplate(resultImage)}
                                disabled={!newTemplateName || !newTemplatePrompt || isSavingTemplate}
                                className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-xl shadow-lg shadow-indigo-200 transition-all disabled:opacity-50 disabled:shadow-none"
                            >
                                {isSavingTemplate ? "💾 Saving..." : "💾 Save Template"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
