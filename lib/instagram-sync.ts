import { put } from "@vercel/blob";
import prisma from "@/lib/prisma";
import { IgMedia, listMedia, mediaImages, openValue, parseCaption, sealValue, slugify } from "@/lib/instagram";

/**
 * Instagram auto sync: new posts a seller publishes become products by themselves.
 *
 * Meta sends no webhook when an account publishes a post, so sync polls:
 *  - a daily Vercel cron (/api/cron/instagram-sync) covers every store,
 *  - each storefront visit and each visit to the seller's Instagram page
 *    asks for a sync, at most once every SYNC_INTERVAL per store,
 *  - the seller can press "Sync now".
 *
 * Only posts published after the seller turned sync on are added, so turning
 * it on never floods the store with old posts (the import page is for those).
 *
 * The seller's long-lived token is kept encrypted (AES-GCM, keyed from
 * NEXTAUTH_SECRET) in the system_settings table, one row per store, and is
 * stored only once the seller turns sync on. Turning sync off deletes it.
 * No schema change is needed.
 */

const GROUP = "instagram_sync";
const keyFor = (tenantId: string) => `ig_sync:${tenantId}`;
export const SYNC_INTERVAL_MS = 10 * 60 * 1000;
const MAX_PER_RUN = 6;

export type SyncMode = "live" | "draft";

export interface SyncConfig {
    tenantId: string;
    token: string;
    tokenRefreshedAt: number;
    expiresAt: number;
    username?: string;
    enabled: boolean;
    mode: SyncMode;
    /** Posts older than this are never auto-added. */
    since: number;
    lastRunAt?: number;
    lastSyncedAt?: number;
    lastError?: string | null;
    addedTotal?: number;
    lastAdded?: { name: string; draft: boolean; at: number }[];
}

export interface SyncStatus {
    enabled: boolean;
    mode: SyncMode;
    username?: string;
    lastSyncedAt?: number;
    lastError?: string | null;
    addedTotal: number;
    lastAdded: { name: string; draft: boolean; at: number }[];
    tokenExpiresAt?: number;
}

export function toStatus(cfg: SyncConfig | null): SyncStatus {
    return {
        enabled: Boolean(cfg?.enabled),
        mode: cfg?.mode || "live",
        username: cfg?.username,
        lastSyncedAt: cfg?.lastSyncedAt,
        lastError: cfg?.lastError || null,
        addedTotal: cfg?.addedTotal || 0,
        lastAdded: cfg?.lastAdded || [],
        tokenExpiresAt: cfg?.expiresAt,
    };
}

export async function getSyncConfig(tenantId: string): Promise<SyncConfig | null> {
    const row = await prisma.systemSetting.findUnique({ where: { key: keyFor(tenantId) } }).catch(() => null);
    const cfg = openValue<SyncConfig>(row?.value);
    return cfg && cfg.tenantId === tenantId ? cfg : null;
}

export async function saveSyncConfig(cfg: SyncConfig): Promise<void> {
    const value = sealValue(cfg);
    await prisma.systemSetting.upsert({
        where: { key: keyFor(cfg.tenantId) },
        update: { value, group: GROUP },
        create: { key: keyFor(cfg.tenantId), value, group: GROUP, label: "Instagram auto sync" },
    });
}

export async function deleteSyncConfig(tenantId: string): Promise<void> {
    await prisma.systemSetting.deleteMany({ where: { key: keyFor(tenantId) } });
}

// ---------- token upkeep ----------

const DAY = 24 * 3600 * 1000;

/** Long-lived tokens last 60 days; refreshing one that is at least a day old extends it. */
async function freshToken(cfg: SyncConfig): Promise<SyncConfig> {
    if (cfg.expiresAt < Date.now()) throw new Error("Instagram connection expired. Connect Instagram again.");
    const old = Date.now() - (cfg.tokenRefreshedAt || 0) > DAY;
    const soon = cfg.expiresAt - Date.now() < 30 * DAY;
    if (!old || !soon) return cfg;
    const res = await fetch(
        `https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(cfg.token)}`,
        { cache: "no-store" }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data?.access_token) return cfg; // keep the old one; it still works until it expires
    return { ...cfg, token: data.access_token, tokenRefreshedAt: Date.now(), expiresAt: Date.now() + (data.expires_in || 60 * 24 * 3600) * 1000 };
}

// ---------- product creation ----------

async function copyToStorage(url: string, path: string): Promise<string> {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`Could not download a photo (${res.status})`);
    const type = res.headers.get("content-type") || "image/jpeg";
    if (!type.startsWith("image/")) throw new Error("Not an image");
    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.byteLength > 12 * 1024 * 1024) throw new Error("Photo is too large");
    const blob = await put(path, buffer, { access: "public", contentType: type, addRandomSuffix: true });
    return blob.url;
}

async function categoryId(tenantId: string, name = "New Arrivals"): Promise<string> {
    const found = await prisma.category.findFirst({
        where: { tenantId, name: { equals: name, mode: "insensitive" } },
        select: { id: true },
    });
    if (found) return found.id;
    let slug = slugify(name) || "new-arrivals";
    if (await prisma.category.findFirst({ where: { tenantId, slug }, select: { id: true } })) slug = `${slug}-${Date.now().toString(36)}`;
    return (await prisma.category.create({ data: { tenantId, name, slug, isActive: true } as any, select: { id: true } })).id;
}

