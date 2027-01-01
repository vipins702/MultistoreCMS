import { NextRequest, NextResponse } from "next/server";
import { requireTenant } from "@/lib/api-auth";
import { IG_COOKIE, IgSession, isInstagramConfigured, openValue } from "@/lib/instagram";
import { deleteSyncConfig, getSyncConfig, saveSyncConfig, SyncMode, syncTenant, toStatus } from "@/lib/instagram-sync";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// GET: auto sync status for the seller's store.
export async function GET(request: NextRequest) {
    const auth = await requireTenant(request.nextUrl.searchParams.get("tenantId"));
    if ("error" in auth) return auth.error;
    const cfg = await getSyncConfig(auth.ctx.tenantId);
    return NextResponse.json({ configured: isInstagramConfigured(), ...toStatus(cfg) });
}

// POST { action: "enable" | "disable" | "mode" | "run", mode?: "live" | "draft" }
export async function POST(request: NextRequest) {
    const body = await request.json().catch(() => ({}));
    const auth = await requireTenant(body?.tenantId);
    if ("error" in auth) return auth.error;
    const { tenantId } = auth.ctx;
    const mode: SyncMode = body?.mode === "draft" ? "draft" : "live";
    const current = await getSyncConfig(tenantId);

    switch (body?.action) {
        case "enable": {
            // The token comes from the seller's own connected session on this browser.
            const session = openValue<IgSession>(request.cookies.get(IG_COOKIE)?.value);
            const usable = session && session.tenantId === tenantId && session.expiresAt > Date.now();
            if (!usable && !current) {
                return NextResponse.json({ error: "Connect Instagram first" }, { status: 401 });
            }
            await saveSyncConfig({
                ...(current || {}),
                tenantId,
                token: usable ? session!.token : current!.token,
                tokenRefreshedAt: usable ? Date.now() : current!.tokenRefreshedAt,
                expiresAt: usable ? session!.expiresAt : current!.expiresAt,
                username: (usable ? session!.username : undefined) || current?.username,
                enabled: true,
                mode: body?.mode ? mode : current?.mode || "live",
                // Start from now; older posts stay on the import page.
                since: current?.enabled ? current.since : Date.now(),
                lastError: null,
            });
            break;
        }
        case "disable":
            // Turning sync off forgets the stored token.
            await deleteSyncConfig(tenantId);
            break;
        case "mode":
            if (!current) return NextResponse.json({ error: "Auto sync is off" }, { status: 400 });
            await saveSyncConfig({ ...current, mode });
            break;
        case "run": {
            const result = await syncTenant(tenantId, { force: body?.force === true });
            const cfg = await getSyncConfig(tenantId);
            return NextResponse.json({ ...toStatus(cfg), result });
        }
        default:
            return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    return NextResponse.json(toStatus(await getSyncConfig(tenantId)));
}
