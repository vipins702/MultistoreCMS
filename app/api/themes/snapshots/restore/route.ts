import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { recordLog } from "@/lib/logger";

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        const body = await request.json();
        const { snapshotId } = body;

        if (!snapshotId) {
            return NextResponse.json({ error: "Snapshot ID is required" }, { status: 400 });
        }

        // 1. Get the snapshot
        const snapshot = await prisma.themeSnapshot.findUnique({
            where: { id: snapshotId }
        });

        if (!snapshot) {
            return NextResponse.json({ error: "Snapshot not found" }, { status: 404 });
        }

        // 2. Update the TenantTheme
        await prisma.tenantTheme.update({
            where: {
                tenantId_themeId: {
                    tenantId: snapshot.tenantId,
                    themeId: snapshot.themeId
                }
            },
            data: {
                customConfig: snapshot.configJson,
                isActive: true
            }
        });

        // 3. Ensure Tenant model points to this theme
        await prisma.tenant.update({
            where: { id: snapshot.tenantId },
            data: { activeThemeId: snapshot.themeId }
        });

        // 4. Log the restore action
        await recordLog({
            tenantId: snapshot.tenantId,
            userId: session?.user?.id,
            action: "RESTORE_SNAPSHOT",
            entityType: "ThemeSnapshot",
            entityId: snapshot.id,
            content: `Restored theme design from snapshot: ${snapshot.name}`,
        });

        return NextResponse.json({
            success: true,
            message: "Theme restored successfully"
        });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
