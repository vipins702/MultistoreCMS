import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireTenant } from "@/lib/api-auth";

// GET - Fetch products
export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const tenantId = searchParams.get("tenantId");
        const categorySlug = searchParams.get("category");
        const featured = searchParams.get("featured");

        if (!tenantId) {
            return NextResponse.json(
                { error: "tenantId is required" },
                { status: 400 }
            );
        }

        const where: any = {
            tenantId,
            isActive: true,
        };

        if (categorySlug) {
            const category = await prisma.category.findFirst({
                where: { tenantId, slug: categorySlug },
            });
            if (category) {
                where.categoryId = category.id;
            }
        }

        if (featured === "true") {
            where.isFeatured = true;
        }

        const products = await prisma.product.findMany({
            where,
            include: {
                images: true,
                category: true,
            },
            orderBy: {
                createdAt: "desc",
            },
        });

        return NextResponse.json({ products });
    } catch (error) {
        console.error("Error fetching products:", error);
        return NextResponse.json(
            { error: "Failed to fetch products" },
            { status: 500 }
        );
    }
}

// POST - Create product
export async function POST(request: NextRequest) {
    try {
        console.log("📥 Received product creation request");
        const body = await request.json();
        console.log("📦 Request body:", JSON.stringify(body, null, 2));

        // Authorize and lock the request to a tenant the caller may write to.
        const auth = await requireTenant(body.tenantId);
        if ("error" in auth) return auth.error;
        const { tenantId } = auth.ctx;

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
            tags,
            brand,
            weight,
            lowStockThreshold,
            barcode,
            status,
            variants,
        } = body;

        // Validation
        if (!tenantId || !name || !price || !categoryId) {
            console.error("❌ Validation failed:", { tenantId, name, price, categoryId });
            return NextResponse.json(
                { error: "Missing required fields: tenantId, name, price, categoryId" },
                { status: 400 }
            );
        }

        console.log("✅ Validation passed");

        // Generate unique slug from product name + timestamp
        const baseSlug = name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "");
        const slug = `${baseSlug}-${Date.now()}`;

        console.log("📝 Creating product with:", {
            tenantId,
            name,
            slug,
            price: parseFloat(price),
            categoryId,
            stock: stock ? parseInt(stock) : 0,
            imageCount: images?.length || 0,
            variantCount: variants?.length || 0,
        });

        // Create product with images and variants
        const product = await prisma.product.create({
            data: {
                tenantId,
                name,
                slug,
                description: description || "",
                shortDesc: shortDesc || "",
                price: parseFloat(price),
                comparePrice: comparePrice ? parseFloat(comparePrice) : null,
                costPrice: costPrice ? parseFloat(costPrice) : null,
                categoryId,
                stock: stock ? parseInt(stock) : 0,
                sku: sku || `SKU-${Date.now()}`,
                isFeatured: isFeatured || false,
                isActive: true,
                status: status || "published",
                trackInventory: true,
                tags: tags || "",
                brand: brand || "",
                weight: weight ? parseFloat(weight) : null,
                lowStockThreshold: lowStockThreshold ? parseInt(lowStockThreshold) : 5,
                barcode: barcode || "",
                images: {
                    create: images?.map((img: any, index: number) => ({
                        url: img.url,
                        alt: img.alt || name,
                        isPrimary: index === 0,
                        position: index,
                    })) || [],
                },
                variants: {
                    create: variants?.map((v: any) => ({
                        name: v.name,
                        sku: v.sku,
                        price: v.price ? parseFloat(v.price) : null,
                        stock: parseInt(v.stock) || 0,
                        attributes: v.attributes || {},
                        isActive: v.isActive !== undefined ? v.isActive : true,
                    })) || [],
                },
            },
            include: {
                images: true,
                category: true,
                variants: true,
            },
        });

        console.log("✅ Product created successfully:", product.id);

        return NextResponse.json({
            success: true,
            product,
            message: "Product created successfully",
        });
    } catch (error: any) {
        console.error("❌ Error creating product:", error);
        console.error("❌ Error stack:", error.stack);
        return NextResponse.json(
            { error: error.message || "Failed to create product" },
            { status: 500 }
        );
    }
}
