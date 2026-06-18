import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin, assertTenantOwns } from "@/lib/api-auth";

export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const authResult = await requireAdmin();
        if ("error" in authResult) return authResult.error;
        const { ctx } = authResult;

        const params = await props.params;
        const { id } = params;

        const customer = await prisma.customer.findUnique({
            where: { id },
            include: {
                addresses: true,
                orders: {
                    include: {
                        items: {
                            include: {
                                product: true
                            }
                        }
                    },
                    orderBy: { createdAt: 'desc' }
                },
                wishlist: {
                    include: {
                        product: true
                    }
                },
                reviews: {
                    include: {
                        product: true
                    }
                }
            }
        });

        if (!customer) {
            return NextResponse.json(
                { error: "Customer not found" },
                { status: 404 }
            );
        }

        const ownerErr = assertTenantOwns(ctx, customer.tenantId);
        if (ownerErr) return ownerErr;

        // Calculate 360 Metrics
        const totalSpent = customer.orders.reduce((sum: number, order: any) => sum + order.total, 0);
        const avgOrderValue = customer.orders.length > 0 ? totalSpent / customer.orders.length : 0;
        const lastOrderDate = customer.orders[0]?.createdAt || null;

        return NextResponse.json({
            success: true,
            customer: {
                ...customer,
                metrics: {
                    totalSpent,
                    avgOrderValue,
                    lastOrderDate,
                    orderCount: customer.orders.length
                }
            }
        });
    } catch (error: any) {
        console.error("Error fetching customer 360:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch customer data" },
            { status: 500 }
        );
    }
}
