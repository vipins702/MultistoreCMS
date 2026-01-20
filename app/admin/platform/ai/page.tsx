"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

const PROVIDERS = [
    {
        id: 'google',
        name: 'Google Gemini',
        icon: '💎',
        color: 'from-blue-500 to-indigo-600',
        settings: [
            { key: 'GEMINI_API_KEY', value: '', label: 'Gemini API Key', type: 'password' },
            { key: 'GEMINI_MODEL_TEXT', value: 'gemini-1.5-flash', label: 'Primary Text Model', type: 'model-select', provider: 'google', category: 'text' },
            { key: 'GEMINI_MODEL_VISION', value: 'gemini-1.5-flash', label: 'Primary Vision Model', type: 'model-select', provider: 'google', category: 'vision' },
        ]
    },
    {
        id: 'openai',
        name: 'OpenAI',
        icon: '🤖',
        color: 'from-emerald-500 to-teal-600',
        settings: [
            { key: 'OPENAI_API_KEY', value: '', label: 'OpenAI API Key', type: 'password' },
            { key: 'OPENAI_MODEL_TEXT', value: 'gpt-4o', label: 'Primary Text Model', type: 'model-select', provider: 'openai', category: 'text' },
            { key: 'OPENAI_MODEL_IMAGE', value: 'dall-e-3', label: 'Image Model (DALL-E)', type: 'model-select', provider: 'openai', category: 'image' },
        ]
    },
    {
        id: 'anthropic',
        name: 'Anthropic Claude',
        icon: '🎭',
        color: 'from-orange-500 to-amber-600',
        settings: [
            { key: 'ANTHROPIC_API_KEY', value: '', label: 'Anthropic API Key', type: 'password' },
            { key: 'ANTHROPIC_MODEL_TEXT', value: 'claude-3-5-sonnet-20241022', label: 'Primary Text Model', type: 'model-select', provider: 'anthropic', category: 'text' },
        ]
    },
    {
        id: 'general',
        name: 'Global Routing',
        icon: '🌐',
        color: 'from-slate-700 to-slate-900',
        settings: [
            { key: 'DEFAULT_AI_PROVIDER', value: 'google', label: 'Default LLM Provider', type: 'select', options: ['google', 'openai', 'anthropic'] },
            { key: 'AI_STUDIO_FORCE_LOCAL', value: 'false', label: 'Force Mock Data (Dev Mode)', type: 'boolean' }
        ]
    }
];

