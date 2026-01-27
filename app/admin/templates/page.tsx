"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";
import { useSession } from "next-auth/react";
import { showToast } from "@/components/ToastProvider";

export default function TemplatesManagementPage() {
    const { data: session } = useSession();
    const { allTenants, selectedTenantId } = useTenant();
    const selectedTenant = allTenants.find(t => t.id === selectedTenantId);
    const adminTheme = selectedTenant?.adminTheme || "light";

    const [templates, setTemplates] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTemplate, setEditingTemplate] = useState<any>(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchTemplates();
    }, [selectedTenantId]);

    const fetchTemplates = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/templates?tenantId=${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setTemplates(data.templates || []);
            }
        } catch (err) {
            showToast("error", "Failed to fetch templates");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSaving(true);
        const formData = new FormData(e.currentTarget);
        const payload = {
            name: formData.get("name"),
            description: formData.get("description"),
            category: formData.get("category"),
            content: formData.get("content"),
            isSystem: adminTheme === 'light' ? false : (formData.get("isSystem") === "on"), // Only if super admin actually
            tenantId: selectedTenantId
        };

        try {
            const url = editingTemplate ? `/api/templates/${editingTemplate.id}` : "/api/templates";
            const method = editingTemplate ? "PATCH" : "POST";

            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                showToast("success", `Template ${editingTemplate ? 'updated' : 'created'} successfully!`);
                setIsModalOpen(false);
                setEditingTemplate(null);
                fetchTemplates();
            } else {
                const data = await res.json();
                showToast("error", data.error || "Save failed");
            }
        } catch (err) {
            showToast("error", "Network error");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm("Are you sure you want to delete this pattern? This cannot be undone.")) return;

        try {
            const res = await fetch(`/api/templates/${id}`, { method: "DELETE" });
            if (res.ok) {
                showToast("success", "Pattern deleted");
                fetchTemplates();
            }
        } catch (err) {
            showToast("error", "Delete failed");
        }
    };

    if (loading) {
        return <div className="p-20 text-center animate-pulse text-slate-500 font-black uppercase tracking-widest italic">Synchronizing Template Registry...</div>;
    }

    return (
        <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-1000 pb-20">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <h1 className={`text-6xl font-black tracking-tighter mb-4 italic leading-none ${adminTheme !== 'light' ? 'text-white' : 'text-slate-900'}`}>
                        Blueprint <span className="opacity-50 font-400">Library</span>
                    </h1>
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">Protocol: DESIGN_SYSTEM_ACTIVE</p>
                        </div>
                        <div className="h-3 w-px bg-slate-200 dark:bg-white/10" />
                        <p className="text-[10px] font-black text-indigo-500 uppercase tracking-[0.4em]">{templates.length} Active Nodes</p>
                    </div>
                </div>

                <button
                    onClick={() => {
                        setEditingTemplate(null);
                        setIsModalOpen(true);
                    }}
                    className="group relative px-10 py-5 bg-indigo-600 text-white font-black rounded-[1.5rem] shadow-2xl transition-all hover:scale-105 active:scale-95 text-[11px] tracking-[0.3em] uppercase overflow-hidden italic shadow-indigo-500/20"
                >
                    <div className="absolute inset-0 bg-white/20 -translate-x-full group-hover:translate-x-0 transition-transform duration-500" />
                    <span className="relative z-10">➕ New Template</span>
                </button>
            </div>

            {/* Grid display */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {templates.map((t) => (
                    <div
                        key={t.id}
                        className={`group relative rounded-[3rem] p-8 border transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 overflow-hidden ${adminTheme !== 'light' ? 'bg-slate-900/40 border-white/10' : 'bg-white border-slate-100 shadow-sm'
                            }`}
                    >
                        {/* Background Decoration */}
                        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-1000" />

                        <div className="relative z-10 h-full flex flex-col">
                            <div className="flex items-center justify-between mb-8">
                                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-inner ${adminTheme !== 'light' ? 'bg-white/5' : 'bg-slate-50'}`}>
                                    {t.category === 'sales' ? '🔥' : (t.category === 'landing' ? '💎' : '🧱')}
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => {
                                            setEditingTemplate(t);
                                            setIsModalOpen(true);
                                        }}
                                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${adminTheme !== 'light' ? 'bg-white/5 text-slate-400 hover:text-indigo-400' : 'bg-slate-50 text-slate-400 hover:text-indigo-600'}`}
                                    >
                                        ✏️
                                    </button>
                                    <button
                                        onClick={() => handleDelete(t.id)}
                                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${adminTheme !== 'light' ? 'bg-white/5 text-slate-400 hover:text-red-400' : 'bg-slate-50 text-slate-400 hover:text-red-600'}`}
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>

                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <span className={`text-[8px] font-black px-2 py-0.5 rounded border uppercase tracking-widest ${t.isSystem ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-indigo-500/10 text-indigo-500 border-indigo-500/20'
                                        }`}>
                                        {t.isSystem ? 'System' : 'Custom'}
                                    </span>
                                    <span className={`text-[8px] font-black text-slate-400 uppercase tracking-widest`}>{t.category}</span>
                                </div>
                                <h3 className={`text-xl font-black tracking-tight mb-3 italic ${adminTheme !== 'light' ? 'text-white' : 'text-slate-900'}`}>{t.name}</h3>
                                <p className={`text-xs font-medium leading-relaxed mb-6 line-clamp-2 ${adminTheme !== 'light' ? 'text-slate-400' : 'text-slate-500'}`}>{t.description || "No description provided for this architectural pattern."}</p>
                            </div>

                            <div className={`mt-auto pt-6 border-t ${adminTheme !== 'light' ? 'border-white/5' : 'border-slate-50'}`}>
                                <div className="flex items-center justify-between text-[10px] uppercase font-black tracking-widest transition-opacity group-hover:opacity-100 opacity-50">
                                    <span className="text-slate-500">Node ID: {t.id.slice(0, 8)}</span>
                                    <span className="text-indigo-500">View Structure →</span>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Empty State */}
            {templates.length === 0 && (
                <div className={`py-40 text-center rounded-[4rem] border-4 border-dashed animate-in fade-in zoom-in duration-700 ${adminTheme !== 'light' ? 'border-white/5 bg-white/[0.02]' : 'border-slate-100 bg-slate-50'}`}>
                    <div className="text-7xl mb-10 opacity-20">🌫️</div>
                    <h3 className={`text-2xl font-black uppercase tracking-tighter italic mb-4 ${adminTheme !== 'light' ? 'text-white' : 'text-slate-900'}`}>Void Detected</h3>
                    <p className="text-slate-500 font-bold uppercase text-[10px] tracking-[0.3em]">Initialize your first storefront blueprint to begin.</p>
                </div>
            )}

            {/* CRUD Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/60 backdrop-blur-3xl animate-in fade-in duration-500">
                    <div className={`relative w-full max-w-2xl rounded-[4rem] p-16 shadow-2xl animate-in zoom-in-95 duration-500 border ${adminTheme !== 'light' ? 'bg-slate-900 border-white/10 text-white' : 'bg-white border-slate-100 shadow-2xl'
                        }`}>
                        <div className="flex items-center justify-between mb-12">
                            <h2 className="text-4xl font-black tracking-tighter italic leading-none">
                                {editingTemplate ? 'Modify' : 'Initialize'} <span className="opacity-50 font-400">Pattern</span>
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${adminTheme !== 'light' ? 'bg-white/5 text-slate-400 hover:bg-white/10' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                                }`}>✕</button>
                        </div>

                        <form onSubmit={handleSave} className="space-y-10">
                            <div className="space-y-6">
                                <div>
                                    <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4 ml-2 italic">Designation (Name)</label>
                                    <input
                                        name="name"
                                        required
                                        defaultValue={editingTemplate?.name || ""}
                                        placeholder="e.g., Midnight Flash Sale High-Voltage"
                                        className={`w-full px-8 py-5 border-2 border-transparent rounded-[1.5rem] font-800 text-sm focus:border-indigo-500 focus:outline-none focus:shadow-2xl transition-all shadow-sm ${adminTheme !== 'light' ? 'bg-slate-800 text-white placeholder:text-white/20' : 'bg-slate-50 text-slate-900'
                                            }`}
                                    />
                                </div>

                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4 ml-2 italic">Category</label>
                                        <select
                                            name="category"
                                            defaultValue={editingTemplate?.category || "general"}
                                            className={`w-full px-8 py-5 border-2 border-transparent rounded-[1.5rem] font-800 text-sm focus:border-indigo-500 focus:outline-none appearance-none transition-all shadow-sm ${adminTheme !== 'light' ? 'bg-slate-800 text-white' : 'bg-slate-50 text-slate-900'
                                                }`}
                                        >
                                            <option value="general">General Protocol</option>
                                            <option value="sales">Sales & High-Voltage</option>
                                            <option value="landing">Landing & Conversion</option>
                                            <option value="hero">Hero Sections</option>
                                        </select>
                                    </div>
                                    {session?.user?.role === 'SUPER_ADMIN' && (
                                        <div className="flex items-center gap-4 px-8 py-5 bg-[var(--admin-border)]/5 rounded-[1.5rem] border-2 border-transparent">
                                            <input
                                                type="checkbox"
                                                name="isSystem"
                                                id="isSystem"
                                                defaultChecked={editingTemplate?.isSystem}
                                                className="w-5 h-5 rounded border-indigo-500 text-indigo-600 focus:ring-indigo-500 bg-transparent"
                                            />
                                            <label htmlFor="isSystem" className="text-[10px] font-black text-slate-400 uppercase tracking-widest cursor-pointer">System-Wide Prime</label>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4 ml-2 italic">Architecture Summary</label>
                                    <textarea
                                        name="description"
                                        defaultValue={editingTemplate?.description || ""}
                                        placeholder="Describe the performance metrics of this layout..."
                                        className={`w-full px-8 py-5 border-2 border-transparent rounded-[1.5rem] font-800 text-sm focus:border-indigo-500 focus:outline-none focus:shadow-2xl transition-all shadow-sm min-h-[100px] ${adminTheme !== 'light' ? 'bg-slate-800 text-white placeholder:text-white/20' : 'bg-slate-50 text-slate-900'
                                            }`}
                                    />
                                </div>

                                <div>
                                    <label className="block text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4 ml-2 italic">Structural Data (JSON Content)</label>
                                    <textarea
                                        name="content"
                                        required
                                        defaultValue={editingTemplate?.content || JSON.stringify({ elements: [] }, null, 2)}
                                        className={`w-full px-8 py-5 border-2 border-transparent rounded-[1.5rem] font-mono text-[10px] focus:border-indigo-500 focus:outline-none focus:shadow-2xl transition-all shadow-sm min-h-[150px] ${adminTheme !== 'light' ? 'bg-slate-800 text-white placeholder:text-white/20' : 'bg-slate-50 text-slate-900'
                                            }`}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={saving}
                                className="w-full py-6 bg-indigo-600 text-white font-black rounded-3xl text-[11px] uppercase tracking-[0.3em] hover:bg-indigo-700 shadow-2xl shadow-indigo-500/30 transition-all flex items-center justify-center gap-4 italic"
                            >
                                {saving ? (
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                ) : (
                                    <>💾 Commit Configuration</>
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
