import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { requireTenant } from "@/lib/api-auth";
import prisma from "@/lib/prisma";
import { getMedia, IG_COOKIE, IgSession, mediaImages, openValue, slugify } from "@/lib/instagram";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const BLOB_URL = /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//i;
const MAX_ITEMS = 12;

interface ImportItem {
    /** An Instagram post id (needs a connected account) ... */
    mediaId?: string;
    /** ... or photos already uploaded to this store's storage. */
    imageUrls?: string[];
    name?: string;
    price?: number | string | null;
    description?: string;
    category?: string;
}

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

// POST: turn Instagram posts (or uploaded photos) into products.
export async function POST(request: NextRequest) {
    const body = await request.json().catch(() => null);
    const auth = await requireTenant(body?.tenantId);
    if ("error" in auth) return auth.error;
    const { tenantId } = auth.ctx;

    const items: ImportItem[] = Array.isArray(body?.items) ? body.items.slice(0, MAX_ITEMS) : [];
    if (items.length === 0) return NextResponse.json({ error: "Nothing to import" }, { status: 400 });

    const needsInstagram = items.some((i) => i.mediaId);
    const session = openValue<IgSession>(request.cookies.get(IG_COOKIE)?.value);
    if (needsInstagram && (!session || session.tenantId !== tenantId || session.expiresAt < Date.now())) {
        return NextResponse.json({ error: "Please connect Instagram again" }, { status: 401 });
    }

    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId }, select: { slug: true } });
    if (!tenant) return NextResponse.json({ error: "Store not found" }, { status: 404 });

    const categoryCache = new Map<string, string>();
    async function categoryId(name: string): Promise<string> {
        const clean = (name || "New Arrivals").trim().slice(0, 40) || "New Arrivals";
        if (categoryCache.has(clean)) return categoryCache.get(clean)!;
        const found = await prisma.category.findFirst({
            where: { tenantId, name: { equals: clean, mode: "insensitive" } },
            select: { id: true },
        });
        let id = found?.id;
        if (!id) {
            let slug = slugify(clean) || "new-arrivals";
            if (await prisma.category.findFirst({ where: { tenantId, slug }, select: { id: true } })) slug = `${slug}-${Date.now().toString(36)}`;
            id = (await prisma.category.create({ data: { tenantId, name: clean, slug, isActive: true } as any, select: { id: true } })).id;
        }
        categoryCache.set(clean, id);
        return id;
    }

    async function uniqueSlug(base: string): Promise<string> {
        const root = slugify(base) || "product";
        let slug = root;
        for (let n = 2; await prisma.product.findFirst({ where: { tenantId, slug }, select: { id: true } }); n++) slug = `${root}-${n}`;
        return slug;
    }

    const results: { ok: boolean; name?: string; id?: string; draft?: boolean; error?: string; skipped?: boolean }[] = [];

    for (const item of items) {
        try {
            let sku: string | null = null;
            let images: string[] = [];

            if (item.mediaId) {
                sku = `ig-${item.mediaId}`;
                const existing = await prisma.product.findFirst({ where: { tenantId, sku }, select: { id: true, name: true } });
                if (existing) {
                    results.push({ ok: true, skipped: true, id: existing.id, name: existing.name });
                    continue;
                }
                const media = await getMedia(session!.token, String(item.mediaId));
                const sources = mediaImages(media);
                for (const [i, src] of sources.entries()) {
                    images.push(await copyToStorage(src, `tenants/${tenant.slug}/products/ig-${media.id}-${i + 1}.jpg`));
                }
            } else {
                images = (item.imageUrls || []).filter((u) => typeof u === "string" && BLOB_URL.test(u)).slice(0, 8);
            }
            if (images.length === 0) throw new Error("No photo found");

            const name = (item.name || "").toString().trim().slice(0, 120) || "New product";
            const priceNum = Number(String(item.price ?? "").replace(/[^0-9.]/g, ""));
            const hasPrice = Number.isFinite(priceNum) && priceNum > 0;
            const description = (item.description || "").toString().slice(0, 2000);

            const product = await prisma.product.create({
                data: {
                    tenantId,
                    categoryId: await categoryId(item.category || "New Arrivals"),
                    name,
                    slug: await uniqueSlug(name),
                    description: description || null,
                    shortDesc: description ? description.split("\n")[0].slice(0, 200) : null,
                    price: hasPrice ? priceNum : 0,
                    sku,
                    // Without a price the product waits as a draft until the seller adds one.
                    status: hasPrice ? "published" : "draft",
                    isActive: true,
                    isFeatured: true,
                    trackInventory: false,
                    images: {
                        create: images.map((url, position) => ({ url, alt: name, position, isPrimary: position === 0 })),
                    },
                },
                select: { id: true, name: true, status: true },
            });
            results.push({ ok: true, id: product.id, name: product.name, draft: product.status !== "published" });
        } catch (error: any) {
            results.push({ ok: false, name: item.name, error: error?.message || "Import failed" });
        }
    }

    return NextResponse.json({
        success: results.some((r) => r.ok),
        imported: results.filter((r) => r.ok && !r.skipped).length,
        drafts: results.filter((r) => r.draft).length,
        skipped: results.filter((r) => r.skipped).length,
        failed: results.filter((r) => !r.ok).length,
        results,
    });
}
