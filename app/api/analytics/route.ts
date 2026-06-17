import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireTenant } from "@/lib/api-auth";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const auth = await requireTenant(searchParams.get("tenantId"));
        if ("error" in auth) return auth.error;
        const { tenantId } = auth.ctx;

        const [totalOrders, revenueStats, totalProducts, totalCustomers] = await Promise.all([
            prisma.order.count({ where: { tenantId } }),
            prisma.order.aggregate({
                where: { tenantId, status: "DELIVERED" },
                _sum: { total: true },
            }),
            prisma.product.count({ where: { tenantId } }),
            prisma.customer.count({ where: { tenantId } }),
        ]);

        const recentOrders = await prisma.order.findMany({
            where: { tenantId },
            include: { customer: true },
            orderBy: { createdAt: "desc" },
            take: 5,
        });

        const topProducts = await prisma.product.findMany({
            where: { tenantId, status: "published" },
            orderBy: { createdAt: "desc" },
            take: 5,
        });

        return NextResponse.json({
            totalOrders,
            totalRevenue: revenueStats._sum.total || 0,
            totalProducts,
            totalCustomers,
            recentOrders,
            topProducts,
        });
    } catch (error: any) {
        console.error("Error fetching analytics:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch analytics" },
            { status: 500 }
        );
    }
}
