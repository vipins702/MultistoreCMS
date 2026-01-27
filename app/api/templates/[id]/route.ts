import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await props.params;
        const template = await prisma.pageTemplate.findUnique({
            where: { id: id }
        });

        if (!template) {
            return NextResponse.json({ error: "Template not found" }, { status: 404 });
        }

        return NextResponse.json({ template });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PATCH(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await props.params;
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const template = await prisma.pageTemplate.findUnique({
            where: { id: id }
        });

        if (!template) return NextResponse.json({ error: "Not found" }, { status: 404 });

        // Access Control
        if (session.user.role !== 'SUPER_ADMIN') {
            if (template.isSystem) return NextResponse.json({ error: "Cannot edit system templates" }, { status: 403 });
            if (template.tenantId !== session.user.tenantId) return NextResponse.json({ error: "Access denied" }, { status: 403 });
        }

        const body = await request.json();
        const updated = await prisma.pageTemplate.update({
            where: { id: id },
            data: body
        });

        return NextResponse.json({ template: updated });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await props.params;
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

        const template = await prisma.pageTemplate.findUnique({
            where: { id: id }
        });

        if (!template) return NextResponse.json({ error: "Not found" }, { status: 404 });

        // Access Control
        if (session.user.role !== 'SUPER_ADMIN') {
            if (template.isSystem) return NextResponse.json({ error: "Cannot delete system templates" }, { status: 403 });
            if (template.tenantId !== session.user.tenantId) return NextResponse.json({ error: "Access denied" }, { status: 403 });
        }

        await prisma.pageTemplate.delete({
            where: { id: id }
        });

        return NextResponse.json({ success: true });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
