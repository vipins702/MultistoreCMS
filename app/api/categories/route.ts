import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireTenant } from "@/lib/api-auth";

// GET - Fetch categories
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const auth = await requireTenant(searchParams.get("tenantId"));
        if ("error" in auth) return auth.error;
        const { tenantId } = auth.ctx;

        const categories = await prisma.category.findMany({
            where: { tenantId },
            include: {
                _count: {
                    select: { products: true },
                },
            },
            orderBy: { displayOrder: "asc" },
        });

        return NextResponse.json({ categories });
    } catch (error) {
        console.error("Error fetching categories:", error);
        return NextResponse.json(
            { error: "Failed to fetch categories" },
            { status: 500 }
        );
    }
}

// POST - Create category
export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const auth = await requireTenant(body.tenantId);
        if ("error" in auth) return auth.error;
        const { tenantId } = auth.ctx;

        const {
            name,
            description,
            slug,
            parentId,
            icon,
            image,
            isFeatured,
        } = body;

        // Validation
        if (!name) {
            return NextResponse.json(
                { error: "Missing required fields: tenantId, name" },
                { status: 400 }
            );
        }

        // Generate slug if not provided
        const categorySlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

        // Check if slug already exists for this tenant
        const existing = await prisma.category.findFirst({
            where: { tenantId, slug: categorySlug },
        });

        if (existing) {
            return NextResponse.json(
                { error: "Category with this slug already exists" },
                { status: 400 }
            );
        }

        // Get next display order
        const lastCategory = await prisma.category.findFirst({
            where: { tenantId },
            orderBy: { displayOrder: "desc" },
        });

        const category = await prisma.category.create({
            data: {
                tenantId,
                name,
                slug: categorySlug,
                description: description || "",
                parentId: parentId || null,
                image: image || null,
                icon: icon || null,
                isFeatured: isFeatured || false,
                isActive: true,
                displayOrder: (lastCategory?.displayOrder || 0) + 1,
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
            message: "Category created successfully",
        });
    } catch (error: any) {
        console.error("Error creating category:", error);
        return NextResponse.json(
            { error: error.message || "Failed to create category" },
            { status: 500 }
        );
    }
}
