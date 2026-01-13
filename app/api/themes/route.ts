import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const tenantId = searchParams.get("tenantId");

        if (!tenantId) {
            return NextResponse.json(
                { error: "Tenant ID is required" },
                { status: 400 }
            );
        }

        // Fetch all available themes
        const allThemes = await prisma.theme.findMany({
            where: { isActive: true },
            orderBy: { name: "asc" },
        });

        // Get the active theme for this tenant
        const tenant = await prisma.tenant.findUnique({
            where: { id: tenantId },
            select: { activeThemeId: true }
        });

        const themesWithActiveStatus = allThemes.map(theme => ({
            ...theme,
            isActive: theme.id === tenant?.activeThemeId
        }));

        return NextResponse.json({
            success: true,
            themes: themesWithActiveStatus,
        });
    } catch (error: any) {
        console.error("Error fetching themes:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch themes" },
            { status: 500 }
        );
    }
}
