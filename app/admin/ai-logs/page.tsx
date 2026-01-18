"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";
import { formatDistanceToNow } from "date-fns";

export default function AILogsPage() {
    const { selectedTenantId } = useTenant();
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [selectedLog, setSelectedLog] = useState<any | null>(null);

    useEffect(() => {
        if (selectedTenantId) {
            fetchLogs();
        }
    }, [selectedTenantId, page]);

    const fetchLogs = async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/ai/logs?tenantId=${selectedTenantId}&page=${page}&limit=50`);
            const data = await res.json();
            if (data.logs) {
                setLogs(data.logs);
            }
        } catch (err) {
            console.error("Failed to fetch logs", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-black text-[var(--admin-text-primary)] tracking-tighter">AI Intelligence Logs</h1>
                    <p className="text-[var(--admin-text-muted)] mt-2 font-bold uppercase tracking-widest text-sm">Neural Activity Trail</p>
                </div>
                <button
                    onClick={fetchLogs}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-[var(--admin-button-bg)] text-[var(--admin-text-primary)] hover:rotate-180 transition-all duration-700 shadow-xl"
                >
                    🔄
                </button>
            </div>

            <div className="bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] rounded-3xl overflow-hidden shadow-2xl backdrop-blur-3xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-[var(--admin-bg-base)] border-b border-[var(--admin-border)]">
                            <tr>
                                <th className="p-4 pl-8 text-xs font-900 text-[var(--admin-text-muted)] uppercase tracking-widest">Time</th>
                                <th className="p-4 text-xs font-900 text-[var(--admin-text-muted)] uppercase tracking-widest">Model</th>
                                <th className="p-4 text-xs font-900 text-[var(--admin-text-muted)] uppercase tracking-widest">Status</th>
                                <th className="p-4 text-xs font-900 text-[var(--admin-text-muted)] uppercase tracking-widest">Prompt</th>
                                <th className="p-4 text-xs font-900 text-[var(--admin-text-muted)] uppercase tracking-widest">Latency</th>
                                <th className="p-4 text-xs font-900 text-[var(--admin-text-muted)] uppercase tracking-widest">Result</th>
                                <th className="p-4 text-xs font-900 text-[var(--admin-text-muted)] uppercase tracking-widest text-right pr-8">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[var(--admin-border)]">
                            {loading ? (
                                <tr><td colSpan={7} className="p-8 text-center text-[var(--text-muted)] font-bold animate-pulse">Scanning Neural Paths...</td></tr>
                            ) : logs.length === 0 ? (
                                <tr><td colSpan={7} className="p-8 text-center text-[var(--text-muted)] font-bold">No Neural Activity Recorded</td></tr>
                            ) : (
                                logs.map((log) => (
                                    <tr
                                        key={log.id}
                                        className="hover:bg-[var(--admin-border)] hover:bg-opacity-20 transition-colors group cursor-pointer"
                                        onClick={() => setSelectedLog(log)}
                                    >
                                        <td className="p-4 pl-8 font-mono text-xs text-[var(--admin-text-secondary)]">
                                            {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                                        </td>
                                        <td className="p-4">
                                            <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-1 rounded-md text-[10px] uppercase font-900 tracking-wider">
                                                {log.model}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            {log.status === 'SUCCESS' ? (
                                                <span className="text-emerald-400 font-bold text-xs flex items-center gap-1.5">
                                                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Success
                                                </span>
                                            ) : (
                                                <span className="text-rose-400 font-bold text-xs flex items-center gap-1.5">
                                                    <span className="w-1.5 h-1.5 bg-rose-500 rounded-full" /> Failed
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-4 max-w-xs">
                                            <p className="text-sm text-[var(--admin-text-primary)] font-600 truncate">{log.prompt}</p>
                                        </td>
                                        <td className="p-4">
                                            <span className="font-mono text-xs text-[var(--admin-text-muted)]">{log.latencyMs}ms</span>
                                        </td>
                                        <td className="p-4">
                                            {log.response?.includes('Image Generated') ? (
                                                <span className="text-xs font-bold text-sky-400">🖼️ Image</span>
                                            ) : log.response?.includes('Image URL') ? (
                                                <a href={log.response.replace('[Image URL] ', '')} target="_blank" className="text-xs font-bold text-sky-400 hover:underline" onClick={e => e.stopPropagation()}>🖼️ Link</a>
                                            ) : (
                                                <span className="text-xs font-bold text-[var(--admin-text-muted)]">📝 Text</span>
                                            )}
                                        </td>
                                        <td className="p-4 pr-8 text-right">
                                            <button className="text-[var(--admin-text-muted)] hover:text-[var(--admin-text-primary)] transition-colors">
                                                👉
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="p-4 border-t border-[var(--admin-border)] flex justify-between items-center bg-[var(--admin-bg-base)] bg-opacity-30">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-border)] transition-colors disabled:opacity-50 text-[var(--admin-text-primary)]"
                    >
                        Previous
                    </button>
                    <span className="text-xs font-mono text-[var(--admin-text-muted)] font-bold">PAGE {page}</span>
                    <button
                        onClick={() => setPage(p => p + 1)}
                        className="px-4 py-2 rounded-xl text-xs font-bold bg-[var(--admin-bg-surface)] hover:bg-[var(--admin-border)] transition-colors text-[var(--admin-text-primary)]"
                    >
                        Next
                    </button>
                </div>
            </div>

            {/* Detail Modal */}
            {selectedLog && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-8" onClick={() => setSelectedLog(null)}>
                    <div className="bg-[var(--admin-bg-surface)] border border-[var(--admin-border)] w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl p-8 animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-start mb-8">
                            <div>
                                <h2 className="text-2xl font-black text-[var(--admin-text-primary)] tracking-tight">Log Details</h2>
                                <p className="text-sm font-mono text-[var(--admin-text-muted)] mt-1">{selectedLog.id} • {new Date(selectedLog.createdAt).toLocaleString()}</p>
                            </div>
                            <button onClick={() => setSelectedLog(null)} className="text-2xl hover:scale-110 transition-transform">❌</button>
                        </div>

                        <div className="grid grid-cols-2 gap-8 mb-8">
                            <div className="bg-[var(--admin-bg-base)] p-6 rounded-2xl border border-[var(--admin-border)]">
                                <h3 className="text-xs font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-4">Input Prompt</h3>
                                <p className="text-sm text-[var(--admin-text-primary)] whitespace-pre-wrap leading-relaxed">{selectedLog.prompt}</p>
                            </div>
                            <div className="bg-[var(--admin-bg-base)] p-6 rounded-2xl border border-[var(--admin-border)]">
                                <h3 className="text-xs font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-4">Result Output</h3>
                                {selectedLog.response?.includes('Image URL') ? (
                                    <div className="rounded-xl overflow-hidden border border-[var(--admin-border)]">
                                        <img src={selectedLog.response.replace('[Image URL] ', '')} alt="Result" className="w-full h-auto" />
                                    </div>
                                ) : selectedLog.response?.includes('Image Generated') ? (
                                    <div className="flex items-center justify-center h-48 bg-black/20 rounded-xl border border-[var(--admin-border)] border-dashed">
                                        <p className="text-xs text-[var(--admin-text-muted)] font-mono">{selectedLog.response}</p>
                                        {/* Since we don't store base64 in full, we just show metadata */}
                                    </div>
                                ) : (
                                    <p className="text-sm text-[var(--admin-text-primary)] whitespace-pre-wrap font-mono text-xs">{selectedLog.response}</p>
                                )}
                            </div>
                        </div>

                        <div className="bg-[var(--admin-bg-base)] p-6 rounded-2xl border border-[var(--admin-border)]">
                            <h3 className="text-xs font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-4">Technical Metadata</h3>
                            <div className="grid grid-cols-4 gap-4">
                                <div className="p-3 bg-[var(--admin-bg-surface)] rounded-xl border border-[var(--admin-border)]">
                                    <p className="text-[10px] text-[var(--admin-text-muted)] font-bold uppercase">Endpoint</p>
                                    <p className="font-mono text-sm text-[var(--admin-text-primary)]">{selectedLog.endpoint}</p>
                                </div>
                                <div className="p-3 bg-[var(--admin-bg-surface)] rounded-xl border border-[var(--admin-border)]">
                                    <p className="text-[10px] text-[var(--admin-text-muted)] font-bold uppercase">Model</p>
                                    <p className="font-mono text-sm text-[var(--admin-text-primary)]">{selectedLog.model}</p>
                                </div>
                                <div className="p-3 bg-[var(--admin-bg-surface)] rounded-xl border border-[var(--admin-border)]">
                                    <p className="text-[10px] text-[var(--admin-text-muted)] font-bold uppercase">Latency</p>
                                    <p className="font-mono text-sm text-[var(--admin-text-primary)]">{selectedLog.latencyMs}ms</p>
                                </div>
                                <div className="p-3 bg-[var(--admin-bg-surface)] rounded-xl border border-[var(--admin-border)]">
                                    <p className="text-[10px] text-[var(--admin-text-muted)] font-bold uppercase">Status</p>
                                    <p className={`font-mono text-sm font-bold ${selectedLog.status === 'SUCCESS' ? 'text-emerald-400' : 'text-rose-400'}`}>{selectedLog.status}</p>
                                </div>
                            </div>
                            {selectedLog.error && (
                                <div className="mt-4 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                                    <p className="text-xs font-mono text-rose-400 font-bold">ERROR: {selectedLog.error}</p>
                                </div>
                            )}
                            {selectedLog.metadata && (
                                <div className="mt-4">
                                    <h4 className="text-[10px] font-bold text-[var(--admin-text-muted)] uppercase mb-2">Raw JSON</h4>
                                    <pre className="text-[10px] font-mono text-[var(--admin-text-muted)] overflow-x-auto p-2 bg-black/20 rounded-lg">
                                        {selectedLog.metadata}
                                    </pre>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
