import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const tenantId = searchParams.get("tenantId");

        // Handle "undefined" or "null" strings from frontend
        const validTenantId = (tenantId && tenantId !== "undefined" && tenantId !== "null") ? tenantId : null;

        const templates = await prisma.pageTemplate.findMany({
            orderBy: { createdAt: "desc" }
        });

        return NextResponse.json({ templates });

    } catch (error: any) {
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
        const { name, description, category, content, previewImage, isSystem, tenantId } = body;

        // Validation: Only Super Admin can create System Templates
        if (isSystem && session.user.role !== 'SUPER_ADMIN') {
            return NextResponse.json({ error: "Only Super Admins can create System Templates." }, { status: 403 });
        }

        // Validation: Tenant Admin can only create for their own tenant
        if (tenantId && session.user.role !== 'SUPER_ADMIN' && session.user.tenantId !== tenantId) {
            return NextResponse.json({ error: "Access denied" }, { status: 403 });
        }

        const template = await prisma.pageTemplate.create({
            data: {
                name,
                description,
                category: category || "general",
                content,
                previewImage,
                isSystem: isSystem && session.user.role === 'SUPER_ADMIN',
                tenantId: tenantId || (isSystem ? null : session.user.tenantId)
            }
        });

        return NextResponse.json({ template });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
