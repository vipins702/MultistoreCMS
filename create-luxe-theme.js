const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function createLuxeTheme() {
    try {
        console.log('🎨 Creating LUXE Beauty Theme...\n');

        // Create the LUXE theme
        const theme = await prisma.theme.upsert({
            where: { slug: 'luxe-beauty' },
            update: {},
            create: {
                name: "LUXE Beauty",
                slug: "luxe-beauty",
                version: "1.0.0",
                description: "Premium beauty and cosmetics theme with elegant design",
                category: "beauty",
                thumbnail: "💄",
                isPremium: true,
                isActive: true,
                configJson: JSON.stringify({
                    colors: {
                        primary: "#000000",
                        secondary: "#ffffff",
                        accent: "#f5f5f5",
                        background: "#ffffff",
                        text: "#000000",
                        textSecondary: "#666666",
                        grayLight: "#fafafa",
                        grayMedium: "#888888",
                    },
                    fonts: {
                        heading: "Jost",
                        body: "Poppins",
                    },
                    layout: "modern-minimal",
                    style: "luxury-beauty",
                    sections: [
                        {
                            id: "announcement-bar",
                            type: "announcement",
                            enabled: true,
                            settings: {
                                backgroundColor: "#000000",
                                textColor: "#ffffff",
                                text: "Free Shipping on Orders Above ₹499 | Use Code: LUXE20 for 20% Off",
                                fontSize: "xs",
                                textTransform: "uppercase",
                                letterSpacing: "widest",
                            }
                        },
                        {
                            id: "header",
                            type: "header",
                            enabled: true,
                            settings: {
                                sticky: true,
                                backgroundColor: "#ffffff",
                                textColor: "#000000",
                                logoText: "LUXE",
                                logoLetterSpacing: "0.3em",
                                showSearch: true,
                                showAccount: true,
                                showWishlist: true,
                                showCart: true,
                                menuItems: [
                                    { label: "Makeup", link: "#", megaMenu: true },
                                    { label: "Skin", link: "#", megaMenu: true },
                                    { label: "Lips", link: "#" },
                                    { label: "Eyes", link: "#" },
                                    { label: "Face", link: "#" },
                                    { label: "New Launches", link: "#", highlight: true },
                                    { label: "Offers", link: "#" },
                                ]
                            }
                        },
                        {
                            id: "hero-slider",
                            type: "hero",
                            enabled: true,
                            settings: {
                                autoplay: true,
                                interval: 5000,
                                height: "85vh",
                                slides: [
                                    {
                                        image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1920&q=80",
                                        badge: "New Collection",
                                        title: "Unleash Your Inner Glow",
                                        subtitle: "Discover our premium range of cruelty-free cosmetics",
                                        buttonText: "Shop Now",
                                        buttonLink: "#",
                                        overlay: "gradient-left",
                                    },
                                    {
                                        image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1920&q=80",
                                        badge: "Limited Edition",
                                        title: "Bold Lips, Bold You",
                                        subtitle: "Long-lasting matte lipsticks in 50+ stunning shades",
                                        buttonText: "Explore Lips",
                                        buttonLink: "#",
                                        overlay: "gradient-left",
                                    },
                                    {
                                        image: "https://images.unsplash.com/photo-1503236823255-94609f598e71?w=1920&q=80",
                                        badge: "Skincare Essentials",
                                        title: "Glow From Within",
                                        subtitle: "Nourish your skin with our dermatologically tested products",
                                        buttonText: "Shop Skincare",
                                        buttonLink: "#",
                                        overlay: "gradient-left",
                                    }
                                ]
                            }
                        },
                        {
                            id: "category-strip",
                            type: "categories",
                            enabled: true,
                            settings: {
                                title: "",
                                layout: "circular",
                                itemsPerRow: 5,
                                showOnMobile: 3,
                                imageShape: "circle",
                                hoverEffect: "scale",
                                categories: [
                                    { name: "Lips", image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=200&q=80" },
                                    { name: "Eyes", image: "https://images.unsplash.com/photo-1512207736890-6ffed8a84e8d?w=200&q=80" },
                                    { name: "Face", image: "https://images.unsplash.com/photo-1596704017254-9b121068fb31?w=200&q=80" },
                                    { name: "Nails", image: "https://images.unsplash.com/photo-1604654894610-df63bc536371?w=200&q=80" },
                                    { name: "Skincare", image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=200&q=80" },
                                ]
                            }
                        },
                        {
                            id: "best-sellers",
                            type: "products",
                            enabled: true,
                            settings: {
                                title: "Best Sellers",
                                subtitle: "Our most-loved products, handpicked by beauty enthusiasts worldwide",
                                backgroundColor: "#f9fafb",
                                layout: "grid",
                                columns: 4,
                                showRatings: true,
                                showQuickAdd: true,
                                showBadges: true,
                                productSource: "bestsellers",
                                limit: 4,
                            }
                        },
                        {
                            id: "new-launches",
                            type: "products",
                            enabled: true,
                            settings: {
                                title: "New Launches",
                                subtitle: "Fresh arrivals you'll love",
                                backgroundColor: "#ffffff",
                                layout: "slider",
                                showNavigation: true,
                                showBadges: true,
                                productSource: "new",
                                limit: 6,
                            }
                        },
                        {
                            id: "promo-banner",
                            type: "banner",
                            enabled: true,
                            settings: {
                                backgroundImage: "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=1920&q=80",
                                backgroundColor: "#000000",
                                textColor: "#ffffff",
                                overlay: true,
                                overlayOpacity: 0.4,
                                badge: "Limited Time Offer",
                                title: "Flat 40% Off",
                                subtitle: "On all lip products. Use code LIPS40 at checkout",
                                buttonText: "Shop The Sale",
                                buttonLink: "#",
                                height: "medium",
                            }
                        },
                        {
                            id: "why-choose-us",
                            type: "features",
                            enabled: true,
                            settings: {
                                title: "Why Choose LUXE",
                                backgroundColor: "#f9fafb",
                                layout: "grid",
                                columns: 4,
                                features: [
                                    {
                                        icon: "heart",
                                        title: "Cruelty Free",
                                        description: "Never tested on animals"
                                    },
                                    {
                                        icon: "shield",
                                        title: "Dermatologically Tested",
                                        description: "Safe for all skin types"
                                    },
                                    {
                                        icon: "globe",
                                        title: "Made in India",
                                        description: "Proudly Indian brand"
                                    },
                                    {
                                        icon: "truck",
                                        title: "Free Shipping",
                                        description: "On orders above ₹499"
                                    }
                                ]
                            }
                        },
                        {
                            id: "instagram-feed",
                            type: "social",
                            enabled: true,
                            settings: {
                                title: "#LUXEBeauty",
                                subtitle: "Tag us on Instagram and get featured",
                                backgroundColor: "#ffffff",
                                layout: "grid",
                                columns: 6,
                                showOnMobile: 2,
                                images: [
                                    "https://images.unsplash.com/photo-1588387472419-ceac28917c66?w=300&q=80",
                                    "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=300&q=80",
                                    "https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=300&q=80",
                                    "https://images.unsplash.com/photo-1597225244660-1cd128c64284?w=300&q=80",
                                    "https://images.unsplash.com/photo-1583241475880-083f84372725?w=300&q=80",
                                    "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=300&q=80",
                                ]
                            }
                        },
                        {
                            id: "newsletter",
                            type: "newsletter",
                            enabled: true,
                            settings: {
                                backgroundColor: "#000000",
                                textColor: "#ffffff",
                                title: "Join Our Community",
                                subtitle: "Subscribe to get exclusive offers, early access to new launches, and beauty tips delivered to your inbox.",
                                placeholder: "Enter your email address",
                                buttonText: "Subscribe",
                                disclaimer: "By subscribing, you agree to our Privacy Policy and Terms of Service.",
                            }
                        },
                        {
                            id: "footer",
                            type: "footer",
                            enabled: true,
                            settings: {
                                backgroundColor: "#ffffff",
                                textColor: "#000000",
                                borderTop: true,
                                showSocial: true,
                                showPaymentIcons: true,
                                columns: [
                                    {
                                        title: "Shop",
                                        links: [
                                            { label: "Lips", url: "#" },
                                            { label: "Eyes", url: "#" },
                                            { label: "Face", url: "#" },
                                            { label: "Skincare", url: "#" },
                                            { label: "New Arrivals", url: "#" },
                                            { label: "Best Sellers", url: "#" },
                                        ]
                                    },
                                    {
                                        title: "Help",
                                        links: [
                                            { label: "Contact Us", url: "#" },
                                            { label: "FAQs", url: "#" },
                                            { label: "Shipping Info", url: "#" },
                                            { label: "Returns & Exchanges", url: "#" },
                                            { label: "Track Order", url: "#" },
                                        ]
                                    },
                                    {
                                        title: "About",
                                        links: [
                                            { label: "Our Story", url: "#" },
                                            { label: "Sustainability", url: "#" },
                                            { label: "Cruelty Free", url: "#" },
                                            { label: "Careers", url: "#" },
                                            { label: "Press", url: "#" },
                                        ]
                                    },
                                    {
                                        title: "Policies",
                                        links: [
                                            { label: "Privacy Policy", url: "#" },
                                            { label: "Terms of Service", url: "#" },
                                            { label: "Refund Policy", url: "#" },
                                            { label: "Cookie Policy", url: "#" },
                                        ]
                                    }
                                ],
                                copyright: "© 2025 LUXE Beauty. All rights reserved.",
                                socialLinks: [
                                    { platform: "twitter", url: "#" },
                                    { platform: "instagram", url: "#" },
                                    { platform: "facebook", url: "#" },
                                    { platform: "youtube", url: "#" },
                                ]
                            }
                        }
                    ],
                    customCSS: `
                        :root {
                            --primary: #000000;
                            --secondary: #ffffff;
                            --accent: #f5f5f5;
                        }
                        
                        * {
                            font-family: 'Poppins', sans-serif;
                        }
                        
                        h1, h2, h3, h4, h5, h6, .heading-font {
                            font-family: 'Jost', sans-serif;
                        }
                        
                        .letter-spacing-wide {
                            letter-spacing: 0.2em;
                        }
                        
                        .letter-spacing-wider {
                            letter-spacing: 0.3em;
                        }
                    `,
                    customJS: `
                        // Hero slider auto-rotation
                        // Product quick-add animations
                        // Newsletter form handling
                    `
                })
            }
        });

        console.log(`✅ Created theme: ${theme.name}`);

        // Get the Anna Beauty Parlour tenant
        const tenant = await prisma.tenant.findFirst({
            where: { slug: 'anna-beauty' }
        });

        if (tenant) {
            // Link theme to tenant
            const tenantTheme = await prisma.tenantTheme.upsert({
                where: {
                    tenantId_themeId: {
                        tenantId: tenant.id,
                        themeId: theme.id,
                    }
                },
                update: {
                    isActive: true,
                },
                create: {
                    tenantId: tenant.id,
                    themeId: theme.id,
                    isActive: true,
                    customConfig: JSON.stringify({
                        // Tenant-specific overrides
                        brandName: "Anna Beauty Parlour",
                        tagline: "Premium Beauty & Cosmetics",
                    })
                }
            });

            // Update tenant to use this theme
            await prisma.tenant.update({
                where: { id: tenant.id },
                data: {
                    activeThemeId: theme.id,
                    primaryColor: "#000000",
                }
            });

            console.log(`✅ Linked theme to tenant: ${tenant.name}`);
            console.log(`✅ Set as active theme for tenant`);
        }

        console.log('\n🎉 LUXE Beauty Theme Created Successfully!');
        console.log('==========================================');
        console.log(`📋 Theme: ${theme.name}`);
        console.log(`🔗 Slug: ${theme.slug}`);
        console.log(`🏪 Tenant: ${tenant?.name || 'N/A'}`);
        console.log(`🌐 Store URL: /store/${tenant?.slug || 'anna-beauty'}`);
        console.log('\n✨ The theme is now active and ready to use!');

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error(error);
    } finally {
        await prisma.$disconnect();
    }
}

createLuxeTheme();