export default function AIPlatformSettings() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [activeProvider, setActiveProvider] = useState('google');
    const [settings, setSettings] = useState<any[]>([]);
    const [llmModels, setLlmModels] = useState<any[]>([]);

    // Check if user is superadmin
    useEffect(() => {
        if (status === "loading") return;
        if (!session || session.user?.role !== "SUPER_ADMIN") {
            router.push("/admin");
        }
    }, [session, status, router]);

    useEffect(() => {
        if (session?.user?.role === "SUPER_ADMIN") {
            const allSettings = PROVIDERS.flatMap(p => p.settings);
            setSettings(allSettings);
            loadSettings(allSettings);
            loadLLMModels();
        }
    }, [session]);

    const loadLLMModels = async () => {
        try {
            const res = await fetch('/api/llm-models?activeOnly=true');
            if (res.ok) {
                const data = await res.json();
                setLlmModels(data.models || []);
            }
        } catch (err) {
            console.error("Failed to load LLM models:", err);
        }
    };

    const loadSettings = async (template: any[]) => {
        try {
            setLoading(true);
            const res = await fetch('/api/platform/settings?group=ai');
            if (res.ok) {
                const data = await res.json();
                if (data.settings && data.settings.length > 0) {
                    const merged = template.map(s => {
                        const dbMatch = data.settings.find((ds: any) => ds.key === s.key);
                        return dbMatch ? { ...s, value: dbMatch.value } : s;
                    });
                    setSettings(merged);
                }
            }
        } catch (err) {
            console.error("Failed to load platform settings:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            const res = await fetch('/api/platform/settings', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ settings, group: 'ai' }),
            });

            if (res.ok) {
                alert("✅ Global AI Infrastructure updated across all engines!");
            }
        } catch (err) {
            console.error("Save failed:", err);
        } finally {
            setSaving(false);
        }
    };

    const updateValue = (key: string, value: string) => {
        setSettings(prev => prev.map(s => s.key === key ? { ...s, value } : s));
    };

    if (status === "loading" || loading) return <div className="p-10 text-center font-bold text-slate-400 animate-pulse">Synchronizing AI Node Lattice...</div>;

    if (!session || session.user?.role !== "SUPER_ADMIN") {
        return (
            <div className="max-w-4xl mx-auto p-10 text-center">
                <div className="card-2026 p-12">
                    <div className="text-6xl mb-6">🔒</div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-4">Access Restricted</h2>
                    <p className="text-slate-600">This page is only accessible to Super Administrators.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto space-y-10 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/40">
                <div className="flex items-center gap-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center text-4xl shadow-2xl ring-4 ring-indigo-50">
                        ⚡
                    </div>
                    <div>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter">AI Master Control</h1>
                        <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest mt-1">Multi-Model Engine Orchestration</p>
                    </div>
                </div>
                <div className="flex gap-2 p-2 bg-slate-50 rounded-2xl border border-slate-100">
                    {PROVIDERS.map(p => (
                        <button
                            key={p.id}
                            onClick={() => setActiveProvider(p.id)}
                            className={`px-6 py-3 rounded-xl font-900 text-xs uppercase tracking-tighter transition-all ${activeProvider === p.id ? 'bg-white text-indigo-600 shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            {p.icon} {p.name}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid lg:grid-cols-12 gap-10">
                {/* Left: Active Provider Settings */}
                <div className="lg:col-span-8">
                    {PROVIDERS.filter(p => p.id === activeProvider).map(provider => (
                        <div key={provider.id} className="bg-white rounded-[3rem] p-10 border border-slate-100 shadow-2xl shadow-slate-200/50 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="flex items-center justify-between mb-12">
                                <h3 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                                    <span className={`w-12 h-12 rounded-xl bg-gradient-to-br ${provider.color} flex items-center justify-center text-xl shadow-lg`}>
                                        {provider.icon}
                                    </span>
                                    {provider.name} Configuration
                                </h3>
                                <div className="flex items-center gap-2">
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Active Node</span>
                                </div>
                            </div>

                            <div className="space-y-10">
                                {provider.settings.map((fieldTemplate) => {
                                    const item = settings.find(s => s.key === fieldTemplate.key) || fieldTemplate;
                                    return (
                                        <div key={item.key} className="space-y-4">
                                            <div className="flex justify-between items-end px-2">
                                                <label className="text-xs font-900 text-slate-500 uppercase tracking-widest">{item.label}</label>
                                                <span className="text-[10px] font-bold text-slate-300 font-mono">{item.key}</span>
                                            </div>
                                            {item.type === 'boolean' ? (
                                                <div className="flex gap-4">
                                                    <button
                                                        onClick={() => updateValue(item.key, 'true')}
                                                        className={`flex-1 py-4 rounded-2xl font-black text-sm transition-all border-2 ${item.value === 'true' ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl shadow-indigo-100' : 'bg-slate-50 border-transparent text-slate-400 opacity-60'}`}
                                                    >
                                                        Enabled
                                                    </button>
                                                    <button
                                                        onClick={() => updateValue(item.key, 'false')}
                                                        className={`flex-1 py-4 rounded-2xl font-black text-sm transition-all border-2 ${item.value === 'false' ? 'bg-slate-900 border-slate-900 text-white shadow-xl shadow-slate-100' : 'bg-slate-50 border-transparent text-slate-400 opacity-60'}`}
                                                    >
                                                        Disabled
                                                    </button>
                                                </div>
                                            ) : item.type === 'model-select' ? (
                                                <select
                                                    value={item.value}
                                                    onChange={(e) => updateValue(item.key, e.target.value)}
                                                    className="w-full px-8 py-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-black text-slate-800 appearance-none cursor-pointer"
                                                >
                                                    {llmModels
                                                        .filter(m => {
                                                            const ft = fieldTemplate as any;
                                                            if (m.provider !== ft.provider) return false;
                                                            // If looking for 'vision', also accept 'text' models (multimodal) and 'image' models
                                                            if (ft.category === 'vision') {
                                                                return ['vision', 'text', 'image'].includes(m.category);
                                                            }
                                                            return m.category === ft.category;
                                                        })
                                                        .map((model: any) => (
                                                            <option key={model.modelId} value={model.modelId}>
                                                                {model.displayName}
                                                            </option>
                                                        ))
                                                    }
                                                </select>
                                            ) : item.type === 'select' ? (
                                                <select
                                                    value={item.value}
                                                    onChange={(e) => updateValue(item.key, e.target.value)}
                                                    className="w-full px-8 py-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-black text-slate-800 appearance-none cursor-pointer"
                                                >
                                                    {item.options?.map((opt: string) => (
                                                        <option key={opt} value={opt}>{opt.toUpperCase()}</option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <input
                                                    type={item.type === 'password' ? 'password' : 'text'}
                                                    value={item.value}
                                                    onChange={(e) => updateValue(item.key, e.target.value)}
                                                    placeholder={`Enter ${item.label.toLowerCase()}...`}
                                                    className="w-full px-8 py-5 bg-slate-50 border-2 border-slate-50 rounded-2xl focus:border-indigo-500 focus:bg-white focus:outline-none transition-all font-black text-slate-800 placeholder:text-slate-300"
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-16 pt-10 border-t border-slate-50">
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="w-full py-6 bg-slate-900 text-white font-900 rounded-[2rem] shadow-2xl hover:bg-slate-800 transition-all flex items-center justify-center gap-4 disabled:opacity-50"
                                >
                                    {saving ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                                            Updating Global AI Mesh...
                                        </>
                                    ) : (
                                        <><span>🧠</span> Save & Sync Advanced AI Kit</>
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Right: Quick Insights */}
                <div className="lg:col-span-4 space-y-8">
                    <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500 opacity-20 rounded-full -mr-16 -mt-16 blur-3xl" />
                        <h4 className="text-xl font-900 mb-6 tracking-tight flex items-center gap-3">
                            <span className="text-indigo-400">🛡️</span> Security Hub
                        </h4>
                        <ul className="space-y-6">
                            {[
                                "Keys are encrypted at rest using AES-256.",
                                "Masked in UI for all platform users.",
                                "Scoped to Super Admin clearance level.",
                                "Failover enabled for secondary providers."
                            ].map((text, i) => (
                                <li key={i} className="flex gap-4 items-start">
                                    <span className="text-indigo-500 mt-1">✓</span>
                                    <p className="text-sm font-medium text-slate-400 leading-relaxed">{text}</p>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="bg-indigo-50/50 rounded-[3rem] p-10 border border-indigo-100">
                        <h4 className="text-xl font-900 text-indigo-900 mb-4 tracking-tight">Active Engine</h4>
                        <div className="p-6 bg-white rounded-3xl border border-indigo-100 shadow-sm mb-6">
                            <p className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-1">Global Default</p>
                            <p className="text-2xl font-black text-indigo-600 uppercase">
                                {settings.find(s => s.key === 'DEFAULT_AI_PROVIDER')?.value || 'google'}
                            </p>
                        </div>
                        <p className="text-xs font-bold text-indigo-400 leading-relaxed italic">
                            Changing the default provider will immediately switch the underlying model for AI Studio and Copywriter for all tenants without a custom override.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
