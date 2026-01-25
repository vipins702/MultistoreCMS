import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const tenantId = searchParams.get("tenantId");

        if (!tenantId) {
            return NextResponse.json(
                { success: false, error: "Tenant ID is required" },
                { status: 400 }
            );
        }

        const menus = await prisma.navigationMenu.findMany({
            where: { tenantId },
            orderBy: { createdAt: 'desc' }
        });

        return NextResponse.json({ success: true, menus });
    } catch (error: any) {
        console.error("Error fetching navigation menus:", error);
        console.log("Available prisma models:", Object.keys(prisma).filter(k => !k.startsWith('_')));
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, handle, tenantId, items, isActive } = body;

        console.log("Creating menu for tenant:", tenantId, "handle:", handle);
        console.log("Prisma navigationMenu model:", (prisma as any).navigationMenu);

        if (!name || !handle || !tenantId) {
            return NextResponse.json(
                { success: false, error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Check for existing handle for this tenant
        const existing = await prisma.navigationMenu.findUnique({
            where: {
                tenantId_handle: {
                    tenantId,
                    handle
                }
            }
        });

        if (existing) {
            return NextResponse.json(
                { success: false, error: "A menu with this handle already exists for this tenant" },
                { status: 400 }
            );
        }

        const menu = await (prisma as any).navigationMenu.create({
            data: {
                name,
                handle,
                tenantId,
                items: items || [],
                isActive: isActive !== undefined ? isActive : true
            }
        });

        return NextResponse.json({ success: true, menu });
    } catch (error: any) {
        console.error("Error creating navigation menu:", error);
        console.log("Available prisma models:", Object.keys(prisma).filter(k => !k.startsWith('_')));
        return NextResponse.json(
            { success: false, error: `Critical: ${error.message}` },
            { status: 500 }
        );
    }
}
