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
                    <h1 className="text-4xl font-black text-[var(--admin-text-primary)] mb-3 tracking-tight uppercase italic leading-none">
                        Creative <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Studio</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="px-4 py-1.5 bg-indigo-500/10 text-indigo-400 rounded-full text-[10px] font-black uppercase tracking-widest border border-indigo-500/20">
                            Neural Asset Generation Active
                        </span>
                    </div>
                </div>
                <div className="flex bg-[var(--admin-border)]/20 p-2 rounded-[2rem] gap-2 border border-[var(--admin-border)]/50 backdrop-blur-xl">
                    <button
                        onClick={() => setActiveTab('image')}
                        className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${activeTab === 'image' ? 'bg-[var(--admin-primary)] text-white shadow-xl shadow-[var(--admin-primary)]/20 scale-105' : 'text-[var(--admin-text-muted)] hover:text-[var(--admin-text-primary)] hover:bg-white/5'}`}
                    >
                        🖼️ Visual Lab
                    </button>
                    <button
                        onClick={() => setActiveTab('content')}
                        className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${activeTab === 'content' ? 'bg-[var(--admin-primary)] text-white shadow-xl shadow-[var(--admin-primary)]/20 scale-105' : 'text-[var(--admin-text-muted)] hover:text-[var(--admin-text-primary)] hover:bg-white/5'}`}
                    >
                        ✍️ Copywriter
                    </button>
                    <button
                        onClick={() => setActiveTab('theme')}
                        className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all duration-500 ${activeTab === 'theme' ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-xl shadow-purple-500/20 scale-105' : 'text-[var(--admin-text-muted)] hover:text-[var(--admin-text-primary)] hover:bg-white/5'}`}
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
                            <div className="bg-[var(--admin-bg-surface)] rounded-[2.5rem] p-10 border border-[var(--admin-border)] shadow-2xl relative overflow-hidden">
                                <div className="absolute inset-0 bg-gradient-to-br from-[var(--admin-primary)]/5 via-transparent to-transparent opacity-50" />
                                <h3 className="relative text-xl font-900 text-[var(--admin-text-primary)] mb-8 flex items-center gap-3 uppercase italic tracking-tighter">
                                    {activeTab === 'image' ? '🎨 Image Synthesis' : '📝 Smart Description'}
                                </h3>

                                <div className="space-y-8">
                                    {/* Product Selector for Mapping */}
                                    <div className="relative p-6 bg-[var(--admin-border)]/20 rounded-3xl border border-[var(--admin-border)]/50 backdrop-blur-xl">
                                        <label className="text-[10px] font-900 text-[var(--admin-primary)] uppercase tracking-widest ml-1 mb-3 block">Target Product Mapping</label>
                                        <select
                                            value={selectedProductId}
                                            onChange={(e) => setSelectedProductId(e.target.value)}
                                            className="w-full px-5 py-4 bg-[var(--admin-bg-surface)] rounded-2xl border border-[var(--admin-border)] font-black text-[var(--admin-text-primary)] text-xs focus:ring-2 focus:ring-[var(--admin-primary)] appearance-none uppercase tracking-widest shadow-lg"
                                        >
                                            {products.map(p => (
                                                <option key={p.id} value={p.id}>
                                                    {p.name}
                                                </option>
                                            ))}
                                            {products.length === 0 && <option disabled>No products found</option>}
                                        </select>
                                        <div className="mt-3 flex items-center justify-between px-1">
                                            <p className="text-[9px] text-[var(--admin-text-muted)] font-black uppercase tracking-widest opacity-60">Asset ID: {selectedProductId?.slice(0, 8) || '---'}</p>
                                            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 rounded-md text-[8px] font-black uppercase tracking-widest border border-emerald-500/20">Stable</span>
                                        </div>
                                    </div>

                                    {activeTab === 'image' && (
                                        <div className="grid grid-cols-2 gap-4">
                                            <div
                                                onClick={() => productInputRef.current?.click()}
                                                className={`aspect-square rounded-[2.5rem] border-2 border-dashed cursor-pointer flex flex-col items-center justify-center p-6 transition-all duration-500 relative overflow-hidden group/upload ${productImage ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-[var(--admin-border)]/10 border-[var(--admin-border)] hover:border-[var(--admin-primary)]/50'}`}
                                            >
                                                <input type="file" ref={productInputRef} className="hidden" onChange={(e) => handleImageUpload(e, 'product')} />
                                                {productImage ? (
                                                    <img src={productImage} className="w-full h-full object-cover rounded-[1.5rem]" />
                                                ) : (
                                                    <>
                                                        <span className="text-3xl mb-3 group-hover/upload:scale-125 transition-transform duration-500">🎁</span>
                                                        <span className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest text-center leading-tight opacity-60">Source Asset</span>
                                                    </>
                                                )}
                                                <div className="absolute inset-0 bg-gradient-to-t from-[var(--admin-primary)]/10 to-transparent opacity-0 group-hover/upload:opacity-100 transition-opacity" />
                                            </div>
                                            <div
                                                onClick={() => modelInputRef.current?.click()}
                                                className={`relative aspect-square rounded-[2.5rem] border-2 border-dashed cursor-pointer flex flex-col items-center justify-center p-6 transition-all duration-500 relative overflow-hidden group/upload ${modelImage ? 'bg-purple-500/5 border-purple-500/30' : 'bg-[var(--admin-border)]/10 border-[var(--admin-border)] hover:border-[var(--admin-primary)]/50'}`}
                                            >
                                                <input type="file" ref={modelInputRef} className="hidden" onChange={(e) => handleImageUpload(e, 'model')} onClick={(e) => e.stopPropagation()} />
                                                {modelImage ? (
                                                    <img src={modelImage} className="w-full h-full object-cover rounded-[1.5rem]" />
                                                ) : (
                                                    <>
                                                        <span className="text-3xl mb-3 group-hover/upload:scale-125 transition-transform duration-500">👤</span>
                                                        <span className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest text-center leading-tight opacity-60">Style Matrix</span>
                                                        <span
                                                            onClick={(e) => { e.stopPropagation(); setShowStyleGallery(true); }}
                                                            className="mt-3 text-[8px] bg-[var(--admin-primary)] text-white px-3 py-1.5 rounded-full font-black uppercase tracking-widest hover:scale-110 transition-all opacity-100 shadow-lg shadow-[var(--admin-primary)]/20"
                                                        >
                                                            Open Gallery
                                                        </span>
                                                    </>
                                                )}
                                                <div className="absolute inset-0 bg-gradient-to-t from-[var(--admin-primary)]/10 to-transparent opacity-0 group-hover/upload:opacity-100 transition-opacity" />
                                            </div>
                                            {modelImage && (
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); setModelImage(null); }}
                                                    className="absolute top-2 right-2 bg-white/80 p-1 rounded-full shadow-sm hover:bg-white"
                                                >
                                                    ❌
                                                </button>
                                            )}
                                        </div>
                                    )}

                                    <div>
                                        <div className="flex justify-between items-end mb-4">
                                            <label className="text-[10px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest ml-1 block opacity-60"> Synthesis Instructions </label>
                                            <span className="text-[9px] text-[var(--admin-primary)] font-black uppercase tracking-widest cursor-pointer hover:underline" onClick={() => setShowTemplateManager(true)}>+ Library Manifest</span>
                                        </div>

                                        <textarea
                                            value={prompt}
                                            onChange={(e) => setPrompt(e.target.value)}
                                            placeholder="Initialize creative parameters..."
                                            className="w-full px-6 py-5 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-3xl focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] focus:outline-none transition-all font-bold text-[var(--admin-text-primary)] h-40 resize-none text-xs uppercase tracking-widest shadow-inner placeholder:opacity-30"
                                        />
                                        <div className="mt-4 flex flex-wrap gap-2">
                                            <span onClick={() => setPrompt(p => p + " {{product_image}}")} className="px-3 py-1.5 bg-[var(--admin-border)]/20 text-[var(--admin-text-muted)] text-[8px] font-black uppercase tracking-widest rounded-lg cursor-pointer hover:bg-[var(--admin-primary)] hover:text-white transition-all border border-[var(--admin-border)]">
                                                + Inject Product
                                            </span>
                                            <span onClick={() => setPrompt(p => p + " {{model_image}}")} className="px-3 py-1.5 bg-[var(--admin-border)]/20 text-[var(--admin-text-muted)] text-[8px] font-black uppercase tracking-widest rounded-lg cursor-pointer hover:bg-[var(--admin-primary)] hover:text-white transition-all border border-[var(--admin-border)]">
                                                + Inject Style
                                            </span>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleGenerate}
                                        disabled={generating || !prompt}
                                        className="w-full group relative px-10 py-6 bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] font-black rounded-[1.5rem] shadow-2xl transition-all hover:scale-105 active:scale-95 text-[11px] tracking-[0.3em] uppercase overflow-hidden disabled:opacity-30"
                                    >
                                        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                        {generating ? (
                                            <div className="flex items-center justify-center gap-3">
                                                <div className="w-4 h-4 border-2 border-[var(--admin-bg-surface)]/30 border-t-[var(--admin-bg-surface)] rounded-full animate-spin" />
                                                <span>Synthesizing...</span>
                                            </div>
                                        ) : "Initialize Synthesis"}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Output Panel */}
                        <div className="lg:col-span-7">
                            <div className="bg-[var(--admin-bg-surface)] rounded-[3rem] border border-[var(--admin-border)] p-2 min-h-[600px] flex items-center justify-center relative overflow-hidden group shadow-2xl">
                                <div className="absolute inset-0 bg-[var(--admin-border)]/5 pattern-bg opacity-30" />
                                {!resultImage && !resultText && !generating && (
                                    <div className="text-center relative z-10 p-10">
                                        <div className="text-7xl mb-6 opacity-20 grayscale group-hover:scale-110 transition-transform duration-700">🎭</div>
                                        <h4 className="text-xs font-900 text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-50">Waiting for Manifestation</h4>
                                    </div>
                                )}

                                {generating && (
                                    <div className="absolute inset-0 bg-white/60 backdrop-blur-md z-10 flex flex-col items-center justify-center">
                                        <div className="w-20 h-20 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                                        <p className="mt-4 text-slate-900 font-black uppercase tracking-widest text-xs">AI Processing...</p>
                                    </div>
                                )}

                                {activeTab === 'image' && resultImage && (
                                    <div className="w-full h-full p-8 animate-in fade-in duration-1000 relative z-10">
                                        <div className="relative group/output">
                                            <img src={resultImage} alt="AI Generated" className="max-h-[520px] mx-auto object-contain rounded-[2.5rem] shadow-2xl border border-[var(--admin-border)]" />
                                            <div className="absolute inset-0 bg-gradient-to-t from-[var(--admin-bg-surface)] via-transparent to-transparent opacity-0 group-hover/output:opacity-40 transition-opacity rounded-[2.5rem]" />
                                        </div>
                                        <div className="mt-10 flex flex-wrap justify-center gap-4">
                                            <button
                                                onClick={handleAddToProduct}
                                                disabled={mapping}
                                                className="px-10 py-5 bg-[var(--admin-primary)] text-white font-black rounded-3xl shadow-xl shadow-[var(--admin-primary)]/20 hover:scale-105 active:scale-95 transition-all flex items-center gap-3 disabled:opacity-50 text-[10px] uppercase tracking-[0.2em]"
                                            >
                                                {mapping ? "Executing..." : "✅ Deploy to Product"}
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setNewTemplatePrompt(prompt);
                                                    setShowTemplateManager(true);
                                                }}
                                                className="px-8 py-5 bg-[var(--admin-bg-surface)] text-[var(--admin-text-primary)] font-black rounded-3xl shadow-lg border border-[var(--admin-border)] hover:bg-[var(--admin-border)]/20 transition-all flex items-center gap-3 text-[10px] uppercase tracking-[0.2em]"
                                            >
                                                💾 Archive Logic
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'content' && resultText && (
                                    <div className="w-full h-full p-12 bg-[var(--admin-bg-surface)] animate-in slide-in-from-bottom-5 relative z-10">
                                        <div className="max-w-none">
                                            <div className="flex items-center gap-4 mb-10">
                                                <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center text-xl">✨</div>
                                                <h3 className="text-2xl font-black text-[var(--admin-text-primary)] uppercase italic tracking-tighter">
                                                    Optimized Intelligence
                                                </h3>
                                            </div>
                                            <div className="whitespace-pre-wrap text-[var(--admin-text-muted)] font-black text-xs leading-relaxed uppercase tracking-widest border-l-4 border-indigo-500/30 pl-8 italic">
                                                {resultText}
                                            </div>
                                        </div>
                                        <div className="mt-12 flex justify-end">
                                            <button
                                                onClick={handleAddToProduct}
                                                disabled={mapping}
                                                className="group relative px-10 py-5 bg-[var(--admin-primary)] text-white font-black rounded-[1.5rem] shadow-2xl transition-all hover:scale-105 active:scale-95 text-[10px] tracking-[0.2em] uppercase overflow-hidden disabled:opacity-30"
                                            >
                                                <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                                {mapping ? "Syncing Payload..." : "🔄 Update Neural Entity"}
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
                                    className="group cursor-pointer bg-[var(--admin-bg-surface)] rounded-[2.5rem] p-4 border border-[var(--admin-border)] hover:border-[var(--admin-primary)] hover:shadow-2xl hover:shadow-[var(--admin-primary)]/10 transition-all duration-500 relative overflow-hidden hover:-translate-y-2"
                                >
                                    <div className="aspect-[4/5] rounded-[1.8rem] bg-[var(--admin-border)]/20 mb-5 overflow-hidden relative">
                                        {t.coverImage ? (
                                            <img src={t.coverImage} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-4xl opacity-10 grayscale group-hover:scale-125 transition-transform duration-700">✨</div>
                                        )}
                                        <div className="absolute inset-0 bg-gradient-to-t from-[var(--admin-bg-surface)]/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </div>
                                    <h4 className="font-black text-[var(--admin-text-primary)] text-[11px] uppercase tracking-widest px-1 truncate mb-1 group-hover:text-[var(--admin-primary)] transition-colors italic">{t.name}</h4>
                                    <p className="text-[8px] text-[var(--admin-text-muted)] font-black uppercase tracking-[0.2em] px-1 opacity-50">{t.category || 'GENERIC'}</p>

                                    <button
                                        onClick={(e) => { e.stopPropagation(); handleDelete(t.id, 'template'); }}
                                        className="absolute top-6 right-6 bg-rose-500 text-white w-10 h-10 rounded-2xl shadow-xl flex items-center justify-center translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 text-xs hover:scale-110"
                                        title="Purge Logic"
                                    >
                                        🗑️
                                    </button>
                                </div>
                            ))}

                            {/* Add New Card */}
                            <div
                                onClick={() => setShowTemplateManager(true)}
                                className="cursor-pointer bg-[var(--admin-bg-surface)] rounded-[2.5rem] border-2 border-dashed border-[var(--admin-border)] hover:border-[var(--admin-primary)]/50 hover:bg-[var(--admin-primary)]/5 transition-all duration-500 flex flex-col items-center justify-center gap-4 text-[var(--admin-text-muted)] hover:text-[var(--admin-primary)] min-h-[300px] group/add"
                            >
                                <div className="w-16 h-16 rounded-[1.5rem] bg-[var(--admin-border)]/50 flex items-center justify-center text-2xl font-black border border-[var(--admin-border)] group-hover/add:scale-110 group-hover/add:bg-[var(--admin-primary)] group-hover/add:text-white transition-all duration-500">+</div>
                                <span className="font-black text-[10px] uppercase tracking-[0.3em]">Initialize New</span>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {/* STYLE GALLERY MODAL */}
            {
                showStyleGallery && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
                        <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowStyleGallery(false)} />
                        <div className="bg-[var(--admin-bg-surface)] w-full max-w-3xl rounded-[3rem] p-10 relative z-10 shadow-2xl border border-[var(--admin-border)] animate-in zoom-in-95 duration-500">
                            <div className="flex justify-between items-center mb-10">
                                <h3 className="text-2xl font-black text-[var(--admin-text-primary)] uppercase italic tracking-tighter">Style <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Repository</span></h3>
                                <button onClick={() => setShowStyleGallery(false)} className="w-12 h-12 rounded-2xl bg-[var(--admin-border)]/50 flex items-center justify-center text-[var(--admin-text-primary)] hover:bg-[var(--admin-primary)] hover:text-white transition-all font-bold">✕</button>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 max-h-[60vh] overflow-y-auto pr-4 scrollbar-premium">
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
                                        className="group cursor-pointer relative aspect-square rounded-[1.5rem] overflow-hidden border-2 border-[var(--admin-border)] hover:border-[var(--admin-primary)] transition-all duration-500 hover:-translate-y-1"
                                    >
                                        <img src={s.imageUrl} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-5 flex items-end opacity-0 group-hover:opacity-100 transition-opacity">
                                            <p className="text-white text-[9px] font-black uppercase tracking-[0.2em] truncate italic">{s.name}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )
            }

            {/* TEMPLATE MANAGER MODAL */}
            {
                showTemplateManager && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
                        <div className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowTemplateManager(false)} />
                        <div className="bg-[var(--admin-bg-surface)] w-full max-w-lg rounded-[3rem] p-10 relative z-10 shadow-2xl border border-[var(--admin-border)] animate-in zoom-in-95 duration-500 max-h-[90vh] overflow-y-auto scrollbar-premium">

                            <div className="flex justify-between items-center mb-8">
                                <h3 className="text-xl font-black text-[var(--admin-text-primary)] uppercase italic tracking-tighter">Manifest <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Logic</span></h3>
                                <button onClick={() => setShowTemplateManager(false)} className="w-10 h-10 rounded-2xl bg-[var(--admin-border)]/50 flex items-center justify-center text-[var(--admin-text-primary)] font-bold">✕</button>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest block mb-3 opacity-60">Logic Designation</label>
                                    <input
                                        value={newTemplateName}
                                        onChange={(e) => setNewTemplateName(e.target.value)}
                                        placeholder="e.g. 'Cyber-Luxe Obsidian'"
                                        className="w-full px-5 py-4 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] focus:outline-none font-black text-[var(--admin-text-primary)] text-xs uppercase tracking-widest shadow-inner"
                                    />
                                </div>

                                {/* Visual Preview / Cover Selection */}
                                {resultImage && (
                                    <div className="p-5 bg-indigo-500/5 rounded-2xl border border-indigo-500/20 flex items-center gap-5">
                                        <img src={resultImage} className="w-20 h-20 rounded-xl object-cover bg-white shadow-2xl border border-indigo-500/20" />
                                        <div className="flex-1">
                                            <h5 className="font-black text-indigo-400 text-[10px] uppercase tracking-widest mb-1 italic">Visual Signature Captured</h5>
                                            <p className="text-[8px] text-[var(--admin-text-muted)] leading-tight uppercase tracking-tighter opacity-70">This asset will represent the creative vector in the library.</p>
                                        </div>
                                    </div>
                                )}

                                <div>
                                    <label className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest block mb-3 opacity-60">Intelligence Dossier</label>
                                    <input
                                        value={newTemplateDesc}
                                        onChange={(e) => setNewTemplateDesc(e.target.value)}
                                        placeholder="Operational objective..."
                                        className="w-full px-5 py-4 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] focus:outline-none font-black text-[var(--admin-text-primary)] text-xs uppercase tracking-widest shadow-inner placeholder:opacity-30"
                                    />
                                </div>
                                <div>
                                    <label className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest block mb-3 opacity-60">Neural Instruction Set</label>
                                    <textarea
                                        value={newTemplatePrompt}
                                        onChange={(e) => setNewTemplatePrompt(e.target.value)}
                                        placeholder="Full logic payload..."
                                        className="w-full px-5 py-4 bg-[var(--admin-border)]/10 border-2 border-[var(--admin-border)] rounded-2xl focus:border-[var(--admin-primary)] focus:bg-[var(--admin-bg-surface)] focus:outline-none font-black text-[var(--admin-text-primary)] text-xs uppercase tracking-widest h-40 resize-none shadow-inner italic"
                                    />
                                </div>

                                {/* Option to save current style reference */}
                                {modelImage && (
                                    <div className="flex items-center gap-4 p-5 bg-[var(--admin-border)]/10 rounded-2xl border border-[var(--admin-border)]">
                                        <input
                                            type="checkbox"
                                            checked={saveModelReference}
                                            onChange={(e) => setSaveModelReference(e.target.checked)}
                                            className="w-6 h-6 rounded-lg border-2 border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-primary)] transition-all cursor-pointer accent-[var(--admin-primary)]"
                                        />
                                        <div className="flex-1">
                                            <label className="text-[10px] font-black text-[var(--admin-text-primary)] block uppercase tracking-widest mb-1">Persistent Style</label>
                                            <p className="text-[8px] text-[var(--admin-text-muted)] leading-tight uppercase tracking-tighter opacity-60">Anchor the visual reference to this manifestation logic.</p>
                                        </div>
                                        <img src={modelImage} className="w-12 h-12 rounded-xl object-cover bg-white shadow-lg border border-[var(--admin-border)]" />
                                    </div>
                                )}

                                <button
                                    onClick={() => handleSaveTemplate(resultImage)}
                                    disabled={!newTemplateName || !newTemplatePrompt || isSavingTemplate}
                                    className="w-full group relative px-10 py-5 bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] font-black rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-[11px] tracking-[0.3em] uppercase overflow-hidden disabled:opacity-30"
                                >
                                    <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                                    {isSavingTemplate ? "💾 Uploading Logic..." : "💾 Manifest Archive"}
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div>
    );
}
