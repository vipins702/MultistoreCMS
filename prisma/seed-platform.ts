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
        {
            name: "Equinox Healthcare",
            slug: "equinox-healthcare",
            description: "Trusted medical disposables and healthcare theme",
            category: "healthcare",
            thumbnail: "🏥",
            isPremium: true,
            configJson: JSON.stringify({
                colors: {
                    primary: "#0066B3",
                    secondary: "#00A6A6",
                    accent: "#00B894",
                    dark: "#003D6B",
                    light: "#E8F4FC",
                    background: "#FFFFFF",
                    text: "#1A1A1A"
                },
                fonts: { heading: "Plus Jakarta Sans", body: "Inter" },
                layout: "healthcare-portal",
                style: "professional-trust",
                sections: [
                    {
                        id: "top-bar-1",
                        type: "top-bar",
                        enabled: true,
                        settings: {
                            phone: "+91 98765 43210",
                            email: "info@equinoxhealthcare.com",
                            exportText: "Exporting to 25+ Countries",
                            socialLinks: [
                                { platform: "linkedin-in", url: "#" },
                                { platform: "twitter", url: "#" },
                                { platform: "facebook-f", url: "#" }
                            ]
                        }
                    },
                    {
                        id: "header-1",
                        type: "healthcare-header",
                        enabled: true,
                        settings: {
                            logoText: "Equinox Healthcare",
                            logoSubtext: "Pvt. Ltd.",
                            showLogin: true,
                            navLinks: [
                                { label: "Home", href: "#" },
                                { label: "Products", href: "#products", hasDropdown: true },
                                { label: "Solutions", href: "#solutions" },
                                { label: "About Us", href: "#about" },
                                { label: "Quality", href: "#quality" },
                                { label: "Contact", href: "#contact" }
                            ],
                            ctaButton: { text: "Get Quote", href: "#solutions" }
                        }
                    },
                    {
                        id: "hero-1",
                        type: "hero-banner",
                        enabled: true,
                        settings: {
                            badge: "ISO 13485 Certified | WHO-GMP Compliant",
                            title: "Your Trusted Partner in Healthcare Supplies",
                            titleHighlight: "Healthcare Supplies",
                            subtitle: "Consistent quality, dependable delivery, and competitive pricing for medical disposables.",
                            backgroundImage: "https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?w=1920&h=1080&fit=crop",
                            primaryCta: { text: "Explore Products", icon: "box-open", href: "#products" },
                            secondaryCta: { text: "Request Quote", icon: "file-invoice", href: "#solutions" },
                            stats: [
                                { label: "Years Experience", value: "15+" },
                                { label: "Countries Served", value: "25+" },
                                { label: "Healthcare Partners", value: "500+" },
                                { label: "Units Delivered", value: "50M+" }
                            ]
                        }
                    },
                    {
                        id: "trust-1",
                        type: "trust-strip",
                        enabled: true,
                        settings: {
                            items: [
                                { title: "Consistent Quality", subtitle: "Certified Standards", icon: "award", color: "blue" },
                                { title: "On-Time Delivery", subtitle: "99.5% Success Rate", icon: "shipping-fast", color: "teal" },
                                { title: "Competitive Pricing", subtitle: "Best Value Guaranteed", icon: "tags", color: "green" },
                                { title: "Global Supply", subtitle: "Worldwide Shipping", icon: "globe-americas", color: "purple" },
                                { title: "Trusted Partner", subtitle: "500+ Institutions", icon: "heart", color: "red" }
                            ]
                        }
                    },
                    {
                        id: "cat-1",
                        type: "category-cards",
                        enabled: true,
                        settings: {
                            badge: "OUR PRODUCT RANGE",
                            title: "Medical Disposables Categories",
                            subtitle: "Comprehensive range of high-quality medical disposables designed for healthcare professionals worldwide."
                        }
                    },
                    {
                        id: "prod-1",
                        type: "healthcare-products",
                        enabled: true,
                        settings: {
                            badge: "FEATURED PRODUCTS",
                            title: "Best Selling Products",
                            showFilters: true,
                            showMOQ: true,
                            limit: 8
                        }
                    },
                    {
                        id: "why-1",
                        type: "why-choose-us",
                        enabled: true,
                        settings: {
                            badge: "WHY EQUINOX HEALTHCARE",
                            title: "Your Reliable Partner in Healthcare Supplies",
                            description: "With over 15 years of manufacturing excellence, Equinox Healthcare has established itself as a trusted name in medical disposables.",
                            features: [
                                { title: "Strict Quality Control", description: "Every product undergoes rigorous testing to meet international standards.", icon: "shield-alt", color: "#0066B3" },
                                { title: "Scalable Manufacturing", description: "State-of-the-art facilities capable of handling bulk hospital orders.", icon: "industry", color: "#00A6A6" },
                                { title: "Export-Ready Standards", description: "ISO 13485, CE marked, FDA registered.", icon: "certificate", color: "#00B894" },
                                { title: "Long-Term Partnerships", description: "We build lasting relationships with dedicated support.", icon: "handshake", color: "#8E44AD" }
                            ],
                            images: [
                                "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=500&fit=crop",
                                "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=300&fit=crop",
                                "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400&h=300&fit=crop",
                                "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&h=500&fit=crop"
                            ]
                        }
                    },
                    {
                        id: "comp-1",
                        type: "compliance",
                        enabled: true,
                        settings: {
                            badge: "QUALITY & COMPLIANCE",
                            title: "Certified Excellence in Every Product",
                            subtitle: "Our manufacturing processes and products meet the highest international quality standards.",
                            certifications: [
                                { name: "ISO 13485:2016", description: "Medical Devices Quality Management", logo: "iso" },
                                { name: "CE Marking", description: "European Conformity Standards", logo: "ce" },
                                { name: "WHO-GMP", description: "Good Manufacturing Practice", logo: "who" },
                                { name: "FDA Registered", description: "US Food & Drug Administration", logo: "fda" }
                            ]
                        }
                    },
                    {
                        id: "export-1",
                        type: "global-export",
                        enabled: true,
                        settings: {
                            badge: "GLOBAL REACH",
                            title: "Trusted Exports Across",
                            titleHighlight: "25+ Countries",
                            description: "Equinox Healthcare serves healthcare institutions worldwide with seamless export logistics.",
                            features: [
                                { title: "Complete Documentation", description: "Certificates and customs paperwork handled professionally.", icon: "file-contract" },
                                { title: "Reliable Logistics", description: "Partnered with leading freight forwarders.", icon: "shipping-fast" }
                            ],
                            countries: ["UAE", "Saudi Arabia", "Kenya", "Nigeria", "Germany", "UK", "Malaysia"]
                        }
                    },
                    {
                        id: "quote-1",
                        type: "quote-form",
                        enabled: true,
                        settings: {
                            badge: "REQUEST A QUOTE",
                            title: "Get Custom Pricing for Bulk Orders",
                            subtitle: "Fill out the form and our sales team will get back to you within 24 hours.",
                            productCategories: ["Medical Gloves", "Face Masks", "Caps & Head Covers", "Shoe Covers", "Disposable Wear", "Medical Waste Bags"],
                            phone: "+91 98765 43210",
                            benefits: [
                                { title: "Competitive B2B Pricing", description: "Volume-based discounts and flexible terms." },
                                { title: "Dedicated Account Manager", description: "Personal support for order management." },
                                { title: "Custom Branding Available", description: "Private labeling and OEM services." },
                                { title: "Sample Orders Welcome", description: "Evaluate quality before committing." }
                            ]
                        }
                    },
                    {
                        id: "test-1",
                        type: "testimonials",
                        enabled: true,
                        settings: {
                            badge: "TESTIMONIALS",
                            title: "Trusted by Healthcare Leaders",
                            items: [
                                { author: "Ahmed Hassan", role: "Procurement Director", content: "Equinox Healthcare has been our primary supplier for over 5 years. Remarkable consistency.", initials: "AH", color: "#0066B3", rating: 5 },
                                { author: "Dr. Sarah Mueller", role: "Hospital Administrator", content: "Their nitrile gloves meet all European standards. Excellent documentation.", initials: "SM", color: "#00A6A6", rating: 5 }
                            ]
                        }
                    },
                    {
                        id: "footer-1",
                        type: "healthcare-footer",
                        enabled: true,
                        settings: {
                            about: "A trusted manufacturer and exporter of premium medical disposables.",
                            phone: "+91 98765 43210",
                            email: "info@equinoxhealthcare.com",
                            address: "123 Industrial Area, Phase II, New Delhi, India - 110001"
                        }
                    }
                ]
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
