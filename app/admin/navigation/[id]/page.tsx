"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter, useParams } from "next/navigation";
import { useTenant } from "@/contexts/TenantContext";
import { showToast } from "@/components/ToastProvider";
import Link from "next/link";

interface MenuItem {
    id: string;
    label: string;
    url: string;
    type: 'url' | 'page' | 'category' | 'product';
    children: MenuItem[];
}

export default function MenuBuilderPage() {
    const params = useParams();
    const router = useRouter();
    const { selectedTenantId } = useTenant();
    const menuId = params.id as string;

    const [menu, setMenu] = useState<any>(null);
    const [items, setItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    // Form for adding/editing item
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
    const [showItemModal, setShowItemModal] = useState(false);
    const [itemForm, setItemForm] = useState<Partial<MenuItem>>({
        label: '',
        url: '',
        type: 'url'
    });

    useEffect(() => {
        if (menuId) {
            loadMenu();
        }
    }, [menuId]);

    const loadMenu = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/navigation/${menuId}`);
            if (res.ok) {
                const data = await res.json();
                setMenu(data.menu);
                setItems(data.menu.items || []);
            }
        } catch (err) {
            showToast('error', 'Failed to load menu');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setIsSaving(true);
            const res = await fetch(`/api/navigation/${menuId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ items })
            });

            if (res.ok) {
                showToast('success', 'Menu saved successfully');
            } else {
                throw new Error('Failed to save');
            }
        } catch (err) {
            showToast('error', 'Failed to save menu');
        } finally {
            setIsSaving(false);
        }
    };

    const addItem = (parentId?: string) => {
        setEditingItem(null);
        setItemForm({ label: '', url: '', type: 'url', children: [] });
        setShowItemModal(true);
    };

    const editItem = (item: MenuItem) => {
        setEditingItem(item);
        setItemForm(item);
        setShowItemModal(true);
    };

    const deleteItem = (itemId: string, list: MenuItem[] = items): MenuItem[] => {
        return list
            .filter(item => item.id !== itemId)
            .map(item => ({
                ...item,
                children: deleteItem(itemId, item.children)
            }));
    };

    const handleItemSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!itemForm.label) return;

        if (editingItem) {
            // Update existing
            const updateList = (list: MenuItem[]): MenuItem[] => {
                return list.map(item => {
                    if (item.id === editingItem.id) {
                        return { ...item, ...itemForm } as MenuItem;
                    }
                    return { ...item, children: updateList(item.children) };
                });
            };
            setItems(updateList(items));
        } else {
            // Add new
            const newItem: MenuItem = {
                id: `item-${Date.now()}`,
                label: itemForm.label || '',
                url: itemForm.url || '',
                type: itemForm.type as any || 'url',
                children: []
            };
            setItems([...items, newItem]);
        }

        setShowItemModal(false);
    };

    const renderItems = (itemList: MenuItem[], level = 0) => {
        return (
            <div className={`space-y-3 ${level > 0 ? 'ml-8 mt-3 border-l-2 border-slate-100 pl-4' : ''}`}>
                {itemList.map((item) => (
                    <div key={item.id} className="group">
                        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex items-center justify-between hover:border-indigo-500 transition-all shadow-sm">
                            <div className="flex items-center gap-4">
                                <div className="w-8 h-8 bg-slate-50 rounded-lg flex items-center justify-center text-slate-400 group-hover:text-indigo-600 group-hover:bg-indigo-50 transition-colors">
                                    ☰
                                </div>
                                <div>
                                    <p className="font-bold text-slate-900 leading-tight">{item.label}</p>
                                    <p className="text-[10px] font-mono text-slate-400 truncate max-w-[200px]">{item.url}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => editItem(item)}
                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                                >
                                    ✏️
                                </button>
                                <button
                                    onClick={() => setItems(deleteItem(item.id))}
                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>
                        {item.children.length > 0 && renderItems(item.children, level + 1)}
                    </div>
                ))}
                {itemList.length === 0 && level === 0 && (
                    <div className="py-20 bg-slate-50/50 rounded-3xl border-2 border-dashed border-slate-200 text-center">
                        <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">No links added yet</p>
                    </div>
                )}
            </div>
        );
    };

    if (loading) return (
        <div className="h-screen flex items-center justify-center">
            <div className="w-10 h-10 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin" />
        </div>
    );

    return (
        <div className="space-y-8 pb-20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-4 mb-2">
                        <Link href="/admin/navigation" className="text-slate-400 hover:text-slate-900 transition-colors">← Back</Link>
                        <h1 className="text-4xl font-black text-slate-900 tracking-tighter">Edit Menu: {menu?.name}</h1>
                    </div>
                    <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-indigo-500" />
                        Handle: {menu?.handle}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => addItem()}
                        className="px-6 py-3 bg-white border-2 border-slate-200 text-slate-900 font-bold rounded-xl hover:border-indigo-500 transition-all flex items-center gap-2"
                    >

                        <span>➕</span> Add Link
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 flex items-center gap-2"
                    >
                        {isSaving ? 'Saving...' : '💾 Save Changes'}
                    </button>
                </div>
            </div>

            <div className="max-w-3xl">
                {renderItems(items)}
            </div>

            {/* Item Modal */}
            {showItemModal && (
                <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md p-8 shadow-2xl">
                        <h2 className="text-2xl font-black text-slate-900 mb-6 italic">{editingItem ? 'Edit Link' : 'Add Link'}</h2>
                        <form onSubmit={handleItemSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-black uppercase text-slate-400 mb-2">Display Label</label>
                                <input
                                    type="text"
                                    value={itemForm.label}
                                    onChange={(e) => setItemForm({ ...itemForm, label: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-indigo-500"
                                    placeholder="e.g. Shop All"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-black uppercase text-slate-400 mb-2">Link Type</label>
                                <select
                                    value={itemForm.type}
                                    onChange={(e) => setItemForm({ ...itemForm, type: e.target.value as any })}
                                    className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-indigo-500"
                                >
                                    <option value="url">External URL</option>
                                    <option value="page">Store Page</option>
                                    <option value="category">Category</option>
                                    <option value="product">Product</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-black uppercase text-slate-400 mb-2">URL or Path</label>
                                <input
                                    type="text"
                                    value={itemForm.url}
                                    onChange={(e) => setItemForm({ ...itemForm, url: e.target.value })}
                                    className="w-full px-4 py-3 bg-slate-50 border-0 rounded-xl focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                                    placeholder="/products or https://..."
                                    required
                                />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowItemModal(false)}
                                    className="flex-1 px-6 py-3 bg-slate-100 text-slate-600 font-bold rounded-xl hover:bg-slate-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 px-6 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-100"
                                >
                                    {editingItem ? 'Update' : 'Add Link'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
