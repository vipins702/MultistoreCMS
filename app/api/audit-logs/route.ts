import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const tenantId = searchParams.get("tenantId");
        const action = searchParams.get("action");
        const entityType = searchParams.get("entityType");
        const limit = parseInt(searchParams.get("limit") || "50");

        // RBAC Check
        // If SUPER_ADMIN: can view any tenant's logs (or all if no tenant specified)
        // If regular admin: ALWAYS filter by their own tenant, ignore tenantId param
        let finalTenantId: string | null = null;

        if (session.user?.role === "SUPER_ADMIN") {
            // Super Admin can filter by any tenantId or see all
            finalTenantId = tenantId;
        } else {
            // Regular tenant admin - ALWAYS restrict to their own tenant
            finalTenantId = session.user?.tenantId || null;
        }

        const logs = await prisma.auditLog.findMany({
            where: {
                // If finalTenantId is provided, filter by it; otherwise show all (for super admin only)
                ...(finalTenantId && { tenantId: finalTenantId }),
                ...(action && { action }),
                ...(entityType && { entityType }),
            },
            include: {
                user: {
                    select: { name: true, email: true, role: true }
                },
                tenant: {
                    select: { name: true, slug: true }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: limit
        });

        return NextResponse.json({ success: true, logs });
    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
