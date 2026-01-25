import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        const templates = await prisma.pageTemplate.findMany({
            where: { isActive: true },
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
        if (!session || session.user.role !== 'SUPER_ADMIN') {
            return NextResponse.json({ error: "Unauthorized. Only Super Admins can create System Templates." }, { status: 401 });
        }

        const body = await request.json();
        const { name, description, category, content, previewImage, isSystem } = body;

        const template = await prisma.pageTemplate.create({
            data: {
                name,
                description,
                category: category || "general",
                content,
                previewImage,
                isSystem: isSystem || false
            }
        });

        return NextResponse.json({ template });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
