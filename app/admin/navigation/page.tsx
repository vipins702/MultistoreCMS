"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";
import { showToast } from "@/components/ToastProvider";
import Link from "next/link";

interface NavigationMenu {
    id: string;
    name: string;
    handle: string;
    isActive: boolean;
    itemCount: number;
}

export default function NavigationPage() {
    const { selectedTenantId, allTenants } = useTenant();
    const [menus, setMenus] = useState<NavigationMenu[]>([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [newMenu, setNewMenu] = useState({ name: '', handle: '' });

    const selectedTenant = allTenants.find(t => t.id === selectedTenantId);

    useEffect(() => {
        if (selectedTenantId) {
            loadMenus();
        } else {
            setLoading(false);
        }
    }, [selectedTenantId]);

    const loadMenus = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/navigation?tenantId=${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setMenus(data.menus.map((m: any) => ({
                    ...m,
                    itemCount: Array.isArray(m.items) ? m.items.length : 0
                })));
            }
        } catch (err) {
            showToast('error', 'Failed to load menus');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateMenu = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMenu.name || !newMenu.handle) return;

        try {
            const res = await fetch('/api/navigation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...newMenu,
                    tenantId: selectedTenantId,
                    items: []
                })
            });

            if (res.ok) {
                const data = await res.json();
                showToast('success', 'Menu created successfully');
                setShowCreateModal(false);
                loadMenus();
            } else {
                const data = await res.json();
                showToast('error', data.error || 'Failed to create menu');
            }
        } catch (err) {
            showToast('error', 'Something went wrong');
        }
    };

    if (!selectedTenantId) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] bg-white rounded-3xl border-2 border-dashed border-slate-200 p-20 text-center">
                <div className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center text-5xl mb-8">
                    🧭
                </div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tighter mb-4">No Store Selected</h2>
                <p className="text-slate-500 font-medium max-w-md mx-auto mb-10">
                    Select a store from the sidebar dropdown to manage its navigation menus.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter mb-2">Navigation Menus</h1>
                    <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-500" />
                        Manage your store's headers, footers and sidebars
                    </p>
                </div>

                <button
                    onClick={() => setShowCreateModal(true)}
                    className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200 flex items-center gap-2"
                >
                    <span>➕</span> Create New Menu
                </button>
            </div>

            {loading ? (
                <div className="h-60 flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin" />
                </div>
            ) : menus.length === 0 ? (
                <div className="py-20 bg-white rounded-3xl text-center border-2 border-dashed border-slate-200">
                    <div className="text-5xl mb-6 grayscale opacity-30">🧭</div>
                    <h3 className="text-xl font-bold text-slate-400">No menus created yet</h3>
                    <p className="text-slate-400 text-sm mt-2">Create your first menu to manage storefront links.</p>
                </div>
            ) : (
                <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {menus.map((menu) => (
                        <div key={menu.id} className="bg-white rounded-3xl border border-slate-200 p-6 hover:border-indigo-500 transition-all group">
                            <div className="flex items-start justify-between mb-6">
                                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-2xl group-hover:bg-indigo-50 transition-colors">
                                    {menu.handle.includes('footer') ? '🦶' : menu.handle.includes('header') ? '🔝' : '🧭'}
                                </div>
                                <div className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-tighter ${menu.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-400'}`}>
                                    {menu.isActive ? 'Active' : 'Draft'}
                                </div>
                            </div>

                            <h3 className="text-xl font-black text-slate-900 mb-1">{menu.name}</h3>
                            <p className="text-xs font-mono text-indigo-600 mb-6">{menu.handle}</p>

                            <div className="flex items-center justify-between pt-6 border-t border-slate-100">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{menu.itemCount} Links</span>
                                <Link
                                    href={`/admin/navigation/${menu.id}`}
                                    className="px-4 py-2 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-lg hover:bg-indigo-600 transition-colors"
                                >
                                    Edit Menu
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
                        <h2 className="text-2xl font-black text-slate-900 mb-6 italic">Create Navigation Menu</h2>
                        <form onSubmit={handleCreateMenu} className="space-y-4">
                            <div>
                                <label className="block text-xs font-black uppercase text-slate-400 mb-2">Menu Name</label>
                                <input
                                    type="text"
                                    value={newMenu.name}
                                    onChange={(e) => {
                                        const name = e.target.value;
                                        setNewMenu(prev => ({
                                            ...prev,
                                            name,
                                            handle: prev.handle || name.toLowerCase().replace(/\s+/g, '-')
                                        }));
                                    }}
                                    className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g. Main Header Menu"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-black uppercase text-slate-400 mb-2">Menu Handle (Unique)</label>
                                <input
                                    type="text"
                                    value={newMenu.handle}
                                    onChange={(e) => setNewMenu(prev => ({ ...prev, handle: e.target.value }))}
                                    className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                                    placeholder="e.g. main-header"
                                    required
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowCreateModal(false)}
                                    className="flex-1 px-6 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
                                >
                                    Create
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
