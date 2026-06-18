import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireTenant } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const auth = await requireTenant(searchParams.get("tenantId"));
        if ("error" in auth) return auth.error;
        const { tenantId } = auth.ctx;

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
        const { name, handle, items, isActive } = body;

        const auth = await requireTenant(body.tenantId);
        if ("error" in auth) return auth.error;
        const { tenantId } = auth.ctx;

        if (!name || !handle) {
            return NextResponse.json(
                { success: false, error: "name and handle are required" },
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
