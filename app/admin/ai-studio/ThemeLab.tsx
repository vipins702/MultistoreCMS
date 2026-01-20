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
        <div className="space-y-8">
            {/* Theme Generator Hero */}
            <div className="relative overflow-hidden rounded-[3rem] bg-gradient-to-br from-purple-600 via-pink-500 to-orange-400 p-8 md:p-12">
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iYSIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoNDUpIj48cmVjdCB4PSIwIiB5PSIwIiB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4xKSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3QgZmlsbD0idXJsKCNhKSIgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIvPjwvc3ZnPg==')] opacity-30" />
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="text-4xl">✨</span>
                        <span className="px-4 py-1.5 bg-white/20 backdrop-blur-sm rounded-full text-white text-sm font-bold">AI-Powered</span>
                    </div>
                    <h2 className="text-3xl md:text-4xl font-black text-white mb-3">Theme Generator</h2>
                    <p className="text-white/80 text-lg max-w-2xl font-medium">
                        Generate stunning, category-optimized themes with perfect color palettes, typography, and section layouts—all aligned with your CMS structure.
                    </p>
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Configuration Panel */}
                <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/40 space-y-8">
                    <h3 className="text-xl font-black text-slate-900 flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white text-lg">1</span>
                        Configure Your Theme
                    </h3>

                    {/* Category Selection */}
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4">Choose Industry Category</label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {themeCategories.map((cat) => (
                                <button
                                    key={cat.id}
                                    onClick={() => setSelectedCategory(cat.id)}
                                    className={`relative p-4 rounded-2xl border-2 transition-all text-left group ${selectedCategory === cat.id
                                        ? 'border-purple-500 bg-purple-50 shadow-lg shadow-purple-100'
                                        : 'border-slate-100 hover:border-purple-200 hover:bg-slate-50'
                                        }`}
                                >
                                    <span className="text-2xl block mb-2">{CATEGORY_ICONS[cat.id] || '🏪'}</span>
                                    <span className={`font-bold text-sm block ${selectedCategory === cat.id ? 'text-purple-700' : 'text-slate-700'}`}>
                                        {cat.name}
                                    </span>
                                    <span className="text-[10px] text-slate-400 line-clamp-1">{cat.mood?.split(',')[0]}</span>
                                    {selectedCategory === cat.id && (
                                        <div className="absolute top-2 right-2 w-5 h-5 bg-purple-500 rounded-full flex items-center justify-center">
                                            <span className="text-white text-xs">✓</span>
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                        {isLoadingCategories && (
                            <div className="flex items-center gap-2 mt-4 text-slate-400">
                                <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                                <span className="text-sm">Loading categories...</span>
                            </div>
                        )}
                    </div>

                    {/* Style Selection */}
                    <div>
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4">Design Style</label>
                        <div className="flex flex-wrap gap-2">
                            {STYLE_OPTIONS.map((style) => (
                                <button
                                    key={style.id}
                                    onClick={() => setSelectedStyle(style.id)}
                                    className={`px-4 py-2.5 rounded-xl border-2 transition-all flex items-center gap-2 ${selectedStyle === style.id
                                        ? 'border-purple-500 bg-purple-50 text-purple-700'
                                        : 'border-slate-100 text-slate-600 hover:border-purple-200'
                                        }`}
                                >
                                    <span>{style.icon}</span>
                                    <span className="font-bold text-sm">{style.name}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Business Details */}
                    <div className="space-y-4">
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Business Name (Optional)</label>
                            <input
                                type="text"
                                value={businessName}
                                onChange={(e) => setBusinessName(e.target.value)}
                                placeholder="e.g., Lumina Healthcare"
                                className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-purple-500 focus:bg-white focus:outline-none transition-all font-medium text-slate-700"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Description (Optional)</label>
                            <textarea
                                value={businessDescription}
                                onChange={(e) => setBusinessDescription(e.target.value)}
                                placeholder="Describe your business, target audience, and unique selling points..."
                                rows={3}
                                className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-purple-500 focus:bg-white focus:outline-none transition-all font-medium text-slate-700 resize-none"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Additional Notes</label>
                            <input
                                type="text"
                                value={additionalNotes}
                                onChange={(e) => setAdditionalNotes(e.target.value)}
                                placeholder="e.g., Use dark mode, emphasize trust badges..."
                                className="w-full px-4 py-3.5 bg-slate-50 border-2 border-slate-50 rounded-xl focus:border-purple-500 focus:bg-white focus:outline-none transition-all font-medium text-slate-700"
                            />
                        </div>

                        {/* Section Selection */}
                        <div>
                            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4">Included Sections</label>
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
                                        className={`px-3 py-1.5 rounded-lg border-2 text-xs font-bold transition-all ${selectedSections.includes(section)
                                                ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                                                : 'border-slate-100 bg-slate-50 text-slate-400 opacity-60 hover:opacity-100'
                                            }`}
                                    >
                                        {selectedSections.includes(section) ? '✓ ' : '+ '}
                                        {section.charAt(0).toUpperCase() + section.slice(1).replace(/-/g, ' ')}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Generate Button */}
                    <button
                        onClick={handleGenerateTheme}
                        disabled={generating || !selectedCategory}
                        className="w-full py-5 bg-gradient-to-r from-purple-600 to-pink-500 hover:from-purple-700 hover:to-pink-600 text-white font-black rounded-2xl shadow-xl shadow-purple-200 transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed text-lg"
                    >
                        {generating ? (
                            <>
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                <span>Generating Theme...</span>
                            </>
                        ) : (
                            <>
                                <span>🎨</span>
                                <span>Generate Stunning Theme</span>
                            </>
                        )}
                    </button>
                </div>

                {/* Preview / Results Panel */}
                <div className="space-y-6">
                    {/* Current Preview */}
                    {!generatedTheme && !generating && (
                        <div className="bg-slate-50 rounded-[2rem] border-4 border-dashed border-slate-200 p-12 text-center min-h-[400px] flex flex-col items-center justify-center">
                            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center mb-6">
                                <span className="text-4xl">🎨</span>
                            </div>
                            <h4 className="text-xl font-black text-slate-300 mb-2">Theme Preview</h4>
                            <p className="text-slate-400 font-medium max-w-sm">
                                Configure your preferences and click generate to create a beautiful theme
                            </p>
                        </div>
                    )}

                    {/* Loading State */}
                    {generating && (
                        <div className="bg-white rounded-[2rem] border border-slate-100 p-12 text-center min-h-[400px] flex flex-col items-center justify-center shadow-xl">
                            <div className="relative">
                                <div className="w-24 h-24 border-4 border-purple-200 rounded-full animate-pulse" />
                                <div className="absolute inset-0 w-24 h-24 border-4 border-purple-600 border-t-transparent rounded-full animate-spin" />
                            </div>
                            <h4 className="text-xl font-black text-slate-900 mt-8 mb-2">AI is Crafting Your Theme</h4>
                            <p className="text-slate-500 font-medium">Analyzing colors, typography, and layouts...</p>
                        </div>
                    )}

                    {/* Generated Theme Preview */}
                    {generatedTheme && !generating && (
                        <div className="bg-white rounded-[2rem] border border-slate-100 shadow-xl overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <span className="text-2xl">✨</span>
                                    <div>
                                        <h4 className="font-black text-slate-900">{generatedTheme.siteSettings?.siteName || 'Generated Theme'}</h4>
                                        <p className="text-sm text-slate-500">{themeMetadata?.category} • {themeMetadata?.sectionsGenerated} sections</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowThemePreview(true)}
                                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-xl text-sm font-bold text-slate-600 transition-colors"
                                >
                                    View Details
                                </button>
                            </div>

                            {/* Color Palette Preview */}
                            <div className="p-6">
                                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-4">Color Palette</label>
                                <div className="flex gap-3">
                                    {themeMetadata?.colors && Object.entries(themeMetadata.colors).map(([key, color]) => (
                                        <div key={key} className="flex-1">
                                            <div
                                                className="aspect-square rounded-xl shadow-sm border border-slate-100 mb-2"
                                                style={{ backgroundColor: color as string }}
                                            />
                                            <p className="text-[9px] font-bold text-slate-400 uppercase text-center">{key}</p>
                                            <p className="text-[10px] font-mono text-slate-500 text-center">{color as string}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Typography Preview */}
                            {themeMetadata?.fonts && (
                                <div className="px-6 pb-6">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Typography</label>
                                    <div className="flex gap-4">
                                        <div className="flex-1 p-3 bg-slate-50 rounded-xl">
                                            <p className="text-[10px] text-slate-400 font-bold mb-1">HEADING</p>
                                            <p className="font-bold text-slate-800">{themeMetadata.fonts.heading}</p>
                                        </div>
                                        <div className="flex-1 p-3 bg-slate-50 rounded-xl">
                                            <p className="text-[10px] text-slate-400 font-bold mb-1">BODY</p>
                                            <p className="font-medium text-slate-800">{themeMetadata.fonts.body}</p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Sections Preview */}
                            {generatedTheme?.sections && (
                                <div className="px-6 pb-6">
                                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Generated Sections</label>
                                    <div className="flex flex-wrap gap-2">
                                        {generatedTheme.sections.slice(0, 8).map((section: any, idx: number) => (
                                            <span key={idx} className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs font-medium text-slate-600">
                                                {section.type}
                                            </span>
                                        ))}
                                        {generatedTheme.sections.length > 8 && (
                                            <span className="px-3 py-1.5 bg-purple-100 rounded-lg text-xs font-bold text-purple-600">
                                                +{generatedTheme.sections.length - 8} more
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Actions */}
                            <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                                <button
                                    onClick={handleApplyTheme}
                                    disabled={applyingTheme}
                                    className="flex-1 py-4 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white font-black rounded-xl shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {applyingTheme ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Applying...
                                        </>
                                    ) : (
                                        <>🚀 Apply to Store</>
                                    )}
                                </button>
                                <button
                                    onClick={handleSaveThemeAsTemplate}
                                    className="px-6 py-4 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl border border-slate-200 transition-all flex items-center gap-2"
                                >
                                    💾 Save
                                </button>
                                <button
                                    onClick={handleGenerateTheme}
                                    className="px-6 py-4 bg-white hover:bg-slate-100 text-slate-700 font-bold rounded-xl border border-slate-200 transition-all flex items-center gap-2"
                                    title="Regenerate"
                                >
                                    🔄
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Quick Category Overview */}
            <div className="bg-white rounded-[2rem] p-8 border border-slate-100 shadow-sm">
                <h3 className="text-lg font-black text-slate-900 mb-6 flex items-center gap-2">
                    <span>📚</span> Available Theme Presets
                </h3>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {themeCategories.map((cat) => (
                        <div
                            key={cat.id}
                            className="p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group"
                            onClick={() => {
                                setSelectedCategory(cat.id);
                                window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                        >
                            <div className="flex items-center gap-3 mb-2">
                                <span
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
                                    style={{ backgroundColor: cat.primaryColor + '20' }}
                                >
                                    {CATEGORY_ICONS[cat.id] || '🏪'}
                                </span>
                                <h4 className="font-bold text-slate-800 group-hover:text-purple-600 transition-colors">{cat.name}</h4>
                            </div>
                            <p className="text-xs text-slate-500 line-clamp-2">{cat.description}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Theme Details Modal */}
            {showThemePreview && generatedTheme && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm" onClick={() => setShowThemePreview(false)} />
                    <div className="bg-white w-full max-w-3xl max-h-[80vh] rounded-[2rem] overflow-hidden relative z-10 shadow-2xl">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                            <div>
                                <h3 className="text-xl font-black text-slate-900">Theme Configuration</h3>
                                <p className="text-sm text-slate-500">Full JSON preview of generated theme</p>
                            </div>
                            <button
                                onClick={() => setShowThemePreview(false)}
                                className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-slate-500 hover:bg-slate-100 font-bold shadow-sm"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-6 overflow-y-auto max-h-[60vh]">
                            <pre className="text-xs text-slate-600 bg-slate-50 p-4 rounded-xl overflow-x-auto">
                                {JSON.stringify(generatedTheme, null, 2)}
                            </pre>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
