"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { useTenant } from "@/contexts/TenantContext";
import { DndBuilder } from "@/components/page-builder";
import { BuilderElement } from "@/lib/page-builder/element-library";
import { showToast } from "@/components/ToastProvider";
import Link from "next/link";

function DndBuilderContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { selectedTenantId } = useTenant();

    const pageId = searchParams.get("pageId");
    const [page, setPage] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [initialElements, setInitialElements] = useState<BuilderElement[]>([]);

    // Load page data
    useEffect(() => {
        if (pageId) {
            loadPage();
        } else {
            setLoading(false);
        }
    }, [pageId]);

    const loadPage = async () => {
        try {
            setLoading(true);
            const res = await fetch(`/api/pages/${pageId}`);
            if (res.ok) {
                const data = await res.json();
                setPage(data.page);

                // Parse content to get elements
                if (data.page?.content) {
                    try {
                        const content = typeof data.page.content === 'string'
                            ? JSON.parse(data.page.content)
                            : data.page.content;

                        // Check if it has new builder format (elements array)
                        if (content.elements) {
                            setInitialElements(content.elements);
                        }
                    } catch (e) {
                        console.error('Failed to parse page content:', e);
                    }
                }
            }
        } catch (err) {
            showToast('error', 'Failed to load page');
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (elements: BuilderElement[]) => {
        if (!pageId) {
            showToast('error', 'No page selected');
            return;
        }

        try {
            const res = await fetch(`/api/pages/${pageId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    content: JSON.stringify({
                        elements,
                        version: 2, // New builder format
                        updatedAt: new Date().toISOString()
                    })
                })
            });

            if (res.ok) {
                showToast('success', 'Page saved successfully!');
            } else {
                throw new Error('Failed to save');
            }
        } catch (err) {
            showToast('error', 'Failed to save page');
            throw err;
        }
    };

    if (!pageId) {
        return (
            <div className="h-screen flex flex-col items-center justify-center bg-slate-100">
                <div className="text-center">
                    <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center text-5xl mb-6 shadow-lg mx-auto">
                        📄
                    </div>
                    <h2 className="text-2xl font-bold text-slate-900 mb-2">No Page Selected</h2>
                    <p className="text-slate-500 mb-8">
                        Select a page from the Pages section to start editing with the drag-and-drop builder.
                    </p>
                    <Link
                        href="/admin/pages"
                        className="px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 transition-colors"
                    >
                        ← Back to Pages
                    </Link>
                </div>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="h-screen flex items-center justify-center bg-slate-100">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-slate-500 font-medium">Loading page builder...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-screen overflow-hidden">
            {/* Page info bar */}
            <div className="h-10 bg-slate-900 text-white flex items-center px-4 justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/admin/pages" className="text-slate-400 hover:text-white transition-colors">
                        ← Back
                    </Link>
                    <div className="h-4 w-px bg-slate-700" />
                    <span className="font-semibold">{page?.title || 'Untitled Page'}</span>
                    <span className="text-slate-400 text-sm font-mono">/{page?.slug}</span>
                </div>
                <div className="flex items-center gap-3">
                    <Link
                        href={`/admin/builder?pageId=${pageId}`}
                        className="text-xs text-slate-400 hover:text-white transition-colors"
                    >
                        Switch to Classic Builder
                    </Link>
                </div>
            </div>

            {/* DnD Builder */}
            <div className="h-[calc(100vh-40px)]">
                <DndBuilder
                    initialElements={initialElements}
                    onSave={handleSave}
                    pageId={pageId}
                />
            </div>
        </div>
    );
}

export default function DndBuilderPage() {
    return (
        <Suspense fallback={
            <div className="h-screen flex items-center justify-center bg-slate-100">
                <div className="w-12 h-12 border-4 border-slate-200 border-t-indigo-500 rounded-full animate-spin" />
            </div>
        }>
            <DndBuilderContent />
        </Suspense>
    );
}
