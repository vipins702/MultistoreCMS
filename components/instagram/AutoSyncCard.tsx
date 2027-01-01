"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, RefreshCw } from "lucide-react";
import { showToast } from "@/components/ToastProvider";

interface Status {
    enabled: boolean;
    mode: "live" | "draft";
    username?: string;
    lastSyncedAt?: number;
    lastError?: string | null;
    addedTotal: number;
    lastAdded: { name: string; draft: boolean; at: number }[];
}

function ago(ts?: number): string {
    if (!ts) return "not yet";
    const m = Math.round((Date.now() - ts) / 60000);
    if (m < 1) return "just now";
    if (m < 60) return `${m} min ago`;
    const h = Math.round(m / 60);
    if (h < 24) return `${h} hr ago`;
    return `${Math.round(h / 24)} days ago`;
}

export function AutoSyncCard({ tenantId, connected }: { tenantId: string; connected: boolean }) {
    const [status, setStatus] = useState<Status | null>(null);
    const [busy, setBusy] = useState<string | null>(null);

    const call = useCallback(
        async (action: string, extra: Record<string, unknown> = {}) => {
            const res = await fetch("/api/instagram/sync", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ tenantId, action, ...extra }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error(data.error || "Something went wrong");
            setStatus(data);
            return data;
        },
        [tenantId]
    );

    useEffect(() => {
        let alive = true;
        fetch(`/api/instagram/sync?tenantId=${encodeURIComponent(tenantId)}`)
            .then((r) => r.json())
            .then((data) => {
                if (!alive) return;
                setStatus(data);
                // Opening this page checks for new posts (at most every 10 minutes).
                if (data.enabled) call("run").catch(() => undefined);
            })
            .catch(() => undefined);
        return () => {
            alive = false;
        };
    }, [tenantId, call]);

    async function act(key: string, action: string, extra: Record<string, unknown> = {}, ok?: (d: any) => string | null) {
        setBusy(key);
        try {
            const data = await call(action, extra);
            const msg = ok?.(data);
            if (msg) showToast("success", msg);
        } catch (e: any) {
            showToast("error", e.message);
        } finally {
            setBusy(null);
        }
    }

    if (!status) return null;
    if (!status.enabled && !connected) return null;

    const enabled = status.enabled;

    return (
        <div className="mb-8 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="flex items-start gap-4">
                <div className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${enabled ? (status.lastError ? "bg-amber-500" : "bg-emerald-500") : "bg-slate-300"}`} />
                <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-4">
                        <h2 className="text-base font-semibold text-slate-900">Auto sync new posts</h2>
                        <button
                            role="switch"
                            aria-checked={enabled}
                            disabled={busy !== null}
                            onClick={() =>
                                enabled
                                    ? act("toggle", "disable", {}, () => "Auto sync turned off")
                                    : act("toggle", "enable", { mode: status.mode }, () => "Auto sync is on. New posts will show up in your store.")
                            }
                            className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${enabled ? "bg-slate-900" : "bg-slate-200"} disabled:opacity-60`}
                        >
                            <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${enabled ? "left-6" : "left-1"}`} />
                        </button>
                    </div>
                    <p className="mt-1 text-sm text-slate-500">
                        {enabled
                            ? `Every new post on @${status.username || "your account"} becomes a product by itself. Older posts stay here for you to pick.`
                            : "Turn this on and every new post you publish becomes a product, without coming back to this page."}
                    </p>

                    {enabled && (
                        <>
                            <div className="mt-5 grid grid-cols-2 gap-2 rounded-2xl bg-slate-50 p-1.5 text-sm">
                                {(["live", "draft"] as const).map((m) => (
                                    <button
                                        key={m}
                                        disabled={busy !== null}
                                        onClick={() => status.mode !== m && act("mode", "mode", { mode: m })}
                                        className={`rounded-xl px-3 py-2.5 text-left transition ${status.mode === m ? "bg-white shadow-sm text-slate-900" : "text-slate-500"}`}
                                    >
                                        <span className="block font-medium">{m === "live" ? "Go live" : "Save as draft"}</span>
                                        <span className="block text-xs text-slate-500 mt-0.5">
                                            {m === "live" ? "Live when the caption has a price" : "You check each one first"}
                                        </span>
                                    </button>
                                ))}
                            </div>

                            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                                <span>Last checked {ago(status.lastSyncedAt)}</span>
                                <span>{status.addedTotal} added so far</span>
                                <button
                                    disabled={busy !== null}
                                    onClick={() =>
                                        act("run", "run", { force: true }, (d) =>
                                            d?.result?.error ? null : d?.result?.added ? `${d.result.added} new post${d.result.added === 1 ? "" : "s"} added` : "No new posts"
                                        )
                                    }
                                    className="inline-flex items-center gap-1.5 font-medium text-slate-900 disabled:opacity-60"
                                >
                                    {busy === "run" ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                                    Sync now
                                </button>
                            </div>

                            {status.lastError && (
                                <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-900">
                                    Last sync didn&apos;t work: {status.lastError}
                                </p>
                            )}

                            {status.lastAdded.length > 0 && (
                                <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100">
                                    {status.lastAdded.map((p, i) => (
                                        <li key={i} className="flex items-center justify-between py-2.5 text-sm">
                                            <span className="truncate text-slate-800">{p.name}</span>
                                            <span className={`ml-3 shrink-0 rounded-full px-2 py-0.5 text-[11px] ${p.draft ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>
                                                {p.draft ? "Draft" : "Live"}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            {status.lastAdded.some((p) => p.draft) && (
                                <Link href="/admin/products" className="mt-2 inline-block text-xs font-medium text-slate-900 underline underline-offset-4">
                                    Add prices to drafts
                                </Link>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
