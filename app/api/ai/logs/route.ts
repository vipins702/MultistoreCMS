import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireTenant } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const auth = await requireTenant(searchParams.get("tenantId"));
        if ("error" in auth) return auth.error;
        const { tenantId } = auth.ctx;

        // Pagination
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '50');
        const skip = (page - 1) * limit;

        // Fetch logs
        const logs = await prisma.aILog.findMany({
            where: { tenantId: tenantId },
            orderBy: { createdAt: 'desc' },
            take: limit,
            skip: skip
        });

        // Count total for pagination
        const total = await prisma.aILog.count({
            where: { tenantId: tenantId }
        });

        return NextResponse.json({
            logs,
            pagination: {
                total,
                page,
                limit,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error("Failed to fetch logs:", error);
        return NextResponse.json({ error: "Failed to fetch logs" }, { status: 500 });
    }
}
