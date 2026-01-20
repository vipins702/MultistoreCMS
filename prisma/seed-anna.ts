import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding Anna Beauty Parlour data...");

    // Find Anna Beauty Parlour tenant
    const tenant = await prisma.tenant.findFirst({
        where: {
            OR: [
                { name: { contains: "Anna" } },
                { slug: { contains: "anna" } },
            ],
        },
    });

    if (!tenant) {
        console.log("❌ Anna Beauty Parlour not found. Please create the store first via onboarding.");
        return;
    }

    console.log(`✅ Found tenant: ${tenant.name} (${tenant.id})`);

    // Create categories
    const categories = [
        { name: "Hair Care", slug: "hair-care", icon: "💇", description: "Professional hair treatments and styling" },
        { name: "Skin Care", slug: "skin-care", icon: "✨", description: "Facial treatments and skin care products" },
        { name: "Makeup", slug: "makeup", icon: "💄", description: "Makeup services and cosmetics" },
        { name: "Nail Care", slug: "nail-care", icon: "💅", description: "Manicure, pedicure, and nail art" },
        { name: "Spa & Massage", slug: "spa-massage", icon: "🧖", description: "Relaxing spa treatments and massages" },
        { name: "Bridal Services", slug: "bridal-services", icon: "👰", description: "Complete bridal makeup and styling packages" },
    ];

    console.log("📁 Creating categories...");
    const createdCategories: any = {};

    for (const cat of categories) {
        const category = await prisma.category.upsert({
            where: {
                tenantId_slug: {
                    tenantId: tenant.id,
                    slug: cat.slug,
                },
            },
            update: cat,
            create: {
                ...cat,
                tenantId: tenant.id,
                isActive: true,
                isFeatured: true,
                displayOrder: categories.indexOf(cat),
            },
        });
        createdCategories[cat.slug] = category;
        console.log(`  ✅ ${cat.name}`);
    }

    // Create products/services
    const products = [
        // Hair Care
        {
            name: "Hair Cut & Styling",
            description: "Professional haircut with styling and blow dry",
            price: 35.00,
            comparePrice: 50.00,
            categorySlug: "hair-care",
            stock: 100,
            images: ["💇‍♀️", "✂️"],
            isFeatured: true,
        },
        {
            name: "Hair Coloring",
            description: "Full hair coloring with premium products",
            price: 85.00,
            comparePrice: 120.00,
            categorySlug: "hair-care",
            stock: 100,
            images: ["🎨", "💇"],
            isFeatured: true,
        },
        {
            name: "Hair Spa Treatment",
            description: "Deep conditioning hair spa with massage",
            price: 45.00,
            categorySlug: "hair-care",
            stock: 100,
            images: ["🧴", "💆"],
        },
        {
            name: "Keratin Treatment",
            description: "Smoothing keratin treatment for frizz-free hair",
            price: 150.00,
            comparePrice: 200.00,
            categorySlug: "hair-care",
            stock: 50,
            images: ["✨", "💇‍♀️"],
        },

        // Skin Care
        {
            name: "Classic Facial",
            description: "Deep cleansing facial with extraction and mask",
            price: 55.00,
            comparePrice: 75.00,
            categorySlug: "skin-care",
            stock: 100,
            images: ["🧖‍♀️", "✨"],
            isFeatured: true,
        },
        {
            name: "Gold Facial",
            description: "Luxury gold facial for radiant skin",
            price: 95.00,
            comparePrice: 130.00,
            categorySlug: "skin-care",
            stock: 50,
            images: ["👑", "✨"],
            isFeatured: true,
        },
        {
            name: "Anti-Aging Treatment",
            description: "Advanced anti-aging facial with serum",
            price: 120.00,
            categorySlug: "skin-care",
            stock: 50,
            images: ["🌟", "💎"],
        },
        {
            name: "Acne Treatment",
            description: "Specialized treatment for acne-prone skin",
            price: 65.00,
            categorySlug: "skin-care",
            stock: 100,
            images: ["🧴", "✨"],
        },

        // Makeup
        {
            name: "Party Makeup",
            description: "Glamorous makeup for parties and events",
            price: 75.00,
            comparePrice: 100.00,
            categorySlug: "makeup",
            stock: 100,
            images: ["💄", "✨"],
            isFeatured: true,
        },
        {
            name: "Bridal Makeup",
            description: "Complete bridal makeup with trial",
            price: 250.00,
            comparePrice: 350.00,
            categorySlug: "makeup",
            stock: 50,
            images: ["👰", "💄"],
            isFeatured: true,
        },
        {
            name: "Airbrush Makeup",
            description: "Flawless airbrush makeup for special occasions",
            price: 95.00,
            categorySlug: "makeup",
            stock: 100,
            images: ["🎨", "💄"],
        },
        {
            name: "HD Makeup",
            description: "High-definition makeup perfect for photography",
            price: 85.00,
            categorySlug: "makeup",
            stock: 100,
            images: ["📸", "💄"],
        },

        // Nail Care
        {
            name: "Classic Manicure",
            description: "Traditional manicure with polish",
            price: 25.00,
            comparePrice: 35.00,
            categorySlug: "nail-care",
            stock: 100,
            images: ["💅", "✨"],
        },
        {
            name: "Gel Manicure",
            description: "Long-lasting gel manicure",
            price: 40.00,
            comparePrice: 55.00,
            categorySlug: "nail-care",
            stock: 100,
            images: ["💅", "💎"],
            isFeatured: true,
        },
        {
            name: "Pedicure Spa",
            description: "Relaxing pedicure with foot massage",
            price: 35.00,
            categorySlug: "nail-care",
            stock: 100,
            images: ["🦶", "✨"],
        },
        {
            name: "Nail Art",
            description: "Creative nail art designs",
            price: 45.00,
            categorySlug: "nail-care",
            stock: 100,
            images: ["🎨", "💅"],
        },

        // Spa & Massage
        {
            name: "Full Body Massage",
            description: "Relaxing full body massage (60 min)",
            price: 80.00,
            comparePrice: 110.00,
            categorySlug: "spa-massage",
            stock: 50,
            images: ["💆‍♀️", "🧖"],
            isFeatured: true,
        },
        {
            name: "Aromatherapy Massage",
            description: "Therapeutic massage with essential oils",
            price: 95.00,
            categorySlug: "spa-massage",
            stock: 50,
            images: ["🌸", "💆"],
        },
        {
            name: "Hot Stone Massage",
            description: "Deep tissue massage with heated stones",
            price: 110.00,
            categorySlug: "spa-massage",
            stock: 30,
            images: ["🔥", "💆‍♀️"],
        },
        {
            name: "Body Scrub & Wrap",
            description: "Exfoliating body scrub with nourishing wrap",
            price: 75.00,
            categorySlug: "spa-massage",
            stock: 50,
            images: ["🧴", "✨"],
        },

        // Bridal Services
        {
            name: "Bridal Package - Basic",
            description: "Bridal makeup + hair styling + draping",
            price: 350.00,
            comparePrice: 500.00,
            categorySlug: "bridal-services",
            stock: 20,
            images: ["👰", "💄"],
            isFeatured: true,
        },
        {
            name: "Bridal Package - Premium",
            description: "Complete bridal package with pre-bridal treatments",
            price: 650.00,
            comparePrice: 900.00,
            categorySlug: "bridal-services",
            stock: 10,
            images: ["👑", "👰"],
            isFeatured: true,
        },
        {
            name: "Pre-Bridal Package",
            description: "6 sessions of facials, hair spa, and body treatments",
            price: 450.00,
            categorySlug: "bridal-services",
            stock: 15,
            images: ["✨", "💎"],
        },
        {
            name: "Engagement Makeup",
            description: "Special makeup for engagement ceremony",
            price: 150.00,
            categorySlug: "bridal-services",
            stock: 30,
            images: ["💍", "💄"],
        },
    ];

    console.log("📦 Creating products/services...");

    for (const prod of products) {
        const category = createdCategories[prod.categorySlug];

        await prisma.product.create({
            data: {
                name: prod.name,
                slug: prod.name.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, ''),
                description: prod.description,
                price: prod.price,
                comparePrice: prod.comparePrice || null,
                categoryId: category.id,
                tenantId: tenant.id,
                stock: prod.stock,
                sku: `ANNA-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                isFeatured: prod.isFeatured || false,
                isActive: true,
                status: "published",
                images: {
                    create: prod.images.map((emoji, index) => ({
                        url: emoji,
                        alt: prod.name,
                        isPrimary: index === 0,
                        displayOrder: index,
                    })),
                },
            },
        });
        console.log(`  ✅ ${prod.name} - $${prod.price}`);
    }

    console.log("\n🎉 Seeding completed!");
    console.log(`📊 Summary:`);
    console.log(`   - Store: ${tenant.name}`);
    console.log(`   - Categories: ${categories.length}`);
    console.log(`   - Products/Services: ${products.length}`);
}

main()
    .catch((e) => {
        console.error("❌ Error:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
