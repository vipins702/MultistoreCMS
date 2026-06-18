"use client";

import { useState, useEffect, useRef } from "react";
import { useTenant } from "@/contexts/TenantContext";
import { showToast } from "@/components/ToastProvider";
import { X, RotateCcw, Camera } from "lucide-react";

// ── Inline modal components ───────────────────────────────────────────────────

function InputModal({
    title,
    defaultValue,
    onConfirm,
    onCancel,
}: {
    title: string;
    defaultValue: string;
    onConfirm: (value: string) => void;
    onCancel: () => void;
}) {
    const [value, setValue] = useState(defaultValue);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => { inputRef.current?.focus(); }, []);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4 animate-in zoom-in-95 duration-150">
                <h3 className="text-base font-800 text-slate-900 mb-5">{title}</h3>
                <input
                    ref={inputRef}
                    type="text"
                    value={value}
                    onChange={e => setValue(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') onConfirm(value); if (e.key === 'Escape') onCancel(); }}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-500 text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 mb-6"
                />
                <div className="flex gap-3 justify-end">
                    <button onClick={onCancel} className="px-5 py-2.5 rounded-xl text-sm font-700 text-slate-600 hover:bg-slate-100 transition-all">
                        Cancel
                    </button>
                    <button onClick={() => onConfirm(value)} className="px-5 py-2.5 rounded-xl text-sm font-700 bg-indigo-600 text-white hover:bg-indigo-700 transition-all">
                        Save
                    </button>
                </div>
            </div>
        </div>
    );
}

function ConfirmModal({
    message,
    onConfirm,
    onCancel,
}: {
    message: string;
    onConfirm: () => void;
    onCancel: () => void;
}) {
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md mx-4 animate-in zoom-in-95 duration-150">
                <div className="w-12 h-12 rounded-xl bg-amber-50 flex items-center justify-center mb-5">
                    <RotateCcw className="w-5 h-5 text-amber-600" />
                </div>
                <h3 className="text-base font-800 text-slate-900 mb-2">Restore Version</h3>
                <p className="text-sm text-slate-500 font-500 mb-6">{message}</p>
                <div className="flex gap-3 justify-end">
                    <button onClick={onCancel} className="px-5 py-2.5 rounded-xl text-sm font-700 text-slate-600 hover:bg-slate-100 transition-all">
                        Cancel
                    </button>
                    <button onClick={onConfirm} className="px-5 py-2.5 rounded-xl text-sm font-700 bg-rose-600 text-white hover:bg-rose-700 transition-all">
                        Restore
                    </button>
                </div>
            </div>
        </div>
    );
}

// ─────────────────────────────────────────────────────────────────────────────

