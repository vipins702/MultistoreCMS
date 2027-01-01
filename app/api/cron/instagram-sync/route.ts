import { NextRequest, NextResponse } from "next/server";
import { syncAll } from "@/lib/instagram-sync";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Daily Vercel cron (see vercel.json). If CRON_SECRET is set in Vercel,
// Vercel sends it as a Bearer token and other callers are refused.
export async function GET(request: NextRequest) {
    const secret = process.env.CRON_SECRET;
    if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const summary = await syncAll();
    return NextResponse.json({ ok: true, ...summary });
}
