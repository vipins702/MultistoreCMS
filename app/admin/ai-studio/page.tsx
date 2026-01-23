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
        <div className="max-w-7xl mx-auto space-y-6 pb-10">
            {/* Clean Header & Navigation */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                    <h1 className="text-3xl font-800 text-slate-900 tracking-tight">
                        Creative Studio
                    </h1>
                    <p className="text-sm text-slate-500 mt-1">Generate AI assets and marketing content</p>
                </div>

                <div className="flex bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                    {[
                        { id: 'image', label: 'Visual Lab', icon: '🖼️' },
                        { id: 'content', label: 'Copywriter', icon: '✍️' },
                        { id: 'theme', label: 'Theme Lab', icon: '🎨' }
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id as any)}
                            className={`px-5 py-2.5 rounded-lg text-xs font-700 transition-all flex items-center gap-2 ${activeTab === tab.id
                                ? 'bg-white text-slate-900 shadow-sm'
                                : 'text-slate-500 hover:text-slate-900'}`}
                        >
                            <span>{tab.icon}</span>
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* THEME LAB TAB */}
            {activeTab === 'theme' && (
                <ThemeLab tenantId={selectedTenantId} />
            )}

            {/* IMAGE & CONTENT GENERATION TABS */}
            {(activeTab === 'image' || activeTab === 'content') && (
                <>
                    <div className="grid lg:grid-cols-12 gap-6">
                        {/* Control Panel */}
                        <div className="lg:col-span-5 space-y-6">
                            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm">
                                <h3 className="text-lg font-800 text-slate-900 mb-6 flex items-center gap-2">
                                    {activeTab === 'image' ? 'Image Synthesis' : 'Smart Description'}
                                </h3>

                                <div className="space-y-6">
                                    {/* Product Selector */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] font-800 text-slate-400 uppercase tracking-wider ml-1">Target Product Mapping</label>
                                        <select
                                            value={selectedProductId}
                                            onChange={(e) => setSelectedProductId(e.target.value)}
                                            className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl font-600 text-slate-900 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all shadow-sm"
                                        >
                                            {products.map(p => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                            {products.length === 0 && <option disabled>No products found</option>}
                                        </select>
                                    </div>

                                    {activeTab === 'image' && (
                                        <div className="grid grid-cols-2 gap-4">
                                            <div
                                                onClick={() => productInputRef.current?.click()}
                                                className={`aspect-square rounded-2xl border-2 border-dashed cursor-pointer flex flex-col items-center justify-center p-4 transition-all relative overflow-hidden group ${productImage ? 'bg-slate-50 border-indigo-200' : 'bg-slate-50 border-slate-200 hover:border-indigo-400 hover:bg-slate-100'}`}
                                            >
                                                <input type="file" ref={productInputRef} className="hidden" onChange={(e) => handleImageUpload(e, 'product')} />
                                                {productImage ? (
                                                    <img src={productImage} className="w-full h-full object-cover rounded-xl" />
                                                ) : (
                                                    <>
                                                        <span className="text-2xl mb-2 grayscale opacity-40 group-hover:scale-110 transition-transform">🎁</span>
                                                        <span className="text-[10px] font-700 text-slate-500 uppercase tracking-widest text-center">Source Asset</span>
                                                    </>
                                                )}
                                            </div>
                                            <div
                                                onClick={() => modelInputRef.current?.click()}
                                                className={`relative aspect-square rounded-2xl border-2 border-dashed cursor-pointer flex flex-col items-center justify-center p-4 transition-all relative overflow-hidden group ${modelImage ? 'bg-slate-50 border-purple-200' : 'bg-slate-50 border-slate-200 hover:border-purple-400 hover:bg-slate-100'}`}
                                            >
                                                <input type="file" ref={modelInputRef} className="hidden" onChange={(e) => handleImageUpload(e, 'model')} onClick={(e) => e.stopPropagation()} />
                                                {modelImage ? (
                                                    <img src={modelImage} className="w-full h-full object-cover rounded-xl" />
                                                ) : (
                                                    <>
                                                        <span className="text-2xl mb-2 grayscale opacity-40 group-hover:scale-110 transition-transform">👤</span>
                                                        <span className="text-[10px] font-700 text-slate-500 uppercase tracking-widest text-center">Style Reference</span>
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); setShowStyleGallery(true); }}
                                                            className="mt-3 text-[8px] bg-slate-900 text-white px-3 py-1.5 rounded-lg font-800 uppercase tracking-widest hover:bg-indigo-600 transition-all shadow-sm"
                                                        >
                                                            Open Gallery
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                            {modelImage && (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setModelImage(null); }}
                                                    className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full shadow-md hover:bg-rose-50 hover:text-rose-600 transition-all"
                                                >
                                                    ✕
                                                </button>
                                            )}
                                        </div>
                                    )}

                                    <div className="space-y-2">
                                        <div className="flex justify-between items-end">
                                            <label className="text-[10px] font-800 text-slate-400 uppercase tracking-wider ml-1">Synthesis Instructions</label>
                                            <button
                                                onClick={() => setShowTemplateManager(true)}
                                                className="text-[9px] text-indigo-600 font-700 uppercase tracking-wider hover:underline"
                                            >
                                                + Library Presets
                                            </button>
                                        </div>

                                        <textarea
                                            value={prompt}
                                            onChange={(e) => setPrompt(e.target.value)}
                                            placeholder="Enter your AI instructions..."
                                            className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white outline-none transition-all font-medium text-slate-900 h-40 resize-none text-sm shadow-sm"
                                        />
                                        <div className="flex flex-wrap gap-2 pt-1">
                                            <button onClick={() => setPrompt(p => p + " {{product_image}}")} className="px-3 py-1.5 bg-white text-slate-600 text-[10px] font-700 uppercase border border-slate-200 rounded-lg hover:border-indigo-400 hover:text-indigo-600 transition-all shadow-sm">
                                                + Product
                                            </button>
                                            <button onClick={() => setPrompt(p => p + " {{model_image}}")} className="px-3 py-1.5 bg-white text-slate-600 text-[10px] font-700 uppercase border border-slate-200 rounded-lg hover:border-indigo-400 hover:text-indigo-600 transition-all shadow-sm">
                                                + Style
                                            </button>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleGenerate}
                                        disabled={generating || !prompt}
                                        className="w-full py-4 bg-indigo-600 text-white font-700 rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all text-sm uppercase tracking-wider disabled:opacity-50 disabled:scale-100"
                                    >
                                        {generating ? (
                                            <div className="flex items-center justify-center gap-3">
                                                <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                                <span>Generating...</span>
                                            </div>
                                        ) : "Start Synthesis"}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Output Panel */}
                        <div className="lg:col-span-7">
                            <div className="bg-white rounded-2xl border border-slate-200 p-8 min-h-[600px] flex items-center justify-center relative shadow-sm overflow-hidden">
                                {!resultImage && !resultText && !generating && (
                                    <div className="text-center opacity-40">
                                        <div className="text-6xl mb-4 grayscale">🎭</div>
                                        <h4 className="text-xs font-700 text-slate-400 uppercase tracking-widest">Waiting for output</h4>
                                    </div>
                                )}

                                {generating && (
                                    <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-10 flex flex-col items-center justify-center">
                                        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                                        <p className="mt-4 text-slate-900 font-700 uppercase tracking-widest text-[10px]">Processing Instructions...</p>
                                    </div>
                                )}

                                {activeTab === 'image' && resultImage && (
                                    <div className="w-full h-full animate-in fade-in zoom-in-95 duration-500">
                                        <div className="relative group/output rounded-2xl overflow-hidden border border-slate-100 shadow-2xl">
                                            <img src={resultImage} alt="AI Generated" className="max-h-[500px] mx-auto object-contain" />
                                        </div>
                                        <div className="mt-8 flex flex-wrap justify-center gap-4">
                                            <button
                                                onClick={handleAddToProduct}
                                                disabled={mapping}
                                                className="px-8 py-4 bg-indigo-600 text-white font-700 rounded-xl shadow-lg hover:bg-indigo-700 active:scale-95 transition-all flex items-center gap-2 disabled:opacity-50 text-xs uppercase tracking-wider"
                                            >
                                                {mapping ? "Saving..." : "✅ Save to Product"}
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setNewTemplatePrompt(prompt);
                                                    setShowTemplateManager(true);
                                                }}
                                                className="px-6 py-4 bg-white text-slate-700 font-700 rounded-xl border border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-2 text-xs uppercase tracking-wider shadow-sm"
                                            >
                                                💾 Save Preset
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'content' && resultText && (
                                    <div className="w-full h-full p-6 animate-in slide-in-from-bottom-5 duration-500">
                                        <div className="bg-slate-50 rounded-2xl p-8 border border-slate-100 h-full flex flex-col">
                                            <div className="flex items-center gap-3 mb-6">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center text-xl">✨</div>
                                                <h3 className="text-lg font-800 text-slate-900 uppercase tracking-tight">AI Generated Content</h3>
                                            </div>
                                            <div className="flex-1 overflow-y-auto pr-2">
                                                <div className="whitespace-pre-wrap text-slate-600 font-500 text-sm leading-relaxed border-l-4 border-indigo-200 pl-6">
                                                    {resultText}
                                                </div>
                                            </div>
                                            <div className="mt-8 flex justify-end">
                                                <button
                                                    onClick={handleAddToProduct}
                                                    disabled={mapping}
                                                    className="px-8 py-4 bg-indigo-600 text-white font-700 rounded-xl shadow-lg hover:bg-indigo-700 active:scale-95 transition-all text-xs uppercase tracking-wider disabled:opacity-50"
                                                >
                                                    {mapping ? "Updating..." : "🔄 Update Product Description"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* PRESET GALLERY */}
                    <div className="pt-10 border-t border-slate-100">
                        <div className="flex items-center gap-3 mb-8">
                            <span className="text-3xl">🎨</span>
                            <div>
                                <h3 className="text-xl font-800 text-slate-900">Creative Presets</h3>
                                <p className="text-slate-500 text-sm">Pre-configured AI logic for consistent branding.</p>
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
                                    className="group cursor-pointer bg-white rounded-2xl p-3 border border-slate-200 hover:border-indigo-400 hover:shadow-xl transition-all duration-300 relative overflow-hidden"
                                >
                                    <div className="aspect-[4/5] rounded-xl bg-slate-50 mb-4 overflow-hidden relative">
                                        {t.coverImage ? (
                                            <img src={t.coverImage} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-4xl opacity-10">✨</div>
                                        )}
                                    </div>
                                    <h4 className="font-700 text-slate-900 text-[11px] uppercase tracking-wider px-1 truncate mb-0.5 group-hover:text-indigo-600 transition-colors">{t.name}</h4>
                                    <p className="text-[9px] text-slate-400 font-600 uppercase tracking-widest px-1">{t.category || 'GENERIC'}</p>

                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDelete(t.id, 'template'); }}
                                        className="absolute top-4 right-4 bg-rose-50 text-rose-500 w-8 h-8 rounded-lg shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:bg-rose-500 hover:text-white"
                                        title="Delete Preset"
                                    >
                                        <span className="text-sm">🗑️</span>
                                    </button>
                                </div>
                            ))}

                            <button
                                onClick={() => setShowTemplateManager(true)}
                                className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 hover:border-indigo-300 hover:bg-white transition-all flex flex-col items-center justify-center gap-3 text-slate-400 hover:text-indigo-600 min-h-[250px] group"
                            >
                                <div className="w-12 h-12 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-xl font-bold group-hover:scale-110 transition-transform shadow-sm">+</div>
                                <span className="font-800 text-[10px] uppercase tracking-widest">Add Preset</span>
                            </button>
                        </div>
                    </div>
                </>
            )}

            {/* STYLE GALLERY MODAL */}
            {showStyleGallery && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm transition-all duration-300">
                    <div className="absolute inset-0" onClick={() => setShowStyleGallery(false)} />
                    <div className="bg-white w-full max-w-2xl rounded-2xl p-8 relative z-10 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-300 max-h-[85vh] flex flex-col">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-800 text-slate-900 uppercase tracking-tight">Style Repository</h3>
                            <button onClick={() => setShowStyleGallery(false)} className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition-all">✕</button>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 overflow-y-auto pr-2">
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
                                    className="group cursor-pointer relative aspect-square rounded-xl overflow-hidden border-2 border-slate-100 hover:border-indigo-500 transition-all"
                                >
                                    <img src={s.imageUrl} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                                    <div className="absolute inset-0 bg-indigo-900/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* TEMPLATE MANAGER MODAL */}
            {showTemplateManager && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-sm transition-all duration-300">
                    <div className="absolute inset-0" onClick={() => setShowTemplateManager(false)} />
                    <div className="bg-white w-full max-w-lg rounded-2xl p-8 relative z-10 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-300 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-xl font-800 text-slate-900 uppercase tracking-tight">Save AI Preset</h3>
                            <button onClick={() => setShowTemplateManager(false)} className="w-10 h-10 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 font-bold transition-all">✕</button>
                        </div>

                        <div className="space-y-6">
                            <div className="space-y-2">
                                <label className="text-[10px] font-800 text-slate-400 uppercase tracking-wider ml-1">Preset Name</label>
                                <input
                                    value={newTemplateName}
                                    onChange={(e) => setNewTemplateName(e.target.value)}
                                    placeholder="e.g. Modern Minimal"
                                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none font-600 text-slate-900 text-sm shadow-sm"
                                />
                            </div>

                            {resultImage && (
                                <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100 flex items-center gap-4">
                                    <img src={resultImage} className="w-16 h-16 rounded-lg object-cover bg-white shadow-sm border border-indigo-100" />
                                    <div>
                                        <h5 className="font-800 text-indigo-700 text-[10px] uppercase tracking-wider mb-1">Preview Thumbnail Captured</h5>
                                        <p className="text-[9px] text-indigo-500 uppercase font-600 leading-tight">This will represent the preset in the gallery.</p>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-2">
                                <label className="text-[10px] font-800 text-slate-400 uppercase tracking-wider ml-1">Instructions Set (Logic)</label>
                                <textarea
                                    value={newTemplatePrompt}
                                    onChange={(e) => setNewTemplatePrompt(e.target.value)}
                                    placeholder="The AI prompt logic..."
                                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none font-600 text-slate-900 text-sm h-40 resize-none shadow-sm"
                                />
                            </div>

                            {modelImage && (
                                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                                    <input
                                        type="checkbox"
                                        checked={saveModelReference}
                                        onChange={(e) => setSaveModelReference(e.target.checked)}
                                        className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shadow-sm"
                                    />
                                    <div className="flex-1">
                                        <label className="text-[10px] font-800 text-slate-900 block uppercase tracking-wider mb-0.5">Persistent Style</label>
                                        <p className="text-[9px] text-slate-500 font-500 leading-tight">Link the visual reference to this preset.</p>
                                    </div>
                                    <img src={modelImage} className="w-10 h-10 rounded-lg object-cover bg-white shadow-sm border border-slate-200" />
                                </div>
                            )}

                            <button
                                onClick={() => handleSaveTemplate(resultImage)}
                                disabled={!newTemplateName || !newTemplatePrompt || isSavingTemplate}
                                className="w-full py-4 bg-slate-900 text-white font-700 rounded-xl shadow-lg hover:bg-black active:scale-95 transition-all text-xs uppercase tracking-widest disabled:opacity-30"
                            >
                                {isSavingTemplate ? "Saving..." : "Save to Gallery"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
