import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Fetch cart items for a user
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const customerId = searchParams.get("userId") || searchParams.get("customerId");

        if (!customerId) {
            return NextResponse.json(
                { error: "customerId is required" },
                { status: 400 }
            );
        }

        const cartItems = await prisma.cartItem.findMany({
            where: { customerId },
            include: {
                product: {
                    select: {
                        id: true,
                        name: true,
                        price: true,
                        comparePrice: true,
                        slug: true,
                        stock: true,
                        images: {
                            where: { isPrimary: true },
                            select: { url: true, alt: true },
                            take: 1
                        },
                        category: {
                            select: { name: true, slug: true }
                        },
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        // Calculate totals
        const subtotal = cartItems.reduce(
            (sum, item) => sum + item.product.price * item.quantity,
            0
        );

        return NextResponse.json({
            items: cartItems,
            summary: {
                subtotal,
                itemCount: cartItems.reduce((sum, item) => sum + item.quantity, 0),
            },
        });
    } catch (error) {
        console.error("Error fetching cart:", error);
        return NextResponse.json(
            { error: "Failed to fetch cart" },
            { status: 500 }
        );
    }
}

// POST - Add item to cart
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { userId, customerId, productId, quantity = 1 } = body;
        const effectiveCustomerId = customerId || userId;

        if (!effectiveCustomerId || !productId) {
            return NextResponse.json(
                { error: "customerId and productId are required" },
                { status: 400 }
            );
        }

        // Check if item already exists in cart
        const existingItem = await prisma.cartItem.findUnique({
            where: {
                customerId_productId: {
                    customerId: effectiveCustomerId,
                    productId,
                },
            },
        });

        let cartItem;

        if (existingItem) {
            // Update quantity
            cartItem = await prisma.cartItem.update({
                where: { id: existingItem.id },
                data: {
                    quantity: existingItem.quantity + quantity,
                },
                include: {
                    product: {
                        include: {
                            images: {
                                where: { isPrimary: true },
                            },
                        },
                    },
                },
            });
        } else {
            // Create new cart item
            cartItem = await prisma.cartItem.create({
                data: {
                    customerId: effectiveCustomerId,
                    productId,
                    quantity,
                },
                include: {
                    product: {
                        include: {
                            images: {
                                where: { isPrimary: true },
                            },
                        },
                    },
                },
            });
        }

        return NextResponse.json({ cartItem }, { status: 201 });
    } catch (error) {
        console.error("Error adding to cart:", error);
        return NextResponse.json(
            { error: "Failed to add to cart" },
            { status: 500 }
        );
    }
}

// PATCH - Update cart item quantity
export async function PATCH(request: NextRequest) {
    try {
        const body = await request.json();
        const { cartItemId, quantity } = body;

        if (!cartItemId || quantity === undefined) {
            return NextResponse.json(
                { error: "cartItemId and quantity are required" },
                { status: 400 }
            );
        }

        if (quantity <= 0) {
            // Delete item if quantity is 0 or less
            await prisma.cartItem.delete({
                where: { id: cartItemId },
            });
            return NextResponse.json({ message: "Item removed from cart" });
        }

        const cartItem = await prisma.cartItem.update({
            where: { id: cartItemId },
            data: { quantity },
            include: {
                product: {
                    include: {
                        images: {
                            where: { isPrimary: true },
                        },
                    },
                },
            },
        });

        return NextResponse.json({ cartItem });
    } catch (error) {
        console.error("Error updating cart:", error);
        return NextResponse.json(
            { error: "Failed to update cart" },
            { status: 500 }
        );
    }
}

// DELETE - Remove item from cart
export async function DELETE(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const cartItemId = searchParams.get("cartItemId");

        if (!cartItemId) {
            return NextResponse.json(
                { error: "cartItemId is required" },
                { status: 400 }
            );
        }

        await prisma.cartItem.delete({
            where: { id: cartItemId },
        });

        return NextResponse.json({ message: "Item removed from cart" });
    } catch (error) {
        console.error("Error removing from cart:", error);
        return NextResponse.json(
            { error: "Failed to remove from cart" },
            { status: 500 }
        );
    }
}
