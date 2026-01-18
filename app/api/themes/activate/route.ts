import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { recordLog } from "@/lib/logger";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { tenantId, themeId } = body;

        if (!tenantId || !themeId) {
            return NextResponse.json(
                { error: "Tenant ID and Theme ID are required" },
                { status: 400 }
            );
        }

        // 1. Ensure the theme exists and is active
        const theme = await prisma.theme.findUnique({
            where: { id: themeId }
        });

        if (!theme || !theme.isActive) {
            return NextResponse.json(
                { error: "Theme not found or inactive" },
                { status: 404 }
            );
        }

        // 2. Update the tenant's activeThemeId
        await prisma.tenant.update({
            where: { id: tenantId },
            data: { activeThemeId: themeId }
        });

        // 3. Upsert TenantTheme entry to track activation and custom config
        await prisma.tenantTheme.upsert({
            where: {
                tenantId_themeId: {
                    tenantId,
                    themeId,
                }
            },
            update: { isActive: true },
            create: {
                tenantId,
                themeId,
                isActive: true,
                customConfig: theme.configJson // Initialize with theme defaults
            }
        });

        // 4. Deactivate other themes for this tenant (optional, since activeThemeId is the single source of truth)
        await prisma.tenantTheme.updateMany({
            where: {
                tenantId,
                themeId: { not: themeId }
            },
            data: { isActive: false }
        });

        const session = await getServerSession(authOptions);

        // 4. Log the action
        await recordLog({
            tenantId,
            userId: session?.user?.id,
            action: "ACTIVATE_THEME",
            entityType: "Theme",
            entityId: themeId,
            content: `Activated theme: ${theme.name}`,
            metadata: { themeSlug: theme.slug }
        });

        return NextResponse.json({
            success: true,
            message: `Theme '${theme.name}' activated successfully`
        });
    } catch (error: any) {
        console.error("Error activating theme:", error);
        return NextResponse.json(
            { error: error.message || "Failed to activate theme" },
            { status: 500 }
        );
    }
}
