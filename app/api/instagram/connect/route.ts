import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { requireTenant } from "@/lib/api-auth";
import { authorizeUrl, isInstagramConfigured, IG_COOKIE, IG_STATE_COOKIE, sealValue } from "@/lib/instagram";

export const dynamic = "force-dynamic";

// GET: send the seller to Instagram to approve access to their posts.
export async function GET(request: NextRequest) {
    const origin = request.nextUrl.origin;
    const auth = await requireTenant(request.nextUrl.searchParams.get("tenantId"));
    if ("error" in auth) return NextResponse.redirect(`${origin}/login?callbackUrl=/admin/instagram`);

    if (!isInstagramConfigured()) {
        return NextResponse.redirect(`${origin}/admin/instagram?error=not_configured`);
    }

    const nonce = crypto.randomBytes(16).toString("hex");
    const state = sealValue({ nonce, tenantId: auth.ctx.tenantId, userId: auth.ctx.userId, at: Date.now() });
    const res = NextResponse.redirect(authorizeUrl(origin, nonce));
    res.cookies.set(IG_STATE_COOKIE, state, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 600 });
    return res;
}

// DELETE: forget the connected Instagram account on this browser.
export async function DELETE() {
    const res = NextResponse.json({ success: true });
    res.cookies.set(IG_COOKIE, "", { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 0 });
    return res;
}