async function uniqueSlug(tenantId: string, base: string): Promise<string> {
    const root = slugify(base) || "product";
    let slug = root;
    for (let n = 2; await prisma.product.findFirst({ where: { tenantId, slug }, select: { id: true } }); n++) slug = `${root}-${n}`;
    return slug;
}

async function createFromPost(tenantId: string, tenantSlug: string, media: IgMedia, mode: SyncMode) {
    const sources = mediaImages(media);
    if (sources.length === 0) return null;
    const images: string[] = [];
    for (const [i, src] of sources.entries()) {
        images.push(await copyToStorage(src, `tenants/${tenantSlug}/products/ig-${media.id}-${i + 1}.jpg`));
    }
    const parsed = parseCaption(media.caption);
    const name = parsed.name || "New product";
    // Live only when the caption gave a price and the seller chose live; otherwise a draft to check.
    const live = mode === "live" && parsed.price !== null;
    return prisma.product.create({
        data: {
            tenantId,
            categoryId: await categoryId(tenantId),
            name,
            slug: await uniqueSlug(tenantId, name),
            description: parsed.description || null,
            shortDesc: parsed.description ? parsed.description.split("\n")[0].slice(0, 200) : null,
            price: parsed.price ?? 0,
            sku: `ig-${media.id}`,
            status: live ? "published" : "draft",
            isActive: true,
            isFeatured: true,
            trackInventory: false,
            images: { create: images.map((url, position) => ({ url, alt: name, position, isPrimary: position === 0 })) },
        },
        select: { id: true, name: true, status: true },
    });
}

// ---------- sync ----------

export interface SyncResult {
    ran: boolean;
    added: number;
    drafts: number;
    error?: string;
}

const running = new Set<string>();

export async function syncTenant(tenantId: string, opts: { force?: boolean } = {}): Promise<SyncResult> {
    let cfg = await getSyncConfig(tenantId);
    if (!cfg || !cfg.enabled) return { ran: false, added: 0, drafts: 0 };
    if (!opts.force && cfg.lastRunAt && Date.now() - cfg.lastRunAt < SYNC_INTERVAL_MS) return { ran: false, added: 0, drafts: 0 };
    if (running.has(tenantId)) return { ran: false, added: 0, drafts: 0 };
    running.add(tenantId);

    // Claim this run first, so parallel visits don't all call Instagram.
    cfg = { ...cfg, lastRunAt: Date.now() };
    await saveSyncConfig(cfg);

    let added = 0;
    let drafts = 0;
    try {
        cfg = await freshToken(cfg);
        const tenant = await prisma.tenant.findUnique({ where: { id: tenantId }, select: { slug: true } });
        if (!tenant) throw new Error("Store not found");

        const { items } = await listMedia(cfg.token);
        const fresh = items.filter((m) => m.timestamp && Date.parse(m.timestamp) >= cfg!.since);
        const skus = fresh.map((m) => `ig-${m.id}`);
        const existing = new Set(
            (await prisma.product.findMany({ where: { tenantId, sku: { in: skus } }, select: { sku: true } })).map((p) => p.sku)
        );
        // Oldest first, so the store's order matches the Instagram feed.
        const todo = fresh.filter((m) => !existing.has(`ig-${m.id}`)).reverse().slice(0, MAX_PER_RUN);

        const lastAdded = [...(cfg.lastAdded || [])];
        for (const media of todo) {
            const product = await createFromPost(tenantId, tenant.slug, media, cfg.mode);
            if (!product) continue;
            added++;
            const draft = product.status !== "published";
            if (draft) drafts++;
            lastAdded.unshift({ name: product.name, draft, at: Date.now() });
        }
        cfg = { ...cfg, lastSyncedAt: Date.now(), lastError: null, addedTotal: (cfg.addedTotal || 0) + added, lastAdded: lastAdded.slice(0, 5) };
        return { ran: true, added, drafts };
    } catch (error: any) {
        const message = String(error?.message || "Sync failed").slice(0, 200);
        cfg = { ...cfg, lastError: message };
        return { ran: true, added, drafts, error: message };
    } finally {
        // Keep settings the seller changed while this ran (on/off, mode).
        const latest = await getSyncConfig(tenantId).catch(() => null);
        if (latest) await saveSyncConfig({ ...cfg, enabled: latest.enabled, mode: latest.mode }).catch(() => undefined);
        running.delete(tenantId);
    }
}

/** Every store with sync turned on. Used by the daily cron. */
export async function syncAll(): Promise<{ stores: number; added: number; errors: number }> {
    const rows = await prisma.systemSetting.findMany({ where: { group: GROUP }, select: { key: true } });
    let added = 0;
    let errors = 0;
    for (const row of rows) {
        const tenantId = row.key.replace(/^ig_sync:/, "");
        const result = await syncTenant(tenantId, { force: true }).catch((e) => ({ ran: true, added: 0, drafts: 0, error: String(e) }));
        added += result.added;
        if (result.error) errors++;
    }
    return { stores: rows.length, added, errors };
}
