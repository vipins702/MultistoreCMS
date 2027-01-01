"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Check, ImagePlus, Layers, Loader2, LogOut, Play, Sparkles, Upload, X } from "lucide-react";
import { InstagramIcon as Instagram } from "@/components/icons/InstagramIcon";
import { useTenant } from "@/contexts/TenantContext";
import { showToast } from "@/components/ToastProvider";
import { AutoSyncCard } from "@/components/instagram/AutoSyncCard";

interface Post {
    id: string;
    type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
    image: string;
    imageCount: number;
    caption: string;
    imported: boolean;
    suggestion: { name: string; price: number | null; description: string; tags: string[] };
}

interface Draft {
    key: string;
    mediaId?: string;
    imageUrls?: string[];
    preview: string;
    name: string;
    price: string;
    description: string;
    category: string;
    uploading?: boolean;
}

const ERRORS: Record<string, string> = {
    not_configured: "Instagram connect isn't switched on for this site yet.",
    cancelled: "Instagram connection was cancelled.",
    expired: "That took too long. Please try connecting again.",
    session: "Please sign in again, then connect Instagram.",
    exchange: "Instagram didn't accept the connection. Make sure it's a Business or Creator account and try again.",
};

export default function InstagramImportPage() {
    return (
        <Suspense fallback={null}>
            <InstagramImport />
        </Suspense>
    );
}

