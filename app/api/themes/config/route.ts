import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { recordLog } from "@/lib/logger";

export async function PATCH(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { tenantId, config } = body;

        if (!tenantId || !config) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Find the active TenantTheme for this tenant
        const tenantTheme = await prisma.tenantTheme.findFirst({
            where: {
                tenantId,
                isActive: true
            }
        });

        if (!tenantTheme) {
            // If no active theme specifically, find the one linked to tenant.activeThemeId
            const tenant = await prisma.tenant.findUnique({
                where: { id: tenantId },
                select: { activeThemeId: true }
            });

            if (!tenant || !tenant.activeThemeId) {
                return NextResponse.json({ error: "No active theme found for this tenant" }, { status: 404 });
            }

            // Create a TenantTheme entry if it doesn't exist
            await prisma.tenantTheme.upsert({
                where: {
                    tenantId_themeId: {
                        tenantId,
                        themeId: tenant.activeThemeId
                    }
                },
                update: {
                    customConfig: JSON.stringify(config),
                    isActive: true
                },
                create: {
                    tenantId,
                    themeId: tenant.activeThemeId,
                    customConfig: JSON.stringify(config),
                    isActive: true
                }
            });
        } else {
            // Update existing active TenantTheme
            await prisma.tenantTheme.update({
                where: { id: tenantTheme.id },
                data: {
                    customConfig: JSON.stringify(config)
                }
            });
        }

        // Record in audit log
        await recordLog({
            tenantId,
            userId: session.user?.id,
            action: "UPDATE",
            entityType: "ThemeConfig",
            entityId: tenantId,
            content: "Updated Visual Store Builder configuration",
            metadata: {
                updateType: "VISUAL_BUILDER_SAVE"
            }
        });

        return NextResponse.json({
            success: true,
            message: "Store configuration deployed successfully"
        });

    } catch (error: any) {
        console.error("Builder Update Error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const tenantId = searchParams.get("tenantId");

        if (!tenantId) {
            return NextResponse.json({ error: "Tenant ID required" }, { status: 400 });
        }

        const tenantTheme = await prisma.tenantTheme.findFirst({
            where: { tenantId, isActive: true },
            select: { customConfig: true }
        });

        if (!tenantTheme || !tenantTheme.customConfig) {
            return NextResponse.json({ config: null });
        }

        return NextResponse.json({
            success: true,
            config: JSON.parse(tenantTheme.customConfig)
        });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
