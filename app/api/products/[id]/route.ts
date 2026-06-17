import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin, assertTenantOwns } from "@/lib/api-auth";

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
                variants: true,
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
        const authResult = await requireAdmin();
        if ("error" in authResult) return authResult.error;
        const { ctx } = authResult;

        const params = await props.params;
        const { id } = params;

        const existing = await prisma.product.findUnique({ where: { id }, select: { tenantId: true } });
        if (!existing) return NextResponse.json({ error: "Product not found" }, { status: 404 });
        const ownerErr = assertTenantOwns(ctx, existing.tenantId);
        if (ownerErr) return ownerErr;

        const body = await request.json();
        const {
            name,
            description,
            shortDesc,
            price,
            comparePrice,
            costPrice,
            categoryId,
            stock,
            sku,
            images,
            isFeatured,
            isActive,
            tags,
            brand,
            weight,
            lowStockThreshold,
            barcode,
            status,
            variants,
        } = body;

        // Delete existing images if new ones provided
        if (images && images.length > 0) {
            await prisma.productImage.deleteMany({
                where: { productId: id },
            });
        }

        // Delete existing variants if new ones provided (Replace Strategy)
        if (variants && variants.length > 0) {
            await prisma.productVariant.deleteMany({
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
                ...(shortDesc !== undefined && { shortDesc }),
                ...(price && { price: parseFloat(price) }),
                ...(comparePrice !== undefined && {
                    comparePrice: comparePrice ? parseFloat(comparePrice) : null,
                }),
                ...(costPrice !== undefined && {
                    costPrice: costPrice ? parseFloat(costPrice) : null,
                }),
                ...(categoryId && { categoryId }),
                ...(stock !== undefined && { stock: parseInt(stock) }),
                ...(sku && { sku }),
                ...(isFeatured !== undefined && { isFeatured }),
                ...(isActive !== undefined && { isActive }),
                ...(tags !== undefined && { tags }),
                ...(brand !== undefined && { brand }),
                ...(weight !== undefined && { weight: weight ? parseFloat(weight) : null }),
                ...(lowStockThreshold !== undefined && { lowStockThreshold: parseInt(lowStockThreshold) }),
                ...(barcode !== undefined && { barcode }),
                ...(status && { status }),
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
                ...(variants && variants.length > 0 && {
                    variants: {
                        create: variants.map((v: any) => ({
                            name: v.name,
                            sku: v.sku,
                            price: v.price ? parseFloat(v.price) : null,
                            stock: parseInt(v.stock) || 0,
                            attributes: v.attributes || {},
                            isActive: v.isActive !== undefined ? v.isActive : true,
                        })),
                    },
                }),
            },
            include: {
                images: true,
                category: true,
                variants: true,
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
        const authResult = await requireAdmin();
        if ("error" in authResult) return authResult.error;
        const { ctx } = authResult;

        const params = await props.params;
        const { id } = params;

        const toDelete = await prisma.product.findUnique({ where: { id }, select: { tenantId: true } });
        if (!toDelete) return NextResponse.json({ error: "Product not found" }, { status: 404 });
        const ownerErr = assertTenantOwns(ctx, toDelete.tenantId);
        if (ownerErr) return ownerErr;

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
