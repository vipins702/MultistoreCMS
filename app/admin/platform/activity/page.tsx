"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";

export default function PlatformActivityPage() {
    const { selectedTenantId } = useTenant();
    const [logs, setLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState({ action: "", entityType: "" });

    useEffect(() => {
        loadLogs();
    }, [filter, selectedTenantId]);

    const loadLogs = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams(filter as any);
            // Add tenantId filter if a tenant is selected
            if (selectedTenantId) {
                params.set("tenantId", selectedTenantId);
            }
            const res = await fetch(`/api/audit-logs?${params.toString()}`);
            if (res.ok) {
                const data = await res.json();
                setLogs(data.logs || []);
            }
        } catch (err) {
            console.error("Failed to load logs:", err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-8">
            <div className="bg-white rounded-[2.5rem] p-10 border border-slate-100 shadow-xl shadow-slate-200/50">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight">Platform Activity Audit</h1>
                        <p className="text-slate-500 font-medium">Real-time monitoring of all user and system actions across all tenants.</p>
                    </div>
                    <div className="flex gap-4">
                        <select
                            className="px-6 py-3 bg-slate-50 border-2 border-slate-100 rounded-2xl font-bold text-sm focus:outline-none focus:border-indigo-500"
                            value={filter.action}
                            onChange={(e) => setFilter({ ...filter, action: e.target.value })}
                        >
                            <option value="">All Actions</option>
                            <option value="CREATE">Create</option>
                            <option value="UPDATE">Update</option>
                            <option value="DELETE">Delete</option>
                            <option value="LOGIN">Login</option>
                            <option value="ACTIVATE_THEME">Theme Start</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-100">
                            <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Time</th>
                            <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tenant</th>
                            <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Actor</th>
                            <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Action</th>
                            <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Description</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {loading ? (
                            <tr><td colSpan={5} className="px-8 py-20 text-center text-slate-400 animate-pulse font-bold">Scanning Event Horizon...</td></tr>
                        ) : logs.map(log => (
                            <tr key={log.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-8 py-6 font-mono text-xs text-slate-400">
                                    {new Date(log.createdAt).toLocaleString()}
                                </td>
                                <td className="px-8 py-6">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center text-[10px]">🏢</div>
                                        <span className="font-800 text-slate-700 text-sm">{log.tenant?.name || 'Global'}</span>
                                    </div>
                                </td>
                                <td className="px-8 py-6">
                                    <p className="font-800 text-slate-800 text-sm">{log.user?.name || log.actorEmail || 'System'}</p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase">{log.user?.role || log.actorType}</p>
                                </td>
                                <td className="px-8 py-6">
                                    <span className={`px-3 py-1 rounded-full text-[10px] font-900 uppercase tracking-wider ${log.action === 'CREATE' ? 'bg-emerald-50 text-emerald-600' :
                                        log.action === 'DELETE' ? 'bg-rose-50 text-rose-600' :
                                            log.action === 'LOGIN' ? 'bg-indigo-50 text-indigo-600' :
                                                'bg-slate-100 text-slate-500'
                                        }`}>
                                        {log.action}
                                    </span>
                                </td>
                                <td className="px-8 py-6">
                                    <p className="text-sm font-medium text-slate-600 truncate max-w-xs">{log.content}</p>
                                    <p className="text-[10px] text-slate-300 font-mono mt-1">{log.entityType} ({log.entityId?.slice(0, 8)})</p>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
