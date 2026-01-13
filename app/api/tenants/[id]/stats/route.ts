import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Get counts for this tenant
        const [products, orders, customers] = await Promise.all([
            prisma.product.count({ where: { tenantId: id } }),
            prisma.order.count({ where: { tenantId: id } }),
            prisma.user.count({ where: { tenantId: id, role: "CUSTOMER" } }),
        ]);

        return NextResponse.json({
            products,
            orders,
            customers,
        });
    } catch (error) {
        console.error("Error fetching tenant stats:", error);
        return NextResponse.json(
            { error: "Failed to fetch stats" },
            { status: 500 }
        );
    }
}
