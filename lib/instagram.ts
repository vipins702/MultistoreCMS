import crypto from "crypto";

/**
 * Instagram import, using Meta's "Instagram API with Instagram Login".
 *
 * Works for Instagram Business and Creator accounts. The platform owner
 * creates one Meta app and sets these env vars in Vercel:
 *   INSTAGRAM_APP_ID       - the Instagram app ID from the Meta app dashboard
 *   INSTAGRAM_APP_SECRET   - the Instagram app secret
 *   INSTAGRAM_REDIRECT_URI - optional; defaults to <site>/api/instagram/callback
 *
 * After a seller connects, their long-lived token is kept encrypted in an
 * httpOnly cookie on their browser. It is stored (encrypted) on the server only
 * if they turn on auto sync; see lib/instagram-sync.ts.
 */

const GRAPH = "https://graph.instagram.com";
const GRAPH_VERSION = "v21.0";
export const IG_COOKIE = "sf_ig";
export const IG_STATE_COOKIE = "sf_ig_state";

export function isInstagramConfigured(): boolean {
    return Boolean(process.env.INSTAGRAM_APP_ID && process.env.INSTAGRAM_APP_SECRET);
}

export function redirectUri(origin: string): string {
    return process.env.INSTAGRAM_REDIRECT_URI || `${origin}/api/instagram/callback`;
}

export function authorizeUrl(origin: string, state: string): string {
    const params = new URLSearchParams({
        client_id: process.env.INSTAGRAM_APP_ID || "",
        redirect_uri: redirectUri(origin),
        response_type: "code",
        scope: "instagram_business_basic",
        state,
    });
    return `https://www.instagram.com/oauth/authorize?${params.toString()}`;
}

// ---------- small crypto helpers (keyed from NEXTAUTH_SECRET) ----------

function secretKey(): Buffer {
    const raw = process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET;
    if (!raw) throw new Error("NEXTAUTH_SECRET is not set");
    return crypto.createHash("sha256").update(`instagram:${raw}`).digest();
}

export function sealValue(value: unknown): string {
    const iv = crypto.randomBytes(12);
    const cipher = crypto.createCipheriv("aes-256-gcm", secretKey(), iv);
    const enc = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
    return Buffer.concat([iv, cipher.getAuthTag(), enc]).toString("base64url");
}

export function openValue<T>(sealed: string | undefined | null): T | null {
    if (!sealed) return null;
    try {
        const data = Buffer.from(sealed, "base64url");
        const decipher = crypto.createDecipheriv("aes-256-gcm", secretKey(), data.subarray(0, 12));
        decipher.setAuthTag(data.subarray(12, 28));
        const plain = Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString("utf8");
        return JSON.parse(plain) as T;
    } catch {
        return null;
    }
}

export interface IgSession {
    token: string;
    tenantId: string;
    userId: string;
    username?: string;
    expiresAt: number;
}

// ---------- Graph API ----------

async function igFetch<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, { ...init, cache: "no-store" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || (data as any)?.error) {
        const message = (data as any)?.error?.message || (data as any)?.error_message || `Instagram request failed (${res.status})`;
        throw new Error(message);
    }
    return data as T;
}

export async function exchangeCode(code: string, origin: string): Promise<{ token: string; userId: string; expiresIn: number }> {
    const body = new URLSearchParams({
        client_id: process.env.INSTAGRAM_APP_ID || "",
        client_secret: process.env.INSTAGRAM_APP_SECRET || "",
        grant_type: "authorization_code",
        redirect_uri: redirectUri(origin),
        code,
    });
    const short = await igFetch<{ access_token: string; user_id: string | number }>(
        "https://api.instagram.com/oauth/access_token",
        { method: "POST", body, headers: { "Content-Type": "application/x-www-form-urlencoded" } }
    );
    // Swap the 1-hour token for a 60-day one.
    const long = await igFetch<{ access_token: string; expires_in: number }>(
        `${GRAPH}/access_token?${new URLSearchParams({
            grant_type: "ig_exchange_token",
            client_secret: process.env.INSTAGRAM_APP_SECRET || "",
            access_token: short.access_token,
        })}`
    );
    return { token: long.access_token, userId: String(short.user_id), expiresIn: long.expires_in || 3600 };
}

