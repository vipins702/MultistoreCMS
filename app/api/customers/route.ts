import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireTenant } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const auth = await requireTenant(searchParams.get("tenantId"));
        if ("error" in auth) return auth.error;
        const { tenantId } = auth.ctx;

        const customers = await prisma.customer.findMany({
            where: { tenantId },
            include: {
                _count: {
                    select: { orders: true }
                }
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({
            success: true,
            customers,
        });
    } catch (error: any) {
        console.error("Error fetching customers:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch customers" },
            { status: 500 }
        );
    }
}
