"use client";

import { useState, useEffect } from "react";

// Category icons mapping
const CATEGORY_ICONS: Record<string, string> = {
    healthcare: "🏥",
    fashion: "👗",
    electronics: "💻",
    beauty: "💄",
    grocery: "🥗",
    jewelry: "💎",
    fitness: "💪",
    homeDecor: "🏠"
};

// Style options
const STYLE_OPTIONS = [
    { id: "modern", name: "Modern", icon: "✨", desc: "Clean lines, vibrant colors" },
    { id: "minimal", name: "Minimal", icon: "◻️", desc: "Less is more, whitespace" },
    { id: "bold", name: "Bold", icon: "🔥", desc: "Eye-catching, impactful" },
    { id: "elegant", name: "Elegant", icon: "👑", desc: "Sophisticated, refined" },
    { id: "playful", name: "Playful", icon: "🎨", desc: "Fun, colorful, dynamic" }
];

interface ThemeLabProps {
    tenantId: string;
}

export default function ThemeLab({ tenantId }: ThemeLabProps) {
    // Theme Generator States
    const [themeCategories, setThemeCategories] = useState<any[]>([]);
    const [selectedCategory, setSelectedCategory] = useState('healthcare');
    const [selectedStyle, setSelectedStyle] = useState('modern');
    const [businessName, setBusinessName] = useState('');
    const [businessDescription, setBusinessDescription] = useState('');
    const [additionalNotes, setAdditionalNotes] = useState('');
    const [generatedTheme, setGeneratedTheme] = useState<any>(null);
    const [themeMetadata, setThemeMetadata] = useState<any>(null);
    const [isLoadingCategories, setIsLoadingCategories] = useState(false);
    const [generating, setGenerating] = useState(false);
    const [applyingTheme, setApplyingTheme] = useState(false);
    const [showThemePreview, setShowThemePreview] = useState(false);
    const [availableSections, setAvailableSections] = useState<string[]>([]);
    const [selectedSections, setSelectedSections] = useState<string[]>([]);

    useEffect(() => {
        if (tenantId) {
            loadThemeCategories();
        }
    }, [tenantId]);

    const loadThemeCategories = async () => {
        setIsLoadingCategories(true);
        try {
            const res = await fetch('/api/ai/theme-generator');
            if (res.ok) {
                const data = await res.json();
                setThemeCategories(data.categories || []);

                // Load default sections for initial category
                if (data.categories?.length > 0) {
                    loadCategorySections(data.categories[0].id);
                }
            }
        } catch (e) {
            console.error("Failed to load theme categories:", e);
        } finally {
            setIsLoadingCategories(false);
        }
    };

    const loadCategorySections = async (catId: string) => {
        try {
            const res = await fetch(`/api/ai/theme-generator?category=${catId}`);
            if (res.ok) {
                const data = await res.json();
                setAvailableSections(data.sections || []);
                setSelectedSections(data.sections || []);
            }
        } catch (e) {
            console.error("Failed to load category sections:", e);
        }
    };

    useEffect(() => {
        if (selectedCategory) {
            loadCategorySections(selectedCategory);
        }
    }, [selectedCategory]);

    const handleGenerateTheme = async () => {
        if (!selectedCategory) return;
        setGenerating(true);
        setGeneratedTheme(null);
        setThemeMetadata(null);

        try {
            const res = await fetch('/api/ai/theme-generator', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tenantId,
                    category: selectedCategory,
                    style: selectedStyle,
                    businessName: businessName || undefined,
                    description: businessDescription || undefined,
                    additionalNotes: additionalNotes || undefined,
                    includedSections: selectedSections
                })
            });

            if (!res.ok) {
                const errorData = await res.json().catch(() => ({ error: 'Server Error' }));
                
                // Show Subscription Upgrade Prompt specifically for 402 responses
                if (res.status === 402) {
                    alert(`💎 ${errorData.error}\n\nRedirecting to Billing...`);
                    window.location.href = "/admin/settings";
                    return;
                }
                
                throw new Error(errorData.error || `HTTP ${res.status}`);
            }

            const data = await res.json();
            if (data.success && data.theme) {
                setGeneratedTheme(data.theme);
                setThemeMetadata(data.metadata);
                setShowThemePreview(true);
            } else {
                throw new Error("No theme data returned");
            }
        } catch (err: any) {
            console.error("Theme generation failed:", err);
            alert(`⚠️ Theme Generation Error: ${err.message}`);
        } finally {
            setGenerating(false);
        }
    };

    const handleApplyTheme = async () => {
        if (!generatedTheme) return;
        setApplyingTheme(true);

        try {
            // Apply config to tenant directly
            const applyRes = await fetch('/api/themes/config', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tenantId,
                    config: generatedTheme
                })
            });

            if (applyRes.ok) {
                alert("✨ Theme applied successfully! Your store now has a new look.");
                setShowThemePreview(false);
            } else {
                throw new Error("Failed to apply theme configuration");
            }
        } catch (err: any) {
            console.error("Theme apply failed:", err);
            alert(`❌ Failed to apply theme: ${err.message}`);
        } finally {
            setApplyingTheme(false);
        }
    };

    const handleSaveThemeAsTemplate = async () => {
        if (!generatedTheme) return;

        try {
            const res = await fetch('/api/themes', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: generatedTheme.siteSettings?.siteName || `AI Theme - ${selectedCategory}`,
                    slug: `ai-${selectedCategory}-${Date.now()}`,
                    category: selectedCategory,
                    description: `AI Generated ${selectedCategory} theme - ${selectedStyle} style`,
                    configJson: JSON.stringify(generatedTheme),
                    isPremium: false,
                    isActive: true
                })
            });

            if (res.ok) {
                alert("💾 Theme saved to your theme library!");
            } else {
                throw new Error("Failed to save theme");
            }
        } catch (err: any) {
            console.error("Theme save failed:", err);
            alert(`❌ Failed to save: ${err.message}`);
        }
    };

    return (
        <div className="space-y-6">
            {/* Theme Generator Hero - Professional Version */}
            <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200 p-8 md:p-12 shadow-sm">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50 rounded-full blur-3xl -mr-32 -mt-32 opacity-60" />
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-2xl">✨</span>
                        <span className="px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-800 uppercase tracking-wider border border-indigo-100">
                            Neural Theme Engine
                        </span>
                    </div>
                    <h2 className="text-3xl font-800 text-slate-900 mb-3 tracking-tight">Theme Generator</h2>
                    <p className="text-slate-500 text-md max-w-2xl font-500 leading-relaxed">
                        Generate category-optimized themes with perfect color palettes, typography, and section layouts—fully aligned with your store structure.
                    </p>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                {/* Configuration Panel */}
                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm space-y-8">
                    <h3 className="text-lg font-800 text-slate-900 flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-sm">1</span>
                        Configure Theme
                    </h3>

                    {/* Category Selection */}
                    <div className="space-y-4">
                        <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest block">Industry Category</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {themeCategories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={`relative p-4 rounded-xl border-2 transition-all text-left ${selectedCategory === cat.id
                                        ? 'border-indigo-600 bg-indigo-50/30'
                                        : 'border-slate-100 hover:border-slate-200 bg-slate-50/50'
                                        }`}
                                >
                                    <span className="text-xl block mb-2">{CATEGORY_ICONS[cat.id] || '🏪'}</span>
                                    <span className={`font-700 text-xs block ${selectedCategory === cat.id ? 'text-indigo-700' : 'text-slate-700'}`}>
                                        {cat.name}
                                    </span>
                                </button>
                            ))}
                        </div>
                        {isLoadingCategories && (
                            <div className="flex items-center gap-2 mt-4 text-slate-400">
                                <div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                                <span className="text-[10px] uppercase font-700">Loading industries...</span>
                            </div>
                        )}
                    </div>

                    {/* Style Selection */}
                    <div className="space-y-4">
                        <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest block">Design Aesthetic</label>
                        <div className="flex flex-wrap gap-2">
                            {STYLE_OPTIONS.map((style) => (
                                <button
                                    key={style.id}
                                    onClick={() => setSelectedStyle(style.id)}
                                    className={`px-4 py-2 rounded-lg border-2 text-xs font-700 transition-all flex items-center gap-2 ${selectedStyle === style.id
                                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                                        : 'border-slate-100 text-slate-500 hover:border-slate-200'
                                        }`}
                                >
                                    <span>{style.icon}</span>
                                    {style.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Business Details */}
                    <div className="space-y-5">
                        <div className="space-y-2">
                            <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest block">Business Name</label>
                            <input
                                type="text"
                                value={businessName}
                                onChange={(e) => setBusinessName(e.target.value)}
                                placeholder="e.g., Lumina Health"
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-600 text-sm text-slate-700"
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest block">Brand Narrative</label>
                            <textarea
                                value={businessDescription}
                                onChange={(e) => setBusinessDescription(e.target.value)}
                                placeholder="Describe your vision..."
                                rows={3}
                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-600 text-sm text-slate-700 resize-none"
                            />
                        </div>

                        {/* Section Selection */}
                        <div className="space-y-3">
                            <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest block">Component Structure</label>
                            <div className="flex flex-wrap gap-2">
                                {availableSections.map((section) => (
                                    <button
                                        key={section}
                                        onClick={() => {
                                            setSelectedSections(prev =>
                                                prev.includes(section)
                                                    ? prev.filter(s => s !== section)
                                                    : [...prev, section]
                                            );
                                        }}
                                        className={`px-3 py-1.5 rounded-lg border text-[10px] font-700 transition-all uppercase tracking-wider ${selectedSections.includes(section)
                                            ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                            : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300'
                                            }`}
                                    >
                                        {selectedSections.includes(section) ? '✓ ' : '+ '}
                                        {section.replace(/-/g, ' ')}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Generate Button */}
                    <button
                        onClick={handleGenerateTheme}
                        disabled={generating || !selectedCategory}
                        className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-800 rounded-xl shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-3 disabled:opacity-50 text-sm uppercase tracking-wider"
                    >
                        {generating ? (
                            <>
                                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Generating...</span>
                            </>
                        ) : (
                            <>
                                <span>🎨</span>
                                <span>Synthesize Theme</span>
                            </>
                        )}
                    </button>
                </div>

                {/* Preview / Results Panel */}
                <div className="space-y-6">
                    {!generatedTheme && !generating && (
                        <div className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center min-h-[400px] flex flex-col items-center justify-center shadow-inner">
                            <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center mb-4 shadow-sm">
                                <span className="text-3xl grayscale opacity-30">🎨</span>
                            </div>
                            <h4 className="text-sm font-800 text-slate-300 uppercase tracking-widest">Theme Manifestation</h4>
                            <p className="text-[10px] text-slate-400 font-600 mt-2 uppercase tracking-wider">
                                Choose parameters to initialize preview
                            </p>
                        </div>
                    )}

                    {generating && (
                        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center min-h-[400px] flex flex-col items-center justify-center shadow-xl">
                            <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                            <h4 className="text-sm font-800 text-slate-900 mt-6 uppercase tracking-widest">AI Synthesis Active</h4>
                            <p className="text-[11px] text-slate-500 font-600 mt-2 uppercase tracking-wider">Crafting visual identity...</p>
                        </div>
                    )}

                    {generatedTheme && !generating && (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-lg overflow-hidden animate-in zoom-in-95 duration-500">
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                                <div className="flex items-center gap-3">
                                    <span className="text-xl">✨</span>
                                    <div>
                                        <h4 className="font-800 text-slate-900 text-sm">{generatedTheme.siteSettings?.siteName || 'Generated Theme'}</h4>
                                        <p className="text-[10px] font-700 text-slate-400 uppercase tracking-widest">{themeMetadata?.category} • {themeMetadata?.sectionsGenerated} Components</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowThemePreview(true)}
                                    className="px-3 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-800 text-slate-600 transition-all uppercase tracking-wider shadow-sm"
                                >
                                    JSON Config
                                </button>
                            </div>

                            {/* Color Palette Preview */}
                            <div className="p-6 border-b border-slate-100">
                                <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest block mb-4">Master Palette</label>
                                <div className="flex gap-2">
                                    {themeMetadata?.colors && Object.entries(themeMetadata.colors).map(([key, color]) => (
                                        <div key={key} className="flex-1">
                                            <div
                                                className="aspect-square rounded-lg shadow-sm border border-slate-100 mb-2"
                                                style={{ backgroundColor: color as string }}
                                            />
                                            <p className="text-[8px] font-800 text-slate-400 uppercase text-center truncate">{key}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Typography Preview */}
                            {themeMetadata?.fonts && (
                                <div className="p-6 border-b border-slate-100 bg-slate-50/30">
                                    <label className="text-[10px] font-800 text-slate-400 uppercase tracking-widest block mb-3">Modular Scale</label>
                                    <div className="flex gap-3">
                                        <div className="flex-1 p-3 bg-white border border-slate-100 rounded-xl">
                                            <p className="text-[8px] text-slate-400 font-800 mb-1 uppercase">Header</p>
                                            <p className="font-800 text-slate-800 text-sm truncate">{themeMetadata.fonts.heading}</p>
                                        </div>
                                        <div className="flex-1 p-3 bg-white border border-slate-100 rounded-xl">
                                            <p className="text-[8px] text-slate-400 font-800 mb-1 uppercase">Body</p>
                                            <p className="font-600 text-slate-600 text-sm truncate">{themeMetadata.fonts.body}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="p-6 flex gap-3">
                                <button
                                    onClick={handleApplyTheme}
                                    disabled={applyingTheme}
                                    className="flex-1 py-4 bg-emerald-600 hover:bg-emerald-700 text-white font-800 rounded-xl shadow-lg shadow-emerald-100 transition-all flex items-center justify-center gap-2 disabled:opacity-50 text-[11px] uppercase tracking-widest"
                                >
                                    {applyingTheme ? "Deploying..." : "🚀 Deploy Theme"}
                                </button>
                                <button
                                    onClick={handleSaveThemeAsTemplate}
                                    className="px-6 py-4 bg-white hover:bg-slate-50 text-slate-700 font-800 rounded-xl border border-slate-200 transition-all flex items-center gap-2 text-[11px] uppercase tracking-widest"
                                >
                                    💾 Save
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Theme Details Modal */}
            {showThemePreview && generatedTheme && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-all">
                    <div className="absolute inset-0" onClick={() => setShowThemePreview(false)} />
                    <div className="bg-white w-full max-w-2xl max-h-[85vh] rounded-2xl overflow-hidden relative z-10 shadow-2xl flex flex-col border border-slate-200">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                            <div>
                                <h3 className="text-lg font-800 text-slate-900 uppercase tracking-tight">System Configuration</h3>
                                <p className="text-xs text-slate-500 uppercase font-600 tracking-wider">Raw Theme Manifest</p>
                            </div>
                            <button
                                onClick={() => setShowThemePreview(false)}
                                className="w-10 h-10 rounded-lg bg-white flex items-center justify-center text-slate-400 hover:text-slate-900 font-bold shadow-sm"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto bg-slate-900">
                            <pre className="text-[11px] text-indigo-300 font-mono leading-relaxed">
                                {JSON.stringify(generatedTheme, null, 2)}
                            </pre>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
