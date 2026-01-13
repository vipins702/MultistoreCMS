import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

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
