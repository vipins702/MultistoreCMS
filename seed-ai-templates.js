const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding AI Templates & Styles...");

    // 1. Prompt Templates (Now with Visuals!)
    const templates = [
        {
            name: "Luxury Studio",
            description: "High-end jewelry and cosmetics photography style with soft lighting.",
            coverImage: "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&q=80",
            promptText: "Professional studio photography, solid neutral background, softbox lighting, 8k resolution, highly detailed texture, luxury aesthetic, product centered.",
            category: "product-view"
        },
        {
            name: "Dark Mode Elegance",
            description: "Sleek, dark, and dramatic lighting for premium tech or men's products.",
            coverImage: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=800&q=80",
            promptText: "Dark moody atmosphere, cinematic lighting, black silk background, rim lighting, sleek, modern, premium product shot, 8k.",
            category: "product-view"
        },
        {
            name: "Sunlit Lifestyle",
            description: "Natural sunlight, perfect for skincare and wellness.",
            coverImage: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&q=80",
            promptText: "Natural sunlight, morning golden hour, organic textures, wooden table surface, soft shadows, lifestyle product photography, fresh and airy.",
            category: "lifestyle"
        },
        {
            name: "Neon Cyberpunk",
            description: "Futuristic neon lights, great for gaming and electronics.",
            coverImage: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80",
            promptText: "Cyberpunk aesthetic, neon blue and pink lighting, futuristic city reflection, wet surface, high contrast, dramatic shadows, tech product.",
            category: "creative"
        }
    ];

    for (const t of templates) {
        // Upsert based on name to avoid duplicates
        const existing = await prisma.aIPromptTemplate.findFirst({ where: { name: t.name } });
        if (!existing) {
            await prisma.aIPromptTemplate.create({ data: t });
            console.log(`+ Added Template: ${t.name}`);
        } else {
            await prisma.aIPromptTemplate.update({
                where: { id: existing.id },
                data: t
            });
            console.log(`~ Updated Template: ${t.name}`);
        }
    }

    // 2. Style Reference Images (Gallery)
    const styles = [
        {
            name: "White Podium",
            imageUrl: "https://images.unsplash.com/photo-1534723328310-e82dad3ee43f?w=800&q=80",
            category: "background"
        },
        {
            name: "Luxury Silk",
            imageUrl: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&q=80",
            category: "background"
        },
        {
            name: "Tropical Leaf",
            imageUrl: "https://images.unsplash.com/photo-1505330622279-bf7d7fc918f4?w=800&q=80",
            category: "element"
        }
    ];

    for (const s of styles) {
        const existing = await prisma.aIStyleReference.findFirst({ where: { name: s.name } });
        if (!existing) {
            await prisma.aIStyleReference.create({ data: s });
            console.log(`+ Added Style: ${s.name}`);
        }
    }

    console.log("✅ Seeding complete!");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
