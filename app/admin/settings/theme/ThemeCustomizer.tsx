"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";

export default function ThemeCustomizer({ initialTenant }: { initialTenant: any }) {
    const { selectedTenantId } = useTenant();
    const [snapshots, setSnapshots] = useState<any[]>([]);
    const [loadingSnapshots, setLoadingSnapshots] = useState(false);
    const [showHistory, setShowHistory] = useState(false);
    const [savingSnapshot, setSavingSnapshot] = useState(false);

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

    const handleCreateSnapshot = async () => {
        const name = prompt("Enter a name for this design version:", `Backup ${new Date().toLocaleDateString()}`);
        if (!name) return;

        try {
            setSavingSnapshot(true);
            // In a real scenario, we'd grab the current config from state
            // For now, we'll assume we're saving the active theme's defaults or current config
            const res = await fetch('/api/themes/snapshots', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    tenantId: selectedTenantId,
                    themeId: initialTenant.activeThemeId,
                    name,
                    configJson: {} // This would be the current editor state
                })
            });

            if (res.ok) {
                alert("✅ Design version saved successfully!");
                loadSnapshots();
            }
        } catch (err) {
            console.error("Failed to save snapshot:", err);
        } finally {
            setSavingSnapshot(false);
        }
    };

    const handleRestore = async (snapshotId: string) => {
        if (!confirm("Are you sure you want to restore this version? Current unsaved changes will be lost.")) return;

        try {
            const res = await fetch('/api/themes/snapshots/restore', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ snapshotId })
            });

            if (res.ok) {
                alert("✅ Theme restored! Reloading...");
                window.location.reload();
            }
        } catch (err) {
            console.error("Restore failed:", err);
        }
    };

    return (
        <div className="space-y-10">
            {/* Version Control Header */}
            <div className="bg-indigo-900 rounded-[2rem] p-8 text-white flex items-center justify-between shadow-2xl shadow-indigo-200">
                <div className="flex items-center gap-6">
                    <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-2xl">
                        ⏪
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
                        className="px-6 py-3 bg-indigo-500 hover:bg-indigo-400 rounded-xl font-bold text-sm transition-all shadow-lg"
                    >
                        {savingSnapshot ? "Saving..." : "📸 Create Snapshot"}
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
                            <div className="py-10 text-center text-slate-300 font-medium">No snapshots found. Create your first one above!</div>
                        ) : snapshots.map(snap => (
                            <div key={snap.id} className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl border border-transparent hover:border-indigo-200 transition-all group">
                                <div className="flex items-center gap-5">
                                    <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm text-xl">
                                        📄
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
                                    className="px-5 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-900 uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-all hover:bg-indigo-600"
                                >
                                    Restore Version
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
