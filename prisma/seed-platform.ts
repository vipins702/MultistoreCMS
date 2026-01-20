import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Starting Platform Seed...");

    // 1. Create Themes
    const themes = [
        {
            name: "Grocery Fresh",
            slug: "grocery-fresh",
            description: "Perfect for grocery stores and fresh food markets",
            category: "grocery",
            thumbnail: "🛒",
            isPremium: false,
            configJson: JSON.stringify({
                colors: { primary: "#61B482", secondary: "#4CAF50", accent: "#8BC34A", background: "#F8FAF9", text: "#253F4E" },
                fonts: { heading: "Poppins", body: "Inter" },
                layout: "grid",
                style: "modern-clean",
            }),
        },
        {
            name: "Fashion Boutique",
            slug: "fashion-boutique",
            description: "Elegant theme for fashion and apparel stores",
            category: "fashion",
            thumbnail: "👗",
            isPremium: false,
            configJson: JSON.stringify({
                colors: { primary: "#E91E63", secondary: "#9C27B0", accent: "#FF4081", background: "#FFF5F8", text: "#2C2C2C" },
                fonts: { heading: "Playfair Display", body: "Lato" },
                layout: "masonry",
                style: "elegant-luxury",
            }),
        },
        {
            name: "Beauty & Wellness",
            slug: "beauty-wellness",
            description: "Elegant theme for beauty and cosmetics",
            category: "beauty",
            thumbnail: "💄",
            isPremium: false,
            configJson: JSON.stringify({
                colors: { primary: "#FF6B9D", secondary: "#C44569", accent: "#FFB6C1", background: "#FFF9FB", text: "#2D2D2D" },
                fonts: { heading: "Montserrat", body: "Raleway" },
                layout: "elegant",
                style: "beauty-soft",
            }),
        },
    ];

    console.log("📦 Upserting themes...");
    for (const theme of themes) {
        await prisma.theme.upsert({
            where: { slug: theme.slug },
            update: theme,
            create: theme,
        });
    }

    // 2. Create Default Tenant
    console.log("🏢 Creating default tenant...");
    const tenant = await prisma.tenant.upsert({
        where: { slug: "anna-beauty" },
        update: {},
        create: {
            name: "Anna Beauty Parlour",
            slug: "anna-beauty",
            email: "contact@annabeauty.com",
            plan: "pro",
            isActive: true,
            primaryColor: "#FF6B9D",
            adminTheme: "obsidian",
            currency: "USD",
        },
    });

    // 3. Create Super Admin Users
    console.log("👥 Creating admin users...");
    const admins = [
        {
            email: "admin@example.com",
            password: "password123",
            name: "Default Admin",
        },
        {
            email: "vipins702@gmail.com",
            password: "Lumina@2024",
            name: "Vipin",
        }
    ];

    for (const admin of admins) {
        const hashedPassword = await bcrypt.hash(admin.password, 10);
        await prisma.user.upsert({
            where: {
                tenantId_email: {
                    tenantId: tenant.id,
                    email: admin.email
                }
            },
            update: {
                password: hashedPassword,
                role: "SUPER_ADMIN",
                status: "active"
            },
            create: {
                email: admin.email,
                password: hashedPassword,
                name: admin.name,
                role: "SUPER_ADMIN",
                status: "active",
                tenantId: tenant.id
            },
        });
    }

    console.log("🎉 Platform seed completed successfully!");
}

main()
    .catch((e) => {
        console.error("❌ Error during seeding:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
