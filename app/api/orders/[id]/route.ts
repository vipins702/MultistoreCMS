import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin, assertTenantOwns } from "@/lib/api-auth";

export async function PATCH(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const authResult = await requireAdmin();
        if ("error" in authResult) return authResult.error;
        const { ctx } = authResult;

        const params = await props.params;
        const { id } = params;
        const body = await request.json();
        const { status, trackingNumber, paymentMethod, paymentStatus } = body;

        // Get the current order to find tenantId
        const existingOrder = await prisma.order.findUnique({
            where: { id },
            select: { tenantId: true, status: true }
        });

        if (!existingOrder) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        const ownerErr = assertTenantOwns(ctx, existingOrder.tenantId);
        if (ownerErr) return ownerErr;

        let updatedTrackingNumber = trackingNumber;

        // Auto-generate tracking number if status changed to SHIPPED and no tracking number exists
        if (status === "SHIPPED" && existingOrder.status !== "SHIPPED") {
            // Check if tracking number already exists in TrackingNumber table
            const existingTracking = await prisma.trackingNumber.findUnique({
                where: { orderId: id }
            });

            if (!existingTracking) {
                const year = new Date().getFullYear();

                // Get last sequence for this tenant and year
                const lastTracking = await prisma.trackingNumber.findFirst({
                    where: {
                        tenantId: existingOrder.tenantId,
                        year: year
                    },
                    orderBy: { sequence: 'desc' }
                });

                const nextSequence = lastTracking ? lastTracking.sequence + 1 : 1;
                const prefix = "TRACK"; // Could be customized per tenant settings
                const newTrackingNumber = `${prefix}-${nextSequence}-${year}`;

                // Create tracking number record
                await prisma.trackingNumber.create({
                    data: {
                        tenantId: existingOrder.tenantId,
                        orderId: id,
                        trackingNumber: newTrackingNumber,
                        prefix,
                        sequence: nextSequence,
                        year,
                        status: "GENERATED",
                        assignedAt: new Date()
                    }
                });

                updatedTrackingNumber = newTrackingNumber;
            } else {
                updatedTrackingNumber = existingTracking.trackingNumber;
            }
        }

        // Restore stock when order is cancelled (only if not already cancelled)
        if (status === "CANCELLED" && existingOrder.status !== "CANCELLED") {
            // Get order items to restore stock
            const orderWithItems = await prisma.order.findUnique({
                where: { id },
                include: { items: true }
            });

            if (orderWithItems?.items) {
                for (const item of orderWithItems.items) {
                    await prisma.product.update({
                        where: { id: item.productId },
                        data: {
                            stock: {
                                increment: item.quantity
                            }
                        }
                    });
                }
                console.log(`📦 [Order] Stock restored for ${orderWithItems.items.length} products - Order CANCELLED`);
            }
        }

        // Update order
        const order = await prisma.order.update({
            where: { id },
            data: {
                ...(status && { status }),
                ...(updatedTrackingNumber !== undefined && { trackingNumber: updatedTrackingNumber }),
                ...(paymentMethod && { paymentMethod }),
                ...(paymentStatus && { paymentStatus }),
                updatedAt: new Date(),
            },
            include: {
                items: {
                    include: {
                        product: {
                            include: {
                                images: true,
                            },
                        },
                    },
                },
                customer: true,
                shippingAddress: true,
            },
        });

        return NextResponse.json(order);
    } catch (error) {
        console.error("Error updating order:", error);
        return NextResponse.json(
            { error: "Failed to update order" },
            { status: 500 }
        );
    }
}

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

        const order = await prisma.order.findUnique({
            where: { id },
            include: {
                items: {
                    include: {
                        product: {
                            include: {
                                images: true,
                            },
                        },
                    },
                },
                customer: true,
                shippingAddress: true,
            },
        });

        if (!order) {
            return NextResponse.json(
                { error: "Order not found" },
                { status: 404 }
            );
        }

        const ownerErr = assertTenantOwns(ctx, order.tenantId);
        if (ownerErr) return ownerErr;

        return NextResponse.json({ order });
    } catch (error) {
        console.error("Error fetching order:", error);
        return NextResponse.json(
            { error: "Failed to fetch order" },
            { status: 500 }
        );
    }
}
