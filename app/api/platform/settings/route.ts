import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

// Helper to mask sensitive keys: "sk-abcdef..." -> "sk-ab********"
function maskSecret(val: string) {
    if (!val || val.length < 8) return val;
    return val.substring(0, 4) + "*".repeat(val.length - 4);
}

async function authorizeSuperAdmin() {
    const session = await getServerSession(authOptions);
    if (!session || session.user?.role !== "SUPER_ADMIN") {
        return false;
    }
    return true;
}

export async function GET(request: NextRequest) {
    try {
        if (!(await authorizeSuperAdmin())) {
            return NextResponse.json({ error: "Unauthorized. Super Admin access required." }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const group = searchParams.get("group") || "ai";

        const settings = await prisma.systemSetting.findMany({
            where: { group }
        });

        // Mask sensitive keys before sending to client
        const safeSettings = settings.map((s: any) => ({
            ...s,
            value: s.key.toLowerCase().includes('key') || s.key.toLowerCase().includes('secret')
                ? maskSecret(s.value)
                : s.value
        }));

        return NextResponse.json({ success: true, settings: safeSettings });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        if (!(await authorizeSuperAdmin())) {
            return NextResponse.json({ error: "Unauthorized. Super Admin access required." }, { status: 403 });
        }

        const body = await request.json();
        const { settings, group } = body;

        for (const item of settings) {
            // Only update if it's not a masked placeholder (handled in UI usually, but good to be safe)
            if (item.value.includes('****')) continue;

            await prisma.systemSetting.upsert({
                where: { key: item.key },
                update: {
                    value: item.value,
                    label: item.label,
                    group: group || 'ai'
                },
                create: {
                    key: item.key,
                    value: item.value,
                    label: item.label,
                    group: group || 'ai'
                }
            });
        }

        return NextResponse.json({ success: true, message: "Global settings updated successfully" });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