export default function ThemeCustomizer({ initialTenant }: { initialTenant: any }) {
    const { selectedTenantId } = useTenant();
    const [snapshots, setSnapshots] = useState<any[]>([]);
    const [loadingSnapshots, setLoadingSnapshots] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [savingSnapshot, setSavingSnapshot] = useState(false);

    // Modal state — replaces window.prompt / window.confirm
    const [inputModal, setInputModal] = useState<{ open: boolean; defaultValue: string } | null>(null);
    const [confirmModal, setConfirmModal] = useState<{ open: boolean; snapshotId: string } | null>(null);

    useEffect(() => {
        if (selectedTenantId) {
            loadSnapshots();
        }
    }, [selectedTenantId]);

    const loadSnapshots = async () => {
        try {
            setLoadingSnapshots(true);
            const res = await fetch(`/api/themes/snapshots?tenantId=${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setSnapshots(data.snapshots || []);
            }
        } catch (err) {
            console.error("Failed to load snapshots:", err);
        } finally {
            setLoadingSnapshots(false);
        }
    };

    const handleCreateSnapshot = () => {
        setInputModal({ open: true, defaultValue: `Backup ${new Date().toLocaleDateString()}` });
    };

    const doCreateSnapshot = async (name: string) => {
        setInputModal(null);
        if (!name.trim()) return;
        try {
            setSavingSnapshot(true);
            const res = await fetch('/api/themes/snapshots', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tenantId: selectedTenantId,
                    themeId: initialTenant.activeThemeId,
                    name: name.trim(),
                    configJson: {}
                })
            });
            if (res.ok) {
                showToast('success', 'Design version saved successfully');
                loadSnapshots();
            } else {
                showToast('error', 'Failed to save snapshot');
            }
        } catch (err) {
            console.error("Failed to save snapshot:", err);
            showToast('error', 'Failed to save snapshot');
        } finally {
            setSavingSnapshot(false);
        }
    };

    const handleRestore = (snapshotId: string) => {
        setConfirmModal({ open: true, snapshotId });
    };

    const doRestore = async () => {
        const snapshotId = confirmModal?.snapshotId;
        setConfirmModal(null);
        if (!snapshotId) return;
        try {
            const res = await fetch('/api/themes/snapshots/restore', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ snapshotId })
            });
            if (res.ok) {
                showToast('success', 'Theme restored — reloading...');
                setTimeout(() => window.location.reload(), 800);
            } else {
                showToast('error', 'Restore failed');
            }
        } catch (err) {
            console.error("Restore failed:", err);
            showToast('error', 'Restore failed');
        }
    };

    return (
        <>
            {/* Modals */}
            {inputModal?.open && (
                <InputModal
                    title="Name this design version"
                    defaultValue={inputModal.defaultValue}
                    onConfirm={doCreateSnapshot}
                    onCancel={() => setInputModal(null)}
                />
            )}
            {confirmModal?.open && (
                <ConfirmModal
                    message="Current unsaved changes will be lost. This cannot be undone."
                    onConfirm={doRestore}
                    onCancel={() => setConfirmModal(null)}
                />
            )}

            <div className="space-y-10">
                {/* Version Control Header */}
                <div className="bg-indigo-900 rounded-[2rem] p-8 text-white flex items-center justify-between shadow-2xl shadow-indigo-200">
                    <div className="flex items-center gap-6">
                        <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center">
                            <RotateCcw className="w-6 h-6 text-indigo-300" />
                        </div>
                        <div>
                            <h2 className="text-xl font-black tracking-tight">Design Versioning</h2>
                            <p className="text-indigo-300 text-xs font-bold uppercase tracking-widest mt-1">Snapshot & Rollback Engine</p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowHistory(!showHistory)}
                            className="px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl font-bold text-sm transition-all"
                        >
                            {showHistory ? "Close History" : "View History"}
                        </button>
                        <button
                            onClick={handleCreateSnapshot}
                            disabled={savingSnapshot}
                            className="flex items-center gap-2 px-6 py-3 bg-indigo-500 hover:bg-indigo-400 rounded-xl font-bold text-sm transition-all shadow-lg disabled:opacity-50"
                        >
                            <Camera className="w-4 h-4" />
                            {savingSnapshot ? "Saving..." : "Create Snapshot"}
                        </button>
                    </div>
                </div>

                {showHistory && (
                    <div className="bg-white rounded-[2.5rem] border-2 border-indigo-50 p-8 animate-in fade-in slide-in-from-top-4 duration-500">
                        <h3 className="text-lg font-900 text-slate-800 mb-6 flex items-center gap-3">
                            <span className="w-2 h-6 bg-indigo-500 rounded-full" />
                            Available Snapshots
                        </h3>

                        <div className="grid gap-4">
                            {loadingSnapshots ? (
                                <div className="py-10 text-center text-slate-400 font-bold animate-pulse">Loading Archive...</div>
                            ) : snapshots.length === 0 ? (
                                <div className="py-10 text-center text-slate-300 font-medium">No snapshots yet. Create your first one above!</div>
                            ) : snapshots.map(snap => (
                                <div key={snap.id} className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-transparent hover:border-indigo-200 transition-all group">
                                    <div className="flex items-center gap-5">
                                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm">
                                            <Camera className="w-5 h-5 text-slate-400" />
                                        </div>
                                        <div>
                                            <p className="font-800 text-slate-800 tracking-tight">{snap.name}</p>
                                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                                Saved on {new Date(snap.createdAt).toLocaleString()} by {snap.createdByUser?.name || 'Admin'}
                                            </p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => handleRestore(snap.id)}
                                        className="flex items-center gap-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-900 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all hover:bg-indigo-600"
                                    >
                                        <RotateCcw className="w-3.5 h-3.5" />
                                        Restore
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
