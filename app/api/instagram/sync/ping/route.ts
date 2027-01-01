import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { syncTenant } from "@/lib/instagram-sync";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// POST { slug }: a storefront visit asks for a sync. It runs at most once
// every 10 minutes per store, and only for stores that turned sync on.
export async function POST(request: NextRequest) {
    const body = await request.json().catch(() => ({}));
    const slug = typeof body?.slug === "string" ? body.slug.slice(0, 80) : "";
    if (!slug) return NextResponse.json({ ok: false }, { status: 400 });
    const tenant = await prisma.tenant.findUnique({ where: { slug }, select: { id: true } });
    if (!tenant) return NextResponse.json({ ok: false }, { status: 404 });
    const result = await syncTenant(tenant.id).catch(() => null);
    return NextResponse.json({ ok: true, added: result?.added || 0 });
}
