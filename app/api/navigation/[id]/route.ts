import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const menu = await prisma.navigationMenu.findUnique({
            where: { id }
        });

        if (!menu) {
            return NextResponse.json(
                { success: false, error: "Menu not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, menu });
    } catch (error: any) {
        console.error("Error fetching navigation menu:", error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const body = await request.json();
        const { name, handle, items, isActive } = body;

        const menu = await prisma.navigationMenu.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(handle && { handle }),
                ...(items && { items }),
                ...(isActive !== undefined && { isActive })
            }
        });

        return NextResponse.json({ success: true, menu });
    } catch (error: any) {
        console.error("Error updating navigation menu:", error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        await prisma.navigationMenu.delete({
            where: { id }
        });

        return NextResponse.json({ success: true, message: "Menu deleted" });
    } catch (error: any) {
        console.error("Error deleting navigation menu:", error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}
