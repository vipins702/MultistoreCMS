"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useTenant } from "@/contexts/TenantContext";

export default function AdminThemesPage() {
    const { selectedTenantId } = useTenant();
    const [themes, setThemes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedThemeId, setSelectedThemeId] = useState<string | null>(null);

    useEffect(() => {
        if (selectedTenantId) {
            loadThemes();
        } else {
            setLoading(false);
        }
    }, [selectedTenantId]);

    const loadThemes = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/themes?tenantId=${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setThemes(data.themes || []);
                const active = data.themes?.find((t: any) => t.isActive);
                if (active) setSelectedThemeId(active.id);
            }
        } catch (err) {
            console.error("Failed to load themes:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleActivateTheme = async (themeId: string) => {
        try {
            const res = await fetch(`/api/themes/activate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tenantId: selectedTenantId, themeId }),
            });
            if (res.ok) {
                setSelectedThemeId(themeId);
                alert("✅ Theme activated successfully!");
            }
        } catch (err) {
            console.error("Activation failed:", err);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-slate-200 border-t-purple-600 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading Themes...</p>
                </div>
            </div>
        );
    }

    if (!selectedTenantId) {
        return (
            <div className="text-center py-20 bg-white rounded-[2rem] border border-slate-100 shadow-sm">
                <div className="text-7xl mb-6 text-slate-200">🎨</div>
                <h3 className="text-2xl font-black text-slate-300 uppercase tracking-tighter">No Tenant Selected</h3>
                <p className="text-slate-400 font-medium mt-2">Please select a store to manage its themes</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">Theme Library</h1>
                    <p className="text-slate-500 font-medium tracking-tight">Select and customize the visual identity of your store (Data-driven)</p>
                </div>
                <button className="px-6 py-3 bg-slate-900 text-white font-bold rounded-2xl hover:bg-slate-800 transition-all shadow-lg hover:shadow-indigo-500/25 flex items-center gap-2">
                    <span>✨</span> Browse Theme Store
                </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {themes.length > 0 ? (
                    themes.map((theme) => (
                        <div
                            key={theme.id}
                            className={`group bg-white rounded-[2.5rem] border-2 transition-all duration-500 overflow-hidden relative shadow-xl shadow-slate-200/40 ${theme.id === selectedThemeId
                                ? 'border-indigo-500 scale-[1.02]'
                                : 'border-slate-50 hover:border-slate-200'
                                }`}
                        >
                            <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                                {theme.thumbnail && (theme.thumbnail.startsWith('http') || theme.thumbnail.startsWith('data:') || theme.thumbnail.startsWith('/')) ? (
                                    <img
                                        src={theme.thumbnail}
                                        alt={theme.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    />
                                ) : (
                                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 to-white">
                                        <span className="text-8xl mb-4 group-hover:scale-125 transition-transform duration-500 drop-shadow-xl">{theme.thumbnail || '🖼️'}</span>
                                        <div className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.2em]">Visual Signature</div>
                                    </div>
                                )}

                                {theme.id === selectedThemeId && (
                                    <div className="absolute top-6 right-6 bg-indigo-500 text-white px-4 py-1.5 rounded-full text-[10px] font-900 uppercase tracking-widest shadow-lg">
                                        Active
                                    </div>
                                )}

                                <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center p-8 backdrop-blur-[2px]">
                                    <div className="flex flex-col gap-3 w-full max-w-[200px]">
                                        {theme.id !== selectedThemeId ? (
                                            <button
                                                onClick={() => handleActivateTheme(theme.id)}
                                                className="w-full py-4 bg-indigo-600 text-white font-900 rounded-2xl text-sm shadow-2xl transition-all hover:bg-indigo-500 hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                                            >
                                                <span>⚡</span> Activate Theme
                                            </button>
                                        ) : (
                                            <div className="w-full py-4 bg-emerald-500/20 border border-emerald-500/50 text-emerald-100 font-900 rounded-2xl text-sm backdrop-blur-md text-center">
                                                Active Theme
                                            </div>
                                        )}
                                        <Link
                                            href={`/admin/builder`}
                                            className="w-full py-3 bg-white/20 text-white font-800 rounded-xl text-xs backdrop-blur-md transition-all hover:bg-white/30 text-center"
                                        >
                                            Customize Layout
                                        </Link>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8">
                                <div className="flex items-start justify-between mb-2">
                                    <h3 className="text-xl font-900 text-slate-900 tracking-tight">{theme.name}</h3>
                                    <span className="text-[10px] font-900 bg-slate-100 text-slate-500 px-3 py-1 rounded-lg uppercase tracking-widest">v{theme.version || '1.0'}</span>
                                </div>
                                <p className="text-sm text-slate-500 font-medium line-clamp-2 mb-6 tracking-tight">
                                    {theme.description || "A clean and modern theme designed for high-conversion e-commerce."}
                                </p>

                                <div className="flex items-center justify-between">
                                    <div className="flex -space-x-2">
                                        {[1, 2, 3].map(i => (
                                            <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200" />
                                        ))}
                                        <div className="w-8 h-8 rounded-full border-2 border-white bg-indigo-50 flex items-center justify-center text-[10px] font-800 text-indigo-500">+12</div>
                                    </div>

                                    {theme.id !== selectedThemeId && (
                                        <button
                                            onClick={() => handleActivateTheme(theme.id)}
                                            className="text-sm font-900 text-indigo-500 hover:text-indigo-600 transition-colors uppercase tracking-widest"
                                        >
                                            Activate Theme →
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="col-span-full py-20 bg-slate-50 rounded-[2.5rem] text-center">
                        <p className="font-bold text-slate-400">No themes found in database.</p>
                    </div>
                )}
            </div>

            <div className="bg-slate-900 rounded-[3rem] p-12 text-white relative overflow-hidden shadow-2xl">
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/20 rounded-full -mr-48 -mt-48 blur-3xl" />
                <div className="relative z-10 grid lg:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className="text-4xl font-black mb-6 tracking-tighter">Customize your active theme with our Visual Builder</h2>
                        <p className="text-slate-400 font-medium text-lg leading-relaxed mb-8">
                            Change colors, typography, layout sections and more. Preview your changes in real-time before going live.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link href="/admin/builder" className="px-10 py-5 bg-indigo-500 text-white font-900 rounded-2xl shadow-xl shadow-indigo-500/25 hover:bg-indigo-400 transition-all flex items-center gap-3">
                                <span>🎨</span> Open Visual Editor
                            </Link>
                            <button className="px-10 py-5 bg-white/10 text-white font-900 rounded-2xl hover:bg-white/20 transition-all flex items-center gap-3">
                                <span>📖</span> Documentation
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
