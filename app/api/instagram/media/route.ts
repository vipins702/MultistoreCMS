import { NextRequest, NextResponse } from "next/server";
import { requireTenant } from "@/lib/api-auth";
import prisma from "@/lib/prisma";
import { IG_COOKIE, IgSession, isInstagramConfigured, listMedia, mediaImages, openValue, parseCaption } from "@/lib/instagram";

export const dynamic = "force-dynamic";

// GET: the connected account's recent posts, with a suggested product for each.
export async function GET(request: NextRequest) {
    const auth = await requireTenant(request.nextUrl.searchParams.get("tenantId"));
    if ("error" in auth) return auth.error;

    const configured = isInstagramConfigured();
    const session = openValue<IgSession>(request.cookies.get(IG_COOKIE)?.value);
    if (!configured || !session || session.tenantId !== auth.ctx.tenantId || session.expiresAt < Date.now()) {
        return NextResponse.json({ configured, connected: false, items: [] });
    }

    try {
        const { items, next } = await listMedia(session.token, request.nextUrl.searchParams.get("after"));
        const ids = items.map((m) => `ig-${m.id}`);
        const existing = await prisma.product.findMany({
            where: { tenantId: auth.ctx.tenantId, sku: { in: ids } },
            select: { sku: true },
        });
        const imported = new Set(existing.map((p) => p.sku));

        return NextResponse.json({
            configured,
            connected: true,
            username: session.username,
            next,
            items: items
                .map((m) => {
                    const images = mediaImages(m);
                    const parsed = parseCaption(m.caption);
                    return {
                        id: m.id,
                        type: m.media_type,
                        image: images[0] || null,
                        imageCount: images.length,
                        caption: m.caption || "",
                        permalink: m.permalink,
                        timestamp: m.timestamp,
                        imported: imported.has(`ig-${m.id}`),
                        suggestion: parsed,
                    };
                })
                .filter((m) => m.image),
        });
    } catch (error: any) {
        return NextResponse.json({ configured, connected: true, expired: true, error: error?.message || "Could not load posts", items: [] }, { status: 200 });
    }
}
