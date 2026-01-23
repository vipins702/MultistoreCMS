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
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex items-center justify-between bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                <div>
                    <h1 className="text-3xl font-800 text-slate-900 tracking-tight">AI Operations Log</h1>
                    <p className="text-[10px] font-700 text-slate-400 uppercase tracking-widest mt-1">Audit trail for generated assets and content</p>
                </div>
                <button
                    onClick={fetchLogs}
                    className="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-50 text-slate-400 hover:text-indigo-600 hover:bg-white border border-slate-100 hover:border-indigo-100 transition-all shadow-sm"
                >
                    🔄
                </button>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="p-5 pl-8 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Timestamp</th>
                                <th className="p-5 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Model Used</th>
                                <th className="p-5 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Status</th>
                                <th className="p-5 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Input Snippet</th>
                                <th className="p-5 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Latency</th>
                                <th className="p-5 text-[10px] font-800 text-slate-400 uppercase tracking-wider">Type</th>
                                <th className="p-5 text-[10px] font-800 text-slate-400 uppercase tracking-wider text-right pr-8">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan={7} className="p-10 text-center text-slate-400 text-xs font-700 uppercase tracking-widest animate-pulse">Loading AI operation logs...</td></tr>
                            ) : logs.length === 0 ? (
                                <tr><td colSpan={7} className="p-10 text-center text-slate-400 text-xs font-700 uppercase tracking-widest">No AI operations recorded</td></tr>
                            ) : (
                                logs.map((log) => (
                                    <tr
                                        key={log.id}
                                        className="hover:bg-slate-50/50 transition-colors group cursor-pointer"
                                        onClick={() => setSelectedLog(log)}
                                    >
                                        <td className="p-5 pl-8 font-600 text-[11px] text-slate-500 uppercase tracking-tight">
                                            {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                                        </td>
                                        <td className="p-5">
                                            <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-[10px] font-800 uppercase tracking-wide border border-slate-200">
                                                {log.model}
                                            </span>
                                        </td>
                                        <td className="p-5">
                                            {log.status === 'SUCCESS' ? (
                                                <span className="text-emerald-600 font-800 text-[10px] uppercase flex items-center gap-1.5">
                                                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Success
                                                </span>
                                            ) : (
                                                <span className="text-rose-600 font-800 text-[10px] uppercase flex items-center gap-1.5">
                                                    <span className="w-1.5 h-1.5 bg-rose-500 rounded-full" /> Failed
                                                </span>
                                            )}
                                        </td>
                                        <td className="p-5 max-w-xs">
                                            <p className="text-xs text-slate-700 font-600 truncate">{log.prompt}</p>
                                        </td>
                                        <td className="p-5">
                                            <span className="font-700 text-[10px] text-slate-400 uppercase tracking-wider">{log.latencyMs}ms</span>
                                        </td>
                                        <td className="p-5">
                                            {log.response?.includes('Image Generated') ? (
                                                <span className="text-[10px] font-800 text-indigo-600 uppercase">🖼️ Image</span>
                                            ) : log.response?.includes('Image URL') ? (
                                                <a href={log.response.replace('[Image URL] ', '')} target="_blank" className="text-[10px] font-800 text-indigo-600 hover:underline uppercase" onClick={e => e.stopPropagation()}>🖼️ Link</a>
                                            ) : (
                                                <span className="text-[10px] font-800 text-slate-400 uppercase">📝 Text</span>
                                            )}
                                        </td>
                                        <td className="p-5 pr-8 text-right">
                                            <button className="text-slate-300 group-hover:text-indigo-600 transition-all group-hover:translate-x-1">
                                                →
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="p-5 border-t border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <button
                        disabled={page === 1}
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        className="px-5 py-2 rounded-lg text-xs font-800 text-slate-500 bg-white border border-slate-200 hover:text-indigo-600 hover:border-indigo-100 transition-all disabled:opacity-50 uppercase tracking-widest shadow-sm"
                    >
                        Previous
                    </button>
                    <span className="text-[10px] font-800 text-slate-400 uppercase tracking-widest">Page {page}</span>
                    <button
                        onClick={() => setPage(p => p + 1)}
                        className="px-5 py-2 rounded-lg text-xs font-800 text-slate-500 bg-white border border-slate-200 hover:text-indigo-600 hover:border-indigo-100 transition-all uppercase tracking-widest shadow-sm"
                    >
                        Next
                    </button>
                </div>
            </div>

            {/* Detail Modal */}
            {selectedLog && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-8" onClick={() => setSelectedLog(null)}>
                    <div className="bg-white border border-slate-200 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl p-10 animate-in zoom-in-95 duration-300" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-start mb-10">
                            <div>
                                <h2 className="text-2xl font-800 text-slate-900 tracking-tight">Operation Details</h2>
                                <p className="text-[10px] font-700 text-slate-400 mt-2 uppercase tracking-widest">{selectedLog.id} • {new Date(selectedLog.createdAt).toLocaleString()}</p>
                            </div>
                            <button onClick={() => setSelectedLog(null)} className="p-2 hover:bg-slate-100 rounded-xl transition-all">❌</button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-10">
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                <h3 className="text-[10px] font-800 text-slate-400 uppercase tracking-widest mb-4">Input Prompt</h3>
                                <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed font-500">{selectedLog.prompt}</p>
                            </div>
                            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                                <h3 className="text-[10px] font-800 text-slate-400 uppercase tracking-widest mb-4">Output Result</h3>
                                {selectedLog.response?.includes('Image URL') ? (
                                    <div className="rounded-xl overflow-hidden border border-slate-200 bg-white p-2">
                                        <img src={selectedLog.response.replace('[Image URL] ', '')} alt="Result" className="w-full h-auto rounded-lg shadow-sm" />
                                    </div>
                                ) : selectedLog.response?.includes('Image Generated') ? (
                                    <div className="flex items-center justify-center h-48 bg-white rounded-xl border border-slate-200 border-dashed">
                                        <p className="text-[10px] text-slate-400 font-700 uppercase tracking-widest">{selectedLog.response}</p>
                                    </div>
                                ) : (
                                    <p className="text-xs text-slate-500 whitespace-pre-wrap font-600 leading-relaxed bg-white p-4 rounded-xl border border-slate-100">{selectedLog.response}</p>
                                )}
                            </div>
                        </div>

                        <div className="bg-slate-50 p-8 rounded-2xl border border-slate-100">
                            <h3 className="text-[10px] font-800 text-slate-400 uppercase tracking-widest mb-6">Technical Audit</h3>
                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                                    <p className="text-[9px] text-slate-400 font-800 uppercase tracking-wider mb-1">Endpoint</p>
                                    <p className="font-800 text-[11px] text-slate-900 uppercase truncate">{selectedLog.endpoint}</p>
                                </div>
                                <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                                    <p className="text-[9px] text-slate-400 font-800 uppercase tracking-wider mb-1">Model</p>
                                    <p className="font-800 text-[11px] text-slate-900 uppercase">{selectedLog.model}</p>
                                </div>
                                <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                                    <p className="text-[9px] text-slate-400 font-800 uppercase tracking-wider mb-1">Latency</p>
                                    <p className="font-800 text-[11px] text-slate-900 uppercase">{selectedLog.latencyMs}ms</p>
                                </div>
                                <div className="p-4 bg-white rounded-xl border border-slate-100 shadow-sm">
                                    <p className="text-[9px] text-slate-400 font-800 uppercase tracking-wider mb-1">Status</p>
                                    <p className={`font-800 text-[11px] uppercase ${selectedLog.status === 'SUCCESS' ? 'text-emerald-600' : 'text-rose-600'}`}>{selectedLog.status}</p>
                                </div>
                            </div>
                            {selectedLog.error && (
                                <div className="mt-6 p-4 bg-rose-50 border border-rose-100 rounded-xl">
                                    <p className="text-[10px] font-800 text-rose-600 uppercase tracking-widest">Error Detail</p>
                                    <p className="text-xs text-rose-500 font-600 mt-1">{selectedLog.error}</p>
                                </div>
                            )}
                            {selectedLog.metadata && (
                                <div className="mt-8">
                                    <h4 className="text-[9px] font-800 text-slate-400 uppercase tracking-widest mb-3">Payload Data (RAW)</h4>
                                    <pre className="text-[10px] font-600 text-slate-400 overflow-x-auto p-4 bg-slate-100 rounded-xl border border-slate-200">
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
