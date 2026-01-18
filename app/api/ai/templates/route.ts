import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Fetch templates
export async function GET() {
    try {
        const templates = await prisma.aIPromptTemplate.findMany({
            where: { isActive: true },
            orderBy: { createdAt: 'desc' }
        });

        const styles = await prisma.aIStyleReference.findMany({
            where: { isActive: true },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json({ templates, styles });
    } catch (error) {
        console.error("Standard fetch failed, trying raw fallback:", error);

        try {
            // Fallback for Stale Client: Use Raw SQL to get basic data
            // Note: We use the default table naming convention
            const templates = await prisma.$queryRaw`SELECT * FROM AIPromptTemplate WHERE isActive = 1 ORDER BY createdAt DESC`;
            const styles = await prisma.$queryRaw`SELECT * FROM AIStyleReference WHERE isActive = 1 ORDER BY createdAt DESC`;

            return NextResponse.json({ templates, styles });
        } catch (rawError) {
            console.error("Raw fallback also failed:", rawError);
            return NextResponse.json(
                { error: "Failed to fetch templates" },
                { status: 500 }
            );
        }
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { type, name, data, category, description, coverImage, referenceImage, config, tenantId, userId } = body;

        console.log(`[AI Templates] Creating new ${type}: ${name} (Tenant: ${tenantId}, User: ${userId})`);

        if (type === 'template') {
            const configJson = config ? JSON.stringify(config) : "{}";

            if (coverImage && coverImage.length > 5 * 1024 * 1024) {
                console.warn("⚠️ [AI Templates] Cover image is very large (>5MB). DB save might fail.");
            }

            await prisma.aIPromptTemplate.create({
                data: {
                    name,
                    promptText: data || '',
                    category: category || 'custom',
                    description: description || '',
                    coverImage: coverImage || null,
                    referenceImage: referenceImage || null,
                    configJson: configJson,
                    tenantId: tenantId || null,
                    userId: userId || null
                }
            });
            console.log(`✅ [AI Templates] Template "${name}" saved successfully.`);

        } else if (type === 'style') {
            await prisma.aIStyleReference.create({
                data: {
                    name,
                    imageUrl: data,
                    category: category || 'custom',
                    tenantId: tenantId || null,
                    userId: userId || null
                }
            });
            console.log(`✅ [AI Templates] Style "${name}" saved successfully.`);
        } else {
            return NextResponse.json({ error: "Invalid asset type" }, { status: 400 });
        }

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("❌ [AI Templates] Create failed:", error);
        return NextResponse.json({
            error: "Failed to save asset. " + (error.message || "Unknown error"),
            details: error.meta || error.code
        }, { status: 500 });
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        const type = searchParams.get('type');

        if (!id || !type) return NextResponse.json({ error: "Missing id or type" }, { status: 400 });

        if (type === 'template') {
            await prisma.aIPromptTemplate.delete({ where: { id } });
        } else if (type === 'style') {
            await prisma.aIStyleReference.delete({ where: { id } });
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: "Delete failed" }, { status: 500 });
    }
}
