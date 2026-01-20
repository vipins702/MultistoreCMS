import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const { id } = params;

        // Get counts for this tenant
        const [products, orders, customers] = await Promise.all([
            prisma.product.count({ where: { tenantId: id } }),
            prisma.order.count({ where: { tenantId: id } }),
            prisma.customer.count({ where: { tenantId: id } }),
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
