import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            storeName,
            storeSlug,
            businessType,
            taxId,
            industry,
            country,
            currency,
            language,
            timezone,
            addressLine1,
            addressLine2,
            city,
            state,
            zipCode,
            email,
            phone,
            website,
            customDomain,
            selectedTheme,
            categories,
            logo,
            businessHours,
            password,
        } = body;

        // Validate required fields
        if (!storeName || !storeSlug || !email || !password) {
            return NextResponse.json(
                { error: "Store name, slug, email, and password are required" },
                { status: 400 }
            );
        }

        // Create tenant with all business information
        const tenant = await prisma.tenant.create({
            data: {
                name: storeName,
                slug: storeSlug,
                domain: customDomain || null,
                logo: logo || null,

                // Business Information
                businessType: businessType || null,
                taxId: taxId || null,

                // Location & Regional Settings
                country: country || "United States",
                currency: currency || "USD",
                language: language || "en",
                timezone: timezone || "UTC",

                // Business Address
                addressLine1: addressLine1 || null,
                addressLine2: addressLine2 || null,
                city: city || null,
                state: state || null,
                zipCode: zipCode || null,

                // Contact Information
                email: email || null,
                phone: phone || null,
                website: website || null,

                // Business Hours
                businessHours: businessHours || null,

                // Theme
                activeThemeId: selectedTheme || null,

                // Create default categories only if provided
                ...(categories && categories.length > 0
                    ? {
                        categories: {
                            create: categories.map((categoryName: string, index: number) => ({
                                name: categoryName,
                                slug: categoryName.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                                displayOrder: index,
                                isActive: true,
                                isFeatured: index < 3,
                            })),
                        },
                    }
                    : {}),
            },
        });

        console.log(`✅ Tenant created: ${tenant.slug} (${tenant.id})`);

        // 2. Create the Admin User
        if (password && email) {
            const hashedPassword = await bcrypt.hash(password, 10);
            await prisma.user.create({
                data: {
                    tenantId: tenant.id,
                    email: email,
                    password: hashedPassword,
                    name: "Admin",
                    role: "TENANT_ADMIN",
                    status: "active"
                }
            });
            console.log(`✅ Admin user created for: ${email}`);
        }

        // ✅ Create TenantTheme relationship if theme was selected
        if (selectedTheme) {
            try {
                // Find theme by slug if selectedTheme is a slug (case in frontend)
                const themeRecord = await prisma.theme.findUnique({
                    where: { slug: selectedTheme }
                });

                if (themeRecord) {
                    await prisma.tenantTheme.create({
                        data: {
                            tenantId: tenant.id,
                            themeId: themeRecord.id,
                            isActive: true,
                        },
                    });
                    console.log(`✅ Created TenantTheme relationship for theme: ${themeRecord.slug}`);
                } else {
                    console.warn(`⚠️ Theme not found in DB: ${selectedTheme}`);
                }

                // ✅ Auto-initialize default 'Home' page
                await prisma.page.create({
                    data: {
                        tenantId: tenant.id,
                        title: "Home",
                        slug: "home",
                        isActive: true,
                        content: JSON.stringify({
                            sections: [
                                {
                                    id: `hero-${Date.now()}`,
                                    type: "hero",
                                    enabled: true,
                                    settings: {
                                        slides: [{
                                            title: `Welcome to ${tenant.name}`,
                                            subtitle: "Experience premium commerce redefined.",
                                            image: ""
                                        }]
                                    }
                                }
                            ]
                        })
                    }
                });
                console.log(`✅ Initialized default Home page for tenant: ${tenant.id}`);

            } catch (error) {
                console.error("Warning: Could not initialize tenant resources:", error);
                // Don't fail the whole request
            }
        }

        return NextResponse.json({
            success: true,
            tenant,
            message: "Store created successfully!",
        });
    } catch (error: any) {
        console.error("Error creating tenant:", error);

        // Handle unique constraint violations
        if (error.code === "P2002") {
            return NextResponse.json(
                { error: "Store slug or domain already exists. Please choose a different name." },
                { status: 400 }
            );
        }

        // Handle other Prisma errors
        if (error.code) {
            return NextResponse.json(
                { error: `Database error: ${error.message}` },
                { status: 500 }
            );
        }

        return NextResponse.json(
            { error: error.message || "Failed to create store" },
            { status: 500 }
        );
    }
}
