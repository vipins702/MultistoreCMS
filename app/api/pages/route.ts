import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const tenantId = searchParams.get("tenantId");

        if (!tenantId) {
            return NextResponse.json({ error: "Tenant ID required" }, { status: 400 });
        }

        const pages = await prisma.page.findMany({
            where: { tenantId },
            orderBy: { createdAt: "desc" }
        });

        console.log(`Fetched ${pages.length} pages for tenant ${tenantId}`);

        return NextResponse.json({ pages });

    } catch (error: any) {
        console.error("Error fetching pages:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const body = await request.json();
        const { tenantId, title, slug, content, metaTitle, metaDesc, isActive } = body;

        if (!tenantId || !title || !slug) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        const page = await prisma.page.create({
            data: {
                tenantId,
                title,
                slug,
                content: content || "{}",
                metaTitle,
                metaDesc,
                isActive: isActive !== undefined ? isActive : true
            }
        });

        return NextResponse.json({ page });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
