import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireTenant } from "@/lib/api-auth";
import { BUILTIN_THEMES, ensureBuiltinTheme } from "@/lib/builtin-themes";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const auth = await requireTenant(searchParams.get("tenantId"));
        if ("error" in auth) return auth.error;
        const { tenantId } = auth.ctx;

        // Make sure the themes that ship with the code (Starter, Bakery,
        // Jewellery) are in the library so existing stores can switch to them.
        await Promise.all(BUILTIN_THEMES.map((t) => ensureBuiltinTheme(t.slug).catch(() => null)));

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

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, slug, description, configJson, category, thumbnail, isPremium } = body;

        if (!name || !slug || !configJson) {
            return NextResponse.json({ error: "Name, slug and configJson are required" }, { status: 400 });
        }

        const newTheme = await prisma.theme.create({
            data: {
                name,
                slug,
                description,
                configJson,
                category,
                thumbnail,
                isPremium: !!isPremium,
                version: "1.0.0",
                isActive: true
            }
        });

        return NextResponse.json({
            success: true,
            theme: newTheme
        });

    } catch (error: any) {
        console.error("Error creating theme:", error);
        return NextResponse.json(
            { error: error.message || "Failed to create theme" },
            { status: 500 }
        );
    }
}
