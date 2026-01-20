import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Fetch single product
export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const { id } = params;

        const product = await prisma.product.findUnique({
            where: { id },
            include: {
                images: {
                    orderBy: { position: "asc" },
                },
                category: true,
            },
        });

        if (!product) {
            return NextResponse.json(
                { error: "Product not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ product });
    } catch (error) {
        console.error("Error fetching product:", error);
        return NextResponse.json(
            { error: "Failed to fetch product" },
            { status: 500 }
        );
    }
}

// PATCH - Update product
export async function PATCH(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const { id } = params;
        const body = await request.json();
        const {
            name,
            description,
            price,
            comparePrice,
            categoryId,
            stock,
            sku,
            images,
            isFeatured,
            isActive,
            tags,
        } = body;

        // Delete existing images if new ones provided
        if (images && images.length > 0) {
            await prisma.productImage.deleteMany({
                where: { productId: id },
            });
        }

        // Generate slug if name is being updated
        const slug = name
            ? `${name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")}-${Date.now()}`
            : undefined;

        // Update product
        const product = await prisma.product.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(slug && { slug }),
                ...(description !== undefined && { description }),
                ...(price && { price: parseFloat(price) }),
                ...(comparePrice !== undefined && {
                    comparePrice: comparePrice ? parseFloat(comparePrice) : null,
                }),
                ...(categoryId && { categoryId }),
                ...(stock !== undefined && { stock: parseInt(stock) }),
                ...(sku && { sku }),
                ...(isFeatured !== undefined && { isFeatured }),
                ...(isActive !== undefined && { isActive }),
                ...(tags !== undefined && { tags }),
                updatedAt: new Date(),
                ...(images && images.length > 0 && {
                    images: {
                        create: images.map((img: any, index: number) => ({
                            url: img.url,
                            alt: img.alt || name,
                            isPrimary: index === 0,
                            position: index,
                        })),
                    },
                }),
            },
            include: {
                images: true,
                category: true,
            },
        });

        return NextResponse.json({
            success: true,
            product,
            message: "Product updated successfully",
        });
    } catch (error: any) {
        console.error("Error updating product:", error);
        return NextResponse.json(
            { error: error.message || "Failed to update product" },
            { status: 500 }
        );
    }
}

// DELETE - Delete product
export async function DELETE(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const { id } = params;

        // Delete product images first
        await prisma.productImage.deleteMany({
            where: { productId: id },
        });

        // Delete product
        await prisma.product.delete({
            where: { id },
        });

        return NextResponse.json({
            success: true,
            message: "Product deleted successfully",
        });
    } catch (error: any) {
        console.error("Error deleting product:", error);

        if (error.code === "P2025") {
            return NextResponse.json(
                { error: "Product not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { error: error.message || "Failed to delete product" },
            { status: 500 }
        );
    }
}