export async function getProfile(token: string): Promise<{ username?: string; name?: string; profilePicture?: string }> {
    const data = await igFetch<any>(
        `${GRAPH}/${GRAPH_VERSION}/me?fields=user_id,username,name,profile_picture_url&access_token=${encodeURIComponent(token)}`
    );
    return { username: data.username, name: data.name, profilePicture: data.profile_picture_url };
}

const MEDIA_FIELDS = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,children{id,media_type,media_url,thumbnail_url}";

export interface IgMedia {
    id: string;
    caption?: string;
    media_type: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
    media_url?: string;
    thumbnail_url?: string;
    permalink?: string;
    timestamp?: string;
    children?: { data: { id: string; media_type: string; media_url?: string; thumbnail_url?: string }[] };
}

export async function listMedia(token: string, after?: string | null): Promise<{ items: IgMedia[]; next: string | null }> {
    const params = new URLSearchParams({ fields: MEDIA_FIELDS, limit: "24", access_token: token });
    if (after) params.set("after", after);
    const data = await igFetch<any>(`${GRAPH}/${GRAPH_VERSION}/me/media?${params}`);
    return { items: data.data || [], next: data.paging?.next ? data.paging?.cursors?.after || null : null };
}

export async function getMedia(token: string, id: string): Promise<IgMedia> {
    if (!/^\d+$/.test(id)) throw new Error("Invalid media id");
    return igFetch<IgMedia>(`${GRAPH}/${GRAPH_VERSION}/${id}?fields=${encodeURIComponent(MEDIA_FIELDS)}&access_token=${encodeURIComponent(token)}`);
}

/** Picture URLs for a post: every photo of a carousel, or a video's cover. */
export function mediaImages(m: IgMedia): string[] {
    if (m.media_type === "CAROUSEL_ALBUM" && m.children?.data?.length) {
        return m.children.data
            .map((c) => (c.media_type === "VIDEO" ? c.thumbnail_url : c.media_url))
            .filter((u): u is string => Boolean(u))
            .slice(0, 8);
    }
    const one = m.media_type === "VIDEO" ? m.thumbnail_url : m.media_url;
    return one ? [one] : [];
}

// ---------- caption -> product ----------

const PRICE_RE = /(?:₹|rs\.?|inr|price[:\s]*)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)\s*(?:\/-)?/i;
const TRAILING_PRICE_RE = /([0-9][0-9,]{1,})\s*(?:\/-|rs\b|rupees|inr)/i;

export function parseCaption(caption?: string | null): { name: string; price: number | null; description: string; tags: string[] } {
    const text = (caption || "").replace(/\r/g, "");
    const tags = Array.from(new Set((text.match(/#[\p{L}\p{N}_]+/gu) || []).map((t) => t.slice(1).toLowerCase()))).slice(0, 10);
    const withoutTags = text.replace(/#[\p{L}\p{N}_]+/gu, "").replace(/@[\w.]+/g, "");

    const priceMatch = withoutTags.match(PRICE_RE) || withoutTags.match(TRAILING_PRICE_RE);
    const price = priceMatch ? Number(priceMatch[1].replace(/,/g, "")) : null;

    const lines = withoutTags
        .split("\n")
        .map((l) => l.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "").replace(/\s+/g, " ").trim())
        .filter(Boolean);
    const GENERIC = /^(new( drop| arrivals?| launch| collection)?|just in|restocked|back in stock|available( now)?|sale|hurry|limited stock|dm (to|for) order|order now|shop now)$/i;
    const sentences = lines
        .flatMap((l) => l.replace(PRICE_RE, " ").replace(TRAILING_PRICE_RE, " ").split(/[.!?|•]+/))
        .map((x) => x.replace(/\b(only|for|at)\s*$/i, "").replace(/[-–—:,]+\s*$/, "").replace(/\s+/g, " ").trim())
        .filter((x) => x.length > 2 && !/^(price|rs|inr)\b/i.test(x));
    let name = sentences.find((x) => !GENERIC.test(x)) || "";
    if (name.length > 60) name = name.slice(0, 57).trimEnd() + "…";

    const description = lines.join("\n").slice(0, 1000);
    return { name, price: price && Number.isFinite(price) && price > 0 ? price : null, description, tags };
}

export const slugify = (value: string) =>
    value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "").slice(0, 60);
