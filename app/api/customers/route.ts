import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const tenantId = searchParams.get("tenantId");

        if (!tenantId) {
            return NextResponse.json(
                { error: "Tenant ID is required" },
                { status: 400 }
            );
        }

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
