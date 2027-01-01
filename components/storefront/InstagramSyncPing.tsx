"use client";

import { useEffect } from "react";

/**
 * When a shopper opens a store, ask the server to pick up the seller's new
 * Instagram posts. The server does nothing unless the seller turned auto sync
 * on, and runs at most once every 10 minutes per store. One ask per browser tab.
 */
export function InstagramSyncPing({ slug }: { slug: string }) {
    useEffect(() => {
        const key = `sf_ig_ping:${slug}`;
        try {
            if (sessionStorage.getItem(key)) return;
            sessionStorage.setItem(key, "1");
        } catch {
            /* private mode: still ping once */
        }
        fetch("/api/instagram/sync/ping", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ slug }),
            keepalive: true,
        }).catch(() => undefined);
    }, [slug]);
    return null;
}
