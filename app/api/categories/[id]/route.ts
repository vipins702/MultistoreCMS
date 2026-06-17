import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin, assertTenantOwns } from "@/lib/api-auth";

// GET - Fetch single category
export async function GET(
    request: NextRequest,
    props: { params: Promise<{ id: string }> }
) {
    try {
        const params = await props.params;
        const { id } = params;

        const category = await prisma.category.findUnique({
            where: { id },
            include: {
                _count: {
                    select: { products: true },
                },
                parent: true,
                children: true,
            },
        });

        if (!category) {
            return NextResponse.json(
                { error: "Category not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({ category });
    } catch (error) {
        console.error("Error fetching category:", error);
        return NextResponse.json(
            { error: "Failed to fetch category" },
            { status: 500 }
        );
    }
}

// PATCH - Update category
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
        const {
            name,
            description,
            slug,
            parentId,
            icon,
            image,
            isFeatured,
            isActive,
            displayOrder,
        } = body;

        // Verify ownership
        const existing = await prisma.category.findUnique({ where: { id }, select: { tenantId: true } });
        if (!existing) return NextResponse.json({ error: "Category not found" }, { status: 404 });
        const ownerErr = assertTenantOwns(ctx, existing.tenantId);
        if (ownerErr) return ownerErr;

        // If slug is being updated, check for duplicates
        if (slug) {
            const category = await prisma.category.findUnique({
                where: { id },
            });

            if (category) {
                const existing = await prisma.category.findFirst({
                    where: {
                        tenantId: category.tenantId,
                        slug,
                        id: { not: id },
                    },
                });

                if (existing) {
                    return NextResponse.json(
                        { error: "Category with this slug already exists" },
                        { status: 400 }
                    );
                }
            }
        }

        const category = await prisma.category.update({
            where: { id },
            data: {
                ...(name && { name }),
                ...(description !== undefined && { description }),
                ...(slug && { slug }),
                ...(parentId !== undefined && { parentId }),
                ...(icon !== undefined && { icon }),
                ...(image !== undefined && { image }),
                ...(isFeatured !== undefined && { isFeatured }),
                ...(isActive !== undefined && { isActive }),
                ...(displayOrder !== undefined && { displayOrder }),
                updatedAt: new Date(),
            },
            include: {
                _count: {
                    select: { products: true },
                },
            },
        });

        return NextResponse.json({
            success: true,
            category,
            message: "Category updated successfully",
        });
    } catch (error: any) {
        console.error("Error updating category:", error);
        return NextResponse.json(
            { error: error.message || "Failed to update category" },
            { status: 500 }
        );
    }
}

// DELETE - Delete category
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

        // Verify ownership before deletion
        const toDelete = await prisma.category.findUnique({ where: { id }, select: { tenantId: true } });
        if (!toDelete) return NextResponse.json({ error: "Category not found" }, { status: 404 });
        const ownerErr = assertTenantOwns(ctx, toDelete.tenantId);
        if (ownerErr) return ownerErr;

        // Check if category has products
        const productsCount = await prisma.product.count({
            where: { categoryId: id },
        });

        if (productsCount > 0) {
            return NextResponse.json(
                {
                    error: `Cannot delete category with ${productsCount} products. Please move or delete the products first.`,
                },
                { status: 400 }
            );
        }

        // Check if category has children
        const childrenCount = await prisma.category.count({
            where: { parentId: id },
        });

        if (childrenCount > 0) {
            return NextResponse.json(
                {
                    error: `Cannot delete category with ${childrenCount} subcategories. Please delete subcategories first.`,
                },
                { status: 400 }
            );
        }

        await prisma.category.delete({
            where: { id },
        });

        return NextResponse.json({
            success: true,
            message: "Category deleted successfully",
        });
    } catch (error: any) {
        console.error("Error deleting category:", error);

        if (error.code === "P2025") {
            return NextResponse.json(
                { error: "Category not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(
            { error: error.message || "Failed to delete category" },
            { status: 500 }
        );
    }
}