function InstagramImport() {
    const { selectedTenantId } = useTenant();
    const params = useSearchParams();
    const [loading, setLoading] = useState(true);
    const [configured, setConfigured] = useState(false);
    const [connected, setConnected] = useState(false);
    const [username, setUsername] = useState<string | undefined>();
    const [posts, setPosts] = useState<Post[]>([]);
    const [next, setNext] = useState<string | null>(null);
    const [loadingMore, setLoadingMore] = useState(false);
    const [drafts, setDrafts] = useState<Draft[]>([]);
    const [importing, setImporting] = useState(false);
    const [done, setDone] = useState<{ imported: number; drafts: number } | null>(null);
    const fileInput = useRef<HTMLInputElement>(null);

    const load = useCallback(async (after?: string | null) => {
        if (!selectedTenantId) return;
        const qs = new URLSearchParams({ tenantId: selectedTenantId });
        if (after) qs.set("after", after);
        const res = await fetch(`/api/instagram/media?${qs}`);
        const data = await res.json().catch(() => ({}));
        setConfigured(Boolean(data.configured));
        setConnected(Boolean(data.connected) && !data.expired);
        setUsername(data.username);
        setNext(data.next || null);
        setPosts((prev) => (after ? [...prev, ...(data.items || [])] : data.items || []));
        if (data.expired) showToast("error", "Instagram connection expired. Please connect again.");
    }, [selectedTenantId]);

    useEffect(() => {
        setLoading(true);
        load().finally(() => setLoading(false));
    }, [load]);

    useEffect(() => {
        const err = params.get("error");
        if (err) showToast("error", ERRORS[err] || "Something went wrong with Instagram.");
        if (params.get("connected")) showToast("success", "Instagram connected");
    }, [params]);

    const selectedIds = useMemo(() => new Set(drafts.filter((d) => d.mediaId).map((d) => d.mediaId)), [drafts]);

    function togglePost(p: Post) {
        if (p.imported) return;
        setDrafts((prev) =>
            prev.some((d) => d.mediaId === p.id)
                ? prev.filter((d) => d.mediaId !== p.id)
                : [
                      ...prev,
                      {
                          key: `ig-${p.id}`,
                          mediaId: p.id,
                          preview: p.image,
                          name: p.suggestion.name,
                          price: p.suggestion.price ? String(p.suggestion.price) : "",
                          description: p.suggestion.description,
                          category: "New Arrivals",
                      },
                  ]
        );
    }

    function update(key: string, patch: Partial<Draft>) {
        setDrafts((prev) => prev.map((d) => (d.key === key ? { ...d, ...patch } : d)));
    }

    async function addPhotos(files: FileList | null) {
        if (!files || !selectedTenantId) return;
        for (const file of Array.from(files).slice(0, 12)) {
            const key = `photo-${crypto.randomUUID()}`;
            const preview = URL.createObjectURL(file);
            const base = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\b(img|dsc|whatsapp image|image)\b.*$/i, "").trim();
            setDrafts((prev) => [...prev, { key, preview, name: base.length > 2 ? base : "", price: "", description: "", category: "New Arrivals", uploading: true }]);
            const form = new FormData();
            form.append("file", file);
            form.append("tenantId", selectedTenantId);
            form.append("folder", "products");
            try {
                const res = await fetch("/api/upload", { method: "POST", body: form });
                const data = await res.json();
                if (!res.ok || !data.url) throw new Error(data.error || "Upload failed");
                update(key, { imageUrls: [data.url], uploading: false });
            } catch (e: any) {
                showToast("error", e.message || "Upload failed");
                setDrafts((prev) => prev.filter((d) => d.key !== key));
            }
        }
    }

    async function runImport() {
        if (!selectedTenantId || drafts.length === 0) return;
        if (drafts.some((d) => d.uploading)) return showToast("error", "Photos are still uploading");
        if (drafts.some((d) => !d.name.trim())) return showToast("error", "Give every product a name");
        setImporting(true);
        let imported = 0;
        let draftCount = 0;
        try {
            for (let i = 0; i < drafts.length; i += 6) {
                const batch = drafts.slice(i, i + 6);
                const res = await fetch("/api/instagram/import", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        tenantId: selectedTenantId,
                        items: batch.map((d) => ({ mediaId: d.mediaId, imageUrls: d.imageUrls, name: d.name, price: d.price, description: d.description, category: d.category })),
                    }),
                });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || "Import failed");
                imported += data.imported || 0;
                draftCount += data.drafts || 0;
                if (data.failed) showToast("error", `${data.failed} item(s) could not be imported`);
            }
            setDone({ imported, drafts: draftCount });
            setDrafts([]);
            await load();
        } catch (e: any) {
            showToast("error", e.message || "Import failed");
        } finally {
            setImporting(false);
        }
    }

    async function disconnect() {
        await fetch("/api/instagram/connect", { method: "DELETE" });
        setConnected(false);
        setPosts([]);
        setDrafts((prev) => prev.filter((d) => !d.mediaId));
    }

    return (
        <div className="max-w-6xl mx-auto pb-32">
            {/* Header */}
            <div className="relative overflow-hidden rounded-3xl bg-[#14110F] text-white px-6 py-8 sm:px-10 sm:py-10 mb-8">
                <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] opacity-30 blur-3xl" />
                <div className="relative flex flex-col sm:flex-row sm:items-center gap-6">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F58529] via-[#DD2A7B] to-[#8134AF] flex items-center justify-center shadow-lg">
                        <Instagram className="w-7 h-7" />
                    </div>
                    <div className="flex-1">
                        <p className="text-[11px] tracking-[0.25em] uppercase text-white/50 mb-2">Instagram to store</p>
                        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Turn your posts into products</h1>
                        <p className="text-white/60 mt-2 text-sm max-w-xl">
                            Pick the posts you sell. We copy the photos, read the name and price from your caption, and add them to your store.
                        </p>
                    </div>
                    {connected && (
                        <div className="flex items-center gap-3">
                            <span className="px-3 py-1.5 rounded-full bg-white/10 text-sm">@{username || "connected"}</span>
                            <button onClick={disconnect} className="p-2 rounded-full hover:bg-white/10" title="Disconnect">
                                <LogOut className="w-4 h-4" />
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {done && (
                <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3">
                    <Check className="w-5 h-5 text-emerald-600" />
                    <p className="flex-1 text-sm text-emerald-900">
                        {done.imported} product{done.imported === 1 ? "" : "s"} added
                        {done.drafts > 0 ? `, ${done.drafts} saved as draft because the price was missing` : ""}.
                    </p>
                    <Link href="/admin/products" className="text-sm font-medium text-emerald-800 underline underline-offset-4">View products</Link>
                </div>
            )}

            {!loading && configured && selectedTenantId && <AutoSyncCard tenantId={selectedTenantId} connected={connected} />}

            {loading ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-1 sm:gap-2">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <div key={i} className="aspect-square rounded-md bg-slate-100 animate-pulse" />
                    ))}
                </div>
            ) : (
                <div className="grid lg:grid-cols-[1fr_360px] gap-8 items-start">
                    <section>
                        {connected ? (
                            <>
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-sm font-semibold text-slate-900">Your posts</h2>
                                    <p className="text-xs text-slate-500">Tap to select</p>
                                </div>
                                {posts.length === 0 ? (
                                    <p className="text-sm text-slate-500 py-12 text-center">No photo posts found on this account.</p>
                                ) : (
                                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-1 sm:gap-2">
                                        {posts.map((p) => {
                                            const selected = selectedIds.has(p.id);
                                            return (
                                                <button
                                                    key={p.id}
                                                    onClick={() => togglePost(p)}
                                                    disabled={p.imported}
                                                    className={`relative aspect-square overflow-hidden rounded-md sm:rounded-lg group ${selected ? "ring-2 ring-offset-2 ring-slate-900" : ""}`}
                                                >
                                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                                    <img src={p.image} alt="" className={`w-full h-full object-cover transition duration-300 ${p.imported ? "opacity-40" : "group-hover:scale-105"}`} />
                                                    {p.type === "CAROUSEL_ALBUM" && <Layers className="absolute top-1.5 right-1.5 w-4 h-4 text-white drop-shadow" />}
                                                    {p.type === "VIDEO" && <Play className="absolute top-1.5 right-1.5 w-4 h-4 text-white drop-shadow fill-white" />}
                                                    {p.imported && (
                                                        <span className="absolute inset-x-0 bottom-0 text-[10px] font-medium bg-black/60 text-white py-1">In store</span>
                                                    )}
                                                    {selected && (
                                                        <span className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                                            <span className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
                                                                <Check className="w-5 h-5 text-slate-900" />
                                                            </span>
                                                        </span>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                                {next && (
                                    <button
                                        onClick={async () => {
                                            setLoadingMore(true);
                                            await load(next);
                                            setLoadingMore(false);
                                        }}
                                        className="mt-6 w-full py-3 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
                                    >
                                        {loadingMore ? "Loading…" : "Load more posts"}
                                    </button>
                                )}
                            </>
                        ) : (
                            <div className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 text-center">
                                <div className="mx-auto w-16 h-16 rounded-full p-[3px] bg-gradient-to-tr from-[#F58529] via-[#DD2A7B] to-[#8134AF] mb-5">
                                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                                        <Instagram className="w-7 h-7 text-slate-900" />
                                    </div>
                                </div>
                                <h2 className="text-xl font-semibold text-slate-900">Connect your Instagram</h2>
                                <p className="text-sm text-slate-500 mt-2 max-w-md mx-auto">
                                    Works with Instagram Business and Creator accounts. You can switch a personal account for free in the Instagram app under Settings, Account type.
                                </p>
                                {configured ? (
                                    <a
                                        href={`/api/instagram/connect?tenantId=${selectedTenantId || ""}`}
                                        className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-full text-white font-medium bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] shadow-lg shadow-pink-500/20 hover:opacity-95"
                                    >
                                        <Instagram className="w-4 h-4" /> Connect Instagram
                                    </a>
                                ) : (
                                    <p className="mt-6 inline-block text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-full px-4 py-2">
                                        Instagram connect turns on once the site owner adds the Meta app keys. Until then, add products from photos.
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Photo fallback */}
                        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-slate-50/60 p-6 flex flex-col sm:flex-row sm:items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 flex items-center justify-center">
                                <ImagePlus className="w-5 h-5 text-slate-700" />
                            </div>
                            <div className="flex-1">
                                <p className="font-medium text-slate-900 text-sm">Add from phone photos</p>
                                <p className="text-xs text-slate-500 mt-0.5">Select up to 12 product photos at once. Add a name and price to each.</p>
                            </div>
                            <button onClick={() => fileInput.current?.click()} className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800">
                                <Upload className="w-4 h-4" /> Choose photos
                            </button>
                            <input
                                ref={fileInput}
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                onChange={(e) => {
                                    addPhotos(e.target.files);
                                    e.target.value = "";
                                }}
                            />
                        </div>
                    </section>

                    {/* Selected items */}
                    <aside className="lg:sticky lg:top-24">
                        <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden">
                            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                                <h3 className="text-sm font-semibold text-slate-900">Ready to add</h3>
                                <span className="text-xs text-slate-500">{drafts.length} selected</span>
                            </div>
                            {drafts.length === 0 ? (
                                <div className="px-5 py-10 text-center">
                                    <Sparkles className="w-5 h-5 text-slate-300 mx-auto mb-3" />
                                    <p className="text-sm text-slate-500">Select posts or photos to turn them into products.</p>
                                </div>
                            ) : (
                                <ul className="divide-y divide-slate-100 max-h-[60vh] overflow-y-auto">
                                    {drafts.map((d) => (
                                        <li key={d.key} className="p-4 flex gap-3">
                                            <div className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-slate-100">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img src={d.preview} alt="" className="w-full h-full object-cover" />
                                                {d.uploading && (
                                                    <span className="absolute inset-0 bg-white/70 flex items-center justify-center">
                                                        <Loader2 className="w-4 h-4 animate-spin text-slate-700" />
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0 space-y-2">
                                                <input
                                                    value={d.name}
                                                    onChange={(e) => update(d.key, { name: e.target.value })}
                                                    placeholder="Product name"
                                                    className="w-full text-sm font-medium text-slate-900 border-0 border-b border-slate-200 focus:border-slate-900 focus:ring-0 px-0 py-1 bg-transparent"
                                                />
                                                <div className="flex gap-2">
                                                    <div className="flex items-center flex-1 border-b border-slate-200 focus-within:border-slate-900">
                                                        <span className="text-sm text-slate-400">₹</span>
                                                        <input
                                                            value={d.price}
                                                            inputMode="decimal"
                                                            onChange={(e) => update(d.key, { price: e.target.value.replace(/[^0-9.]/g, "") })}
                                                            placeholder="Price"
                                                            className="w-full text-sm border-0 focus:ring-0 px-1 py-1 bg-transparent"
                                                        />
                                                    </div>
                                                    <input
                                                        value={d.category}
                                                        onChange={(e) => update(d.key, { category: e.target.value })}
                                                        placeholder="Category"
                                                        className="flex-1 text-sm text-slate-600 border-0 border-b border-slate-200 focus:border-slate-900 focus:ring-0 px-0 py-1 bg-transparent"
                                                    />
                                                </div>
                                                {!d.price && <p className="text-[11px] text-amber-700">No price found. It will be saved as a draft.</p>}
                                            </div>
                                            <button onClick={() => setDrafts((prev) => prev.filter((x) => x.key !== d.key))} className="self-start p-1 text-slate-400 hover:text-slate-700">
                                                <X className="w-4 h-4" />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </aside>
                </div>
            )}

            {/* Sticky action bar */}
            {drafts.length > 0 && (
                <div className="fixed bottom-0 inset-x-0 z-40 p-4 sm:p-6 pointer-events-none">
                    <div className="pointer-events-auto max-w-md mx-auto rounded-2xl bg-slate-900 text-white shadow-2xl flex items-center gap-3 pl-5 pr-2 py-2">
                        <p className="flex-1 text-sm">{drafts.length} product{drafts.length === 1 ? "" : "s"} ready</p>
                        <button
                            onClick={runImport}
                            disabled={importing}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-900 text-sm font-semibold disabled:opacity-60"
                        >
                            {importing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                            {importing ? "Adding…" : "Add to store"}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
