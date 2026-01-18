import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { recordLog } from "@/lib/logger";

// GET all snapshots for a tenant/theme
export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const tenantId = searchParams.get("tenantId");
        const themeId = searchParams.get("themeId");

        if (!tenantId) {
            return NextResponse.json({ error: "Tenant ID is required" }, { status: 400 });
        }

        const snapshots = await prisma.themeSnapshot.findMany({
            where: {
                tenantId,
                ...(themeId && { themeId })
            },
            orderBy: { createdAt: 'desc' },
            include: {
                createdByUser: {
                    select: { name: true, email: true }
                }
            }
        });

        return NextResponse.json({ success: true, snapshots });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// POST: Create a new manual snapshot
export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        const body = await request.json();
        const { tenantId, themeId, name, configJson } = body;

        if (!tenantId || !themeId || !configJson) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const snapshot = await prisma.themeSnapshot.create({
            data: {
                tenantId,
                themeId,
                name: name || `Snapshot ${new Date().toLocaleString()}`,
                configJson: typeof configJson === 'string' ? configJson : JSON.stringify(configJson),
                createdBy: session?.user?.id
            }
        });

        // Log the action
        await recordLog({
            tenantId,
            userId: session?.user?.id,
            action: "CREATE",
            entityType: "ThemeSnapshot",
            entityId: snapshot.id,
            content: `Created theme snapshot: ${snapshot.name}`,
        });

        return NextResponse.json({ success: true, snapshot });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
