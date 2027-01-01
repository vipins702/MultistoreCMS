import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { ensureBuiltinTheme, getBuiltinTheme } from "@/lib/builtin-themes";

// Country codes the onboarding form sends, mapped to the names stored on the tenant.
const COUNTRIES: Record<string, { name: string; currency: string; timezone: string }> = {
    IN: { name: "India", currency: "INR", timezone: "Asia/Kolkata" },
    US: { name: "United States", currency: "USD", timezone: "America/New_York" },
    GB: { name: "United Kingdom", currency: "GBP", timezone: "Europe/London" },
    AE: { name: "United Arab Emirates", currency: "AED", timezone: "Asia/Dubai" },
    CA: { name: "Canada", currency: "CAD", timezone: "America/Toronto" },
    AU: { name: "Australia", currency: "AUD", timezone: "Australia/Sydney" },
};
const DEFAULT_COUNTRY = "IN";

const slugify = (value: string) =>
    value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)+/g, "");

function instagramUrl(value: unknown): string | null {
    const handle = String(value || "")
        .trim()
        .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
        .replace(/^@/, "")
        .replace(/[/?#].*$/, "");
    return /^[a-zA-Z0-9._]{1,30}$/.test(handle) ? `https://instagram.com/${handle}` : null;
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            storeName,
            storeSlug,
            businessType,
            country,
            language,
            email,
            phone,
            selectedTheme,
            categories,
            password,
            addSampleProducts,
            instagram,
        } = body;

        const name = typeof storeName === "string" ? storeName.trim() : "";
        const slug = slugify(typeof storeSlug === "string" && storeSlug ? storeSlug : name);
        const normalizedEmail = typeof email === "string" ? email.toLowerCase().trim() : "";

        if (!name || !slug || !normalizedEmail || !password) {
            return NextResponse.json(
                { error: "Store name, store link, email and password are required." },
                { status: 400 }
            );
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
        }
        if (typeof password !== "string" || password.length < 8) {
            return NextResponse.json({ error: "Password must be at least 8 characters." }, { status: 400 });
        }

        // Sign-in looks accounts up by email alone, so one email = one account.
        const existingUser = await prisma.user.findFirst({ where: { email: normalizedEmail }, select: { id: true } });
        if (existingUser) {
            return NextResponse.json(
                { error: "An account with this email already exists. Please sign in instead." },
                { status: 409 }
            );
        }
        const slugTaken = await prisma.tenant.findUnique({ where: { slug }, select: { id: true } });
        if (slugTaken) {
            return NextResponse.json(
                { error: "That store link is already taken. Please choose another." },
                { status: 409 }
            );
        }

        const region = COUNTRIES[country] || COUNTRIES[DEFAULT_COUNTRY];
        const theme = selectedTheme ? await ensureBuiltinTheme(selectedTheme) : await ensureBuiltinTheme("starter");
        const hashedPassword = await bcrypt.hash(password, 10);
        const userCategories: string[] = Array.isArray(categories)
            ? categories.map((c: unknown) => String(c).trim()).filter(Boolean)
            : [];
        // Niche themes can start the store with a few sample products.
        const sampleCatalog = addSampleProducts ? getBuiltinTheme(theme?.slug || "")?.sampleCatalog : undefined;
        const categoryNames: string[] = Array.from(new Set([...userCategories, ...(sampleCatalog?.categories || [])]));

        // Create the store, its admin and its theme together, so a failure never
        // leaves a store without an owner.
        const tenant = await prisma.$transaction(async (tx) => {
            const created = await tx.tenant.create({
                data: {
                    name,
                    slug,
                    businessType: businessType || null,
                    country: region.name,
                    currency: region.currency,
                    timezone: region.timezone,
                    language: language || "en",
                    email: normalizedEmail,
                    phone: typeof phone === "string" && phone.trim() ? phone.trim() : null,
                    // The store's Instagram, shown in its header, footer and photo grid.
                    website: instagramUrl(instagram),
                    activeThemeId: theme?.id || null,
                    ...(categoryNames.length > 0
                        ? {
                            categories: {
                                create: categoryNames.map((categoryName, index) => ({
                                    name: categoryName,
                                    slug: slugify(categoryName) || `category-${index + 1}`,
                                    displayOrder: index,
                                    isActive: true,
                                    isFeatured: index < 3,
                                })),
                            },
                        }
                        : {}),
                },
            });

            await tx.user.create({
                data: {
                    tenantId: created.id,
                    email: normalizedEmail,
                    password: hashedPassword,
                    name: "Admin",
                    role: "TENANT_ADMIN",
                    status: "active",
                },
            });

            if (theme) {
                await tx.tenantTheme.create({
                    data: { tenantId: created.id, themeId: theme.id, isActive: true },
                });
            }

            if (sampleCatalog) {
                const cats = await tx.category.findMany({ where: { tenantId: created.id }, select: { id: true, name: true } });
                for (const [index, product] of sampleCatalog.products.entries()) {
                    const category = cats.find((c) => c.name === product.category) || cats[0];
                    if (!category) break;
                    await tx.product.create({
                        data: {
                            tenantId: created.id,
                            categoryId: category.id,
                            name: product.name,
                            slug: slugify(product.name) || `sample-${index + 1}`,
                            description: product.description,
                            shortDesc: product.description,
                            price: product.price,
                            status: "published",
                            isActive: true,
                            isFeatured: true,
                            trackInventory: false, // made to order
                        },
                    });
                }
            }

            return created;
        });

        return NextResponse.json({
            success: true,
            tenant: { id: tenant.id, slug: tenant.slug, name: tenant.name },
            message: "Store created successfully!",
        });
    } catch (error: any) {
        console.error("Error creating tenant:", error);

        if (error.code === "P2002") {
            return NextResponse.json(
                { error: "That store link or email is already in use. Please choose another." },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { error: "We could not create your store. Please try again." },
            { status: 500 }
        );
    }
}
