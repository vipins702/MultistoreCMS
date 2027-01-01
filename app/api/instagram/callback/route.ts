import { NextRequest, NextResponse } from "next/server";
import { requireTenant } from "@/lib/api-auth";
import prisma from "@/lib/prisma";
import { getSyncConfig, saveSyncConfig } from "@/lib/instagram-sync";
import { exchangeCode, getProfile, IG_COOKIE, IG_STATE_COOKIE, IgSession, openValue, sealValue } from "@/lib/instagram";

export const dynamic = "force-dynamic";

// Instagram sends the seller back here after they approve (or cancel).
export async function GET(request: NextRequest) {
    const origin = request.nextUrl.origin;
    const back = (query: string) => {
        const res = NextResponse.redirect(`${origin}/admin/instagram?${query}`);
        res.cookies.set(IG_STATE_COOKIE, "", { path: "/", maxAge: 0 });
        return res;
    };

    const params = request.nextUrl.searchParams;
    if (params.get("error")) return back("error=cancelled");

    const code = params.get("code");
    const stateParam = params.get("state");
    const state = openValue<{ nonce: string; tenantId: string; userId: string; at: number }>(
        request.cookies.get(IG_STATE_COOKIE)?.value
    );
    if (!code || !state || state.nonce !== stateParam || Date.now() - state.at > 10 * 60 * 1000) {
        return back("error=expired");
    }

    const auth = await requireTenant(state.tenantId);
    if ("error" in auth || auth.ctx.userId !== state.userId) return back("error=session");

    try {
        // Instagram sometimes appends "#_" to the code.
        const { token, userId, expiresIn } = await exchangeCode(code.replace(/#_$/, ""), origin);
        const profile = await getProfile(token).catch(() => ({} as { username?: string }));
        const session: IgSession = {
            token,
            tenantId: auth.ctx.tenantId,
            userId,
            username: profile.username,
            expiresAt: Date.now() + expiresIn * 1000,
        };
        // Show the store's Instagram on the storefront if the seller hasn't set a website yet.
        if (profile.username && /^[a-zA-Z0-9._]{1,30}$/.test(profile.username)) {
            await prisma.tenant
                .updateMany({ where: { id: auth.ctx.tenantId, OR: [{ website: null }, { website: "" }] }, data: { website: `https://instagram.com/${profile.username}` } })
                .catch(() => undefined);
        }
        // If auto sync is on, give it the new token too.
        const sync = await getSyncConfig(auth.ctx.tenantId).catch(() => null);
        if (sync) {
            await saveSyncConfig({ ...sync, token, tokenRefreshedAt: Date.now(), expiresAt: session.expiresAt, username: profile.username || sync.username, lastError: null }).catch(() => undefined);
        }
        const res = back("connected=1");
        res.cookies.set(IG_COOKIE, sealValue(session), {
            httpOnly: true,
            secure: true,
            sameSite: "lax",
            path: "/",
            maxAge: Math.max(60, Math.min(expiresIn, 60 * 24 * 3600)),
        });
        return res;
    } catch (error: any) {
        console.error("Instagram connect failed:", error?.message);
        return back("error=exchange");
    }
}
