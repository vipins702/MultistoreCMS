"use client";

import { useState, useEffect } from "react";
import { useTenant } from "@/contexts/TenantContext";
import { showToast } from "@/components/ToastProvider";
import Link from "next/link";

interface FormSubmission {
    id: string;
    formId: string;
    pageId: string | null;
    data: Record<string, any>;
    metadata: Record<string, any>;
    createdAt: string;
}

export default function FormSubmissionsPage() {
    const { selectedTenantId, allTenants } = useTenant();
    const [submissions, setSubmissions] = useState<FormSubmission[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedFormId, setSelectedFormId] = useState<string>('');
    const [expandedId, setExpandedId] = useState<string | null>(null);

    const selectedTenant = allTenants.find(t => t.id === selectedTenantId);

    useEffect(() => {
        if (selectedTenantId) {
            loadSubmissions();
        } else {
            setLoading(false);
        }
    }, [selectedTenantId, selectedFormId]);

    const loadSubmissions = async () => {
        try {
            setLoading(true);
            const url = selectedFormId
                ? `/api/forms/submit?tenantId=${selectedTenantId}&formId=${selectedFormId}`
                : `/api/forms/submit?tenantId=${selectedTenantId}`;

            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                setSubmissions(data.submissions || []);
            }
        } catch (err) {
            showToast('error', 'Failed to load submissions');
        } finally {
            setLoading(false);
        }
    };

    const exportToCsv = () => {
        if (submissions.length === 0) return;

        // Get all unique keys from data
        const allKeys = new Set<string>();
        submissions.forEach(sub => {
            Object.keys(sub.data).forEach(key => allKeys.add(key));
        });
        const headers = ['Submitted At', 'Form ID', ...Array.from(allKeys)];

        const rows = submissions.map(sub => {
            const row = [
                new Date(sub.createdAt).toLocaleString(),
                sub.formId,
                ...Array.from(allKeys).map(key => sub.data[key] || '')
            ];
            return row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',');
        });

        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `form-submissions-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        showToast('success', 'Exported to CSV!');
    };

    const deleteSubmission = async (id: string) => {
        if (!confirm('Delete this submission?')) return;

        try {
            const res = await fetch(`/api/forms/submit/${id}`, { method: 'DELETE' });
            if (res.ok) {
                setSubmissions(prev => prev.filter(s => s.id !== id));
                showToast('success', 'Submission deleted');
            }
        } catch (err) {
            showToast('error', 'Failed to delete');
        }
    };

    // Get unique form IDs for filtering
    const uniqueFormIds = Array.from(new Set(submissions.map(s => s.formId)));

    if (!selectedTenantId) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] bg-white rounded-3xl border-2 border-dashed border-slate-200 p-20 text-center">
                <div className="w-24 h-24 bg-slate-50 rounded-3xl flex items-center justify-center text-5xl mb-8">
                    📋
                </div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tighter mb-4">No Store Selected</h2>
                <p className="text-slate-500 font-medium max-w-md mx-auto mb-10">
                    Select a tenant store from the sidebar dropdown to view form submissions.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter mb-2">Form Submissions</h1>
                    <p className="text-slate-500 font-bold uppercase text-[10px] tracking-widest flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-500" />
                        {submissions.length} submissions for {selectedTenant?.name}
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    {/* Filter by Form */}
                    <select
                        value={selectedFormId}
                        onChange={(e) => setSelectedFormId(e.target.value)}
                        className="px-4 py-2 bg-slate-100 border-0 rounded-xl text-sm font-semibold focus:ring-2 focus:ring-indigo-500"
                    >
                        <option value="">All Forms</option>
                        {uniqueFormIds.map(id => (
                            <option key={id} value={id}>{id}</option>
                        ))}
                    </select>

                    {/* Export Button */}
                    <button
                        onClick={exportToCsv}
                        disabled={submissions.length === 0}
                        className="px-4 py-2 bg-emerald-600 text-white font-semibold text-sm rounded-xl hover:bg-emerald-700 disabled:opacity-50 transition-colors flex items-center gap-2"
                    >
                        📥 Export CSV
                    </button>
                </div>
            </div>

            {/* Submissions List */}
            {loading ? (
                <div className="h-60 flex items-center justify-center">
                    <div className="w-10 h-10 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin" />
                </div>
            ) : submissions.length === 0 ? (
                <div className="py-20 bg-slate-50 rounded-3xl text-center border-2 border-dashed border-slate-200">
                    <div className="text-5xl mb-6 grayscale opacity-30">📬</div>
                    <h3 className="text-xl font-bold text-slate-400">No submissions yet</h3>
                    <p className="text-slate-400 text-sm mt-2">Forms created with the page builder will send submissions here.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {submissions.map((submission, idx) => (
                        <div
                            key={submission.id}
                            className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:border-indigo-200 transition-colors"
                        >
                            {/* Header */}
                            <div
                                className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 transition-colors"
                                onClick={() => setExpandedId(expandedId === submission.id ? null : submission.id)}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center text-indigo-600 font-bold">
                                        {idx + 1}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-slate-900">
                                            Form: <span className="font-mono text-indigo-600">{submission.formId}</span>
                                        </p>
                                        <p className="text-xs text-slate-400">
                                            {new Date(submission.createdAt).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteSubmission(submission.id);
                                        }}
                                        className="p-2 text-slate-400 hover:text-red-500 transition-colors"
                                    >
                                        🗑️
                                    </button>
                                    <span className={`transition-transform ${expandedId === submission.id ? 'rotate-180' : ''}`}>
                                        ▼
                                    </span>
                                </div>
                            </div>

                            {/* Expanded Content */}
                            {expandedId === submission.id && (
                                <div className="border-t border-slate-100 p-4 bg-slate-50">
                                    <div className="grid md:grid-cols-2 gap-4">
                                        {Object.entries(submission.data).map(([key, value]) => (
                                            <div key={key} className="bg-white p-3 rounded-lg border border-slate-200">
                                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">
                                                    {key}
                                                </p>
                                                <p className="text-slate-900 break-words">
                                                    {String(value) || '-'}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Metadata */}
                                    {submission.metadata && (
                                        <div className="mt-4 pt-4 border-t border-slate-200">
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                                                Metadata
                                            </p>
                                            <div className="text-xs text-slate-500 font-mono bg-slate-100 p-3 rounded-lg">
                                                {JSON.stringify(submission.metadata, null, 2)}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
