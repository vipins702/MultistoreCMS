const { PrismaClient } = require("@prisma/client");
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
        console.log("❌ Anna Beauty Parlour not found.");
        return;
    }

    console.log(`✅ Found: ${tenant.name}`);

    // Categories
    const categories = [
        { name: "Hair Care", slug: "hair-care", icon: "💇", description: "Professional hair treatments" },
        { name: "Skin Care", slug: "skin-care", icon: "✨", description: "Facial treatments" },
        { name: "Makeup", slug: "makeup", icon: "💄", description: "Makeup services" },
        { name: "Nail Care", slug: "nail-care", icon: "💅", description: "Manicure & pedicure" },
        { name: "Spa & Massage", slug: "spa-massage", icon: "🧖", description: "Spa treatments" },
        { name: "Bridal Services", slug: "bridal-services", icon: "👰", description: "Bridal packages" },
    ];

    console.log("📁 Creating categories...");
    const cats = {};

    for (let i = 0; i < categories.length; i++) {
        const cat = categories[i];
        const existing = await prisma.category.findFirst({
            where: { tenantId: tenant.id, slug: cat.slug },
        });

        if (existing) {
            cats[cat.slug] = existing;
            console.log(`  ⏭️  ${cat.name} (exists)`);
        } else {
            const created = await prisma.category.create({
                data: {
                    ...cat,
                    tenantId: tenant.id,
                    isActive: true,
                    isFeatured: true,
                    displayOrder: i,
                },
            });
            cats[cat.slug] = created;
            console.log(`  ✅ ${cat.name}`);
        }
    }

    // Products
    const products = [
        { name: "Hair Cut & Styling", desc: "Professional haircut with styling", price: 35, compare: 50, cat: "hair-care", imgs: ["💇", "✂"], featured: true },
        { name: "Hair Coloring", desc: "Full hair coloring", price: 85, compare: 120, cat: "hair-care", imgs: ["🎨", "💇"], featured: true },
        { name: "Hair Spa Treatment", desc: "Deep conditioning spa", price: 45, cat: "hair-care", imgs: ["🧴", "💆"] },
        { name: "Keratin Treatment", desc: "Smoothing treatment", price: 150, compare: 200, cat: "hair-care", imgs: ["✨", "💇"] },

        { name: "Classic Facial", desc: "Deep cleansing facial", price: 55, compare: 75, cat: "skin-care", imgs: ["🧖", "✨"], featured: true },
        { name: "Gold Facial", desc: "Luxury gold facial", price: 95, compare: 130, cat: "skin-care", imgs: ["👑", "✨"], featured: true },
        { name: "Anti-Aging Treatment", desc: "Advanced anti-aging", price: 120, cat: "skin-care", imgs: ["🌟", "💎"] },
        { name: "Acne Treatment", desc: "Acne-prone skin treatment", price: 65, cat: "skin-care", imgs: ["🧴", "✨"] },

        { name: "Party Makeup", desc: "Glamorous party makeup", price: 75, compare: 100, cat: "makeup", imgs: ["💄", "✨"], featured: true },
        { name: "Bridal Makeup", desc: "Complete bridal makeup", price: 250, compare: 350, cat: "makeup", imgs: ["👰", "💄"], featured: true },
        { name: "Airbrush Makeup", desc: "Flawless airbrush", price: 95, cat: "makeup", imgs: ["🎨", "💄"] },
        { name: "HD Makeup", desc: "HD makeup for photography", price: 85, cat: "makeup", imgs: ["📸", "💄"] },

        { name: "Classic Manicure", desc: "Traditional manicure", price: 25, compare: 35, cat: "nail-care", imgs: ["💅", "✨"] },
        { name: "Gel Manicure", desc: "Long-lasting gel", price: 40, compare: 55, cat: "nail-care", imgs: ["💅", "💎"], featured: true },
        { name: "Pedicure Spa", desc: "Relaxing pedicure", price: 35, cat: "nail-care", imgs: ["🦶", "✨"] },
        { name: "Nail Art", desc: "Creative nail designs", price: 45, cat: "nail-care", imgs: ["🎨", "💅"] },

        { name: "Full Body Massage", desc: "60 min massage", price: 80, compare: 110, cat: "spa-massage", imgs: ["💆", "🧖"], featured: true },
        { name: "Aromatherapy Massage", desc: "Massage with oils", price: 95, cat: "spa-massage", imgs: ["🌸", "💆"] },
        { name: "Hot Stone Massage", desc: "Deep tissue massage", price: 110, cat: "spa-massage", imgs: ["🔥", "💆"] },
        { name: "Body Scrub & Wrap", desc: "Exfoliating scrub", price: 75, cat: "spa-massage", imgs: ["🧴", "✨"] },

        { name: "Bridal Package - Basic", desc: "Makeup + hair + draping", price: 350, compare: 500, cat: "bridal-services", imgs: ["👰", "💄"], featured: true },
        { name: "Bridal Package - Premium", desc: "Complete bridal package", price: 650, compare: 900, cat: "bridal-services", imgs: ["👑", "👰"], featured: true },
        { name: "Pre-Bridal Package", desc: "6 sessions package", price: 450, cat: "bridal-services", imgs: ["✨", "💎"] },
        { name: "Engagement Makeup", desc: "Engagement ceremony makeup", price: 150, cat: "bridal-services", imgs: ["💍", "💄"] },
    ];

    console.log("📦 Creating products...");

    for (const p of products) {
        await prisma.product.create({
            data: {
                name: p.name,
                description: p.desc,
                price: p.price,
                comparePrice: p.compare || null,
                categoryId: cats[p.cat].id,
                tenantId: tenant.id,
                stock: 100,
                sku: `ANNA-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
                isFeatured: p.featured || false,
                isActive: true,
                status: "published",
                images: {
                    create: p.imgs.map((emoji, i) => ({
                        url: emoji,
                        alt: p.name,
                        isPrimary: i === 0,
                        displayOrder: i,
                    })),
                },
            },
        });
        console.log(`  ✅ ${p.name} - $${p.price}`);
    }

    console.log("\n🎉 Done!");
    console.log(`   - Categories: ${categories.length}`);
    console.log(`   - Products: ${products.length}`);
}

main()
    .catch((e) => {
        console.error("❌ Error:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
