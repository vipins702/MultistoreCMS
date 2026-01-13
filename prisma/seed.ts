import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding themes...");

    const themes = [
        // E-COMMERCE THEMES
        {
            name: "Grocery Fresh",
            slug: "grocery-fresh",
            description: "Perfect for grocery stores and fresh food markets",
            category: "grocery",
            thumbnail: "🛒",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#61B482",
                    secondary: "#4CAF50",
                    accent: "#8BC34A",
                    background: "#F8FAF9",
                    text: "#253F4E",
                },
                fonts: {
                    heading: "Poppins",
                    body: "Inter",
                },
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
                colors: {
                    primary: "#E91E63",
                    secondary: "#9C27B0",
                    accent: "#FF4081",
                    background: "#FFF5F8",
                    text: "#2C2C2C",
                },
                fonts: {
                    heading: "Playfair Display",
                    body: "Lato",
                },
                layout: "masonry",
                style: "elegant-luxury",
            }),
        },
        {
            name: "Tech Store",
            slug: "tech-store",
            description: "Modern theme for electronics and gadgets",
            category: "electronics",
            thumbnail: "💻",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#2196F3",
                    secondary: "#1976D2",
                    accent: "#00BCD4",
                    background: "#F5F7FA",
                    text: "#1A1A1A",
                },
                fonts: {
                    heading: "Roboto",
                    body: "Open Sans",
                },
                layout: "grid",
                style: "tech-modern",
            }),
        },
        {
            name: "Home & Living",
            slug: "home-living",
            description: "Warm theme for furniture and home decor",
            category: "furniture",
            thumbnail: "🛋️",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#D4A574",
                    secondary: "#8B6F47",
                    accent: "#F4E4C1",
                    background: "#FAF8F5",
                    text: "#3E3E3E",
                },
                fonts: {
                    heading: "Merriweather",
                    body: "Nunito",
                },
                layout: "showcase",
                style: "warm-cozy",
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
                colors: {
                    primary: "#FF6B9D",
                    secondary: "#C44569",
                    accent: "#FFB6C1",
                    background: "#FFF9FB",
                    text: "#2D2D2D",
                },
                fonts: {
                    heading: "Montserrat",
                    body: "Raleway",
                },
                layout: "elegant",
                style: "beauty-soft",
            }),
        },
        {
            name: "Sports & Fitness",
            slug: "sports-fitness",
            description: "Dynamic theme for sports and fitness stores",
            category: "sports",
            thumbnail: "⚽",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#FF5722",
                    secondary: "#E64A19",
                    accent: "#FF9800",
                    background: "#F7F7F7",
                    text: "#212121",
                },
                fonts: {
                    heading: "Oswald",
                    body: "Roboto",
                },
                layout: "dynamic",
                style: "energetic-bold",
            }),
        },

        // SERVICE THEMES
        {
            name: "Plumber Pro",
            slug: "plumber-pro",
            description: "Professional theme for plumbing services",
            category: "plumbing",
            thumbnail: "🔧",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#1E88E5",
                    secondary: "#1565C0",
                    accent: "#42A5F5",
                    background: "#F5F9FC",
                    text: "#263238",
                },
                fonts: {
                    heading: "Roboto Condensed",
                    body: "Open Sans",
                },
                layout: "service-booking",
                style: "professional-trust",
                features: ["booking", "emergency-call", "service-areas"],
            }),
        },
        {
            name: "Electrician Expert",
            slug: "electrician-expert",
            description: "Reliable theme for electrical services",
            category: "electrical",
            thumbnail: "⚡",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#FFA000",
                    secondary: "#F57C00",
                    accent: "#FFB300",
                    background: "#FFFBF5",
                    text: "#424242",
                },
                fonts: {
                    heading: "Roboto",
                    body: "Noto Sans",
                },
                layout: "service-booking",
                style: "safety-professional",
                features: ["emergency-service", "certified-badge", "24-7-support"],
            }),
        },
        {
            name: "Handyman Services",
            slug: "handyman-services",
            description: "Versatile theme for handyman and repair services",
            category: "handyman",
            thumbnail: "🔨",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#4CAF50",
                    secondary: "#388E3C",
                    accent: "#66BB6A",
                    background: "#F1F8F4",
                    text: "#1B5E20",
                },
                fonts: {
                    heading: "Ubuntu",
                    body: "Lato",
                },
                layout: "service-portfolio",
                style: "reliable-friendly",
                features: ["service-list", "before-after", "testimonials"],
            }),
        },
        {
            name: "Cleaning Services",
            slug: "cleaning-services",
            description: "Fresh theme for cleaning and maintenance",
            category: "cleaning",
            thumbnail: "🧹",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#00BCD4",
                    secondary: "#0097A7",
                    accent: "#26C6DA",
                    background: "#F0FBFC",
                    text: "#006064",
                },
                fonts: {
                    heading: "Poppins",
                    body: "Roboto",
                },
                layout: "service-packages",
                style: "clean-fresh",
                features: ["package-pricing", "recurring-booking", "eco-friendly-badge"],
            }),
        },
        {
            name: "HVAC Specialist",
            slug: "hvac-specialist",
            description: "Professional theme for heating and cooling services",
            category: "hvac",
            thumbnail: "❄️",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#607D8B",
                    secondary: "#455A64",
                    accent: "#78909C",
                    background: "#F5F7F8",
                    text: "#263238",
                },
                fonts: {
                    heading: "Roboto",
                    body: "Open Sans",
                },
                layout: "service-booking",
                style: "technical-professional",
                features: ["seasonal-offers", "maintenance-plans", "energy-calculator"],
            }),
        },
        {
            name: "Landscaping & Gardening",
            slug: "landscaping-gardening",
            description: "Natural theme for landscaping services",
            category: "landscaping",
            thumbnail: "🌿",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#689F38",
                    secondary: "#558B2F",
                    accent: "#8BC34A",
                    background: "#F7FBF4",
                    text: "#33691E",
                },
                fonts: {
                    heading: "Merriweather",
                    body: "Lato",
                },
                layout: "portfolio-showcase",
                style: "natural-organic",
                features: ["project-gallery", "seasonal-services", "consultation-booking"],
            }),
        },
        {
            name: "Pest Control",
            slug: "pest-control",
            description: "Trustworthy theme for pest control services",
            category: "pest-control",
            thumbnail: "🐛",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#7B1FA2",
                    secondary: "#6A1B9A",
                    accent: "#9C27B0",
                    background: "#F9F5FB",
                    text: "#4A148C",
                },
                fonts: {
                    heading: "Roboto",
                    body: "Open Sans",
                },
                layout: "service-booking",
                style: "safe-effective",
                features: ["pest-identifier", "treatment-plans", "guarantee-badge"],
            }),
        },
        {
            name: "Roofing Services",
            slug: "roofing-services",
            description: "Strong theme for roofing contractors",
            category: "roofing",
            thumbnail: "🏠",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#D32F2F",
                    secondary: "#C62828",
                    accent: "#EF5350",
                    background: "#FFF5F5",
                    text: "#B71C1C",
                },
                fonts: {
                    heading: "Roboto Condensed",
                    body: "Roboto",
                },
                layout: "service-portfolio",
                style: "strong-reliable",
                features: ["free-inspection", "warranty-info", "material-options"],
            }),
        },
        {
            name: "Moving Services",
            slug: "moving-services",
            description: "Efficient theme for moving and relocation",
            category: "moving",
            thumbnail: "📦",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#FF6F00",
                    secondary: "#E65100",
                    accent: "#FF9800",
                    background: "#FFF8F0",
                    text: "#E65100",
                },
                fonts: {
                    heading: "Ubuntu",
                    body: "Roboto",
                },
                layout: "service-booking",
                style: "efficient-reliable",
                features: ["quote-calculator", "packing-services", "insurance-options"],
            }),
        },
        {
            name: "Auto Repair",
            slug: "auto-repair",
            description: "Professional theme for auto repair shops",
            category: "auto-repair",
            thumbnail: "🚗",
            isPremium: false,
            configJson: JSON.stringify({
                colors: {
                    primary: "#212121",
                    secondary: "#424242",
                    accent: "#FF5722",
                    background: "#FAFAFA",
                    text: "#212121",
                },
                fonts: {
                    heading: "Roboto",
                    body: "Open Sans",
                },
                layout: "service-booking",
                style: "automotive-professional",
                features: ["appointment-booking", "service-history", "parts-catalog"],
            }),
        },
    ];

    console.log("📦 Creating themes...");

    for (const theme of themes) {
        await prisma.theme.upsert({
            where: { slug: theme.slug },
            update: theme,
            create: theme,
        });
        console.log(`✅ Created theme: ${theme.name}`);
    }

    console.log(`\n🎉 Seeding completed!`);
    console.log(`📊 Created ${themes.length} themes`);
    console.log(`   - ${themes.filter(t => ['grocery', 'fashion', 'electronics', 'furniture', 'beauty', 'sports'].includes(t.category)).length} E-commerce themes`);
    console.log(`   - ${themes.filter(t => !['grocery', 'fashion', 'electronics', 'furniture', 'beauty', 'sports'].includes(t.category)).length} Service themes`);
}

main()
    .catch((e) => {
        console.error("❌ Error seeding database:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
