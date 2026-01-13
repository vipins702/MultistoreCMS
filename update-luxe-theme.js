const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const THEME_ID = "2e8ea272-aadc-4c5c-a0c3-be7277d87f81";

async function updateLuxeTheme() {
    try {
        console.log('🎨 Updating LUXE Beauty theme with complete configuration...');

        // Complete LUXE Beauty Theme Configuration
        const luxeTheme = {
            "theme": {
                "id": "luxe-beauty-v1",
                "name": "LUXE Beauty",
                "version": "1.0.0",
                "fonts": {
                    "heading": "Jost",
                    "body": "Poppins",
                    "headingUrl": "https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600;700&display=swap",
                    "bodyUrl": "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600&display=swap"
                },
                "colors": {
                    "primary": "#000000",
                    "secondary": "#ffffff",
                    "accent": "#f5f5f5",
                    "grayLight": "#fafafa",
                    "grayMedium": "#888888",
                    "textPrimary": "#000000",
                    "textSecondary": "#666666"
                }
            },
            "announcement": {
                "enabled": true,
                "text": "Free Shipping on Orders Above ₹499 | Use Code: LUXE20 for 20% Off",
                "bgColor": "#000000",
                "textColor": "#ffffff"
            },
            "navigation": {
                "items": [
                    {
                        "label": "Makeup",
                        "href": "#",
                        "megaMenu": {
                            "enabled": true,
                            "items": [
                                { "label": "Face Makeup", "href": "#" },
                                { "label": "Eye Makeup", "href": "#" },
                                { "label": "Lip Makeup", "href": "#" },
                                { "label": "Nail Polish", "href": "#" }
                            ]
                        }
                    },
                    {
                        "label": "Skin",
                        "href": "#",
                        "megaMenu": {
                            "enabled": true,
                            "items": [
                                { "label": "Moisturizers", "href": "#" },
                                { "label": "Serums", "href": "#" },
                                { "label": "Cleansers", "href": "#" },
                                { "label": "Sunscreen", "href": "#" }
                            ]
                        }
                    },
                    { "label": "Lips", "href": "#" },
                    { "label": "Eyes", "href": "#" },
                    { "label": "Face", "href": "#" },
                    { "label": "New Launches", "href": "#", "highlighted": true },
                    { "label": "Offers", "href": "#" }
                ]
            },
            "heroSlides": [
                {
                    "id": 1,
                    "image": "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1920&q=80",
                    "overlay": "linear-gradient(to right, rgba(0,0,0,0.6), transparent)",
                    "subtitle": "New Collection",
                    "title": "Unleash Your Inner Glow",
                    "description": "Discover our premium range of cruelty-free cosmetics",
                    "cta": {
                        "text": "Shop Now",
                        "href": "/shop"
                    }
                },
                {
                    "id": 2,
                    "image": "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1920&q=80",
                    "overlay": "linear-gradient(to right, rgba(0,0,0,0.6), transparent)",
                    "subtitle": "Limited Edition",
                    "title": "Bold Lips, Bold You",
                    "description": "Long-lasting matte lipsticks in 50+ stunning shades",
                    "cta": {
                        "text": "Explore Lips",
                        "href": "/shop"
                    }
                },
                {
                    "id": 3,
                    "image": "https://images.unsplash.com/photo-1503236823255-94609f598e71?w=1920&q=80",
                    "overlay": "linear-gradient(to right, rgba(0,0,0,0.6), transparent)",
                    "subtitle": "Skincare Essentials",
                    "title": "Glow From Within",
                    "description": "Nourish your skin with our dermatologically tested products",
                    "cta": {
                        "text": "Shop Skincare",
                        "href": "/shop"
                    }
                }
            ],
            "sections": [
                {
                    "type": "category-strip",
                    "id": "categories",
                    "enabled": true,
                    "title": "Shop by Category",
                    "displayStyle": "circular"
                },
                {
                    "type": "product-grid",
                    "id": "best-sellers",
                    "enabled": true,
                    "title": "Best Sellers",
                    "subtitle": "Our most-loved products, handpicked by beauty enthusiasts worldwide",
                    "dataSource": "cms",
                    "filter": "all",
                    "limit": 8,
                    "columns": { "mobile": 2, "tablet": 3, "desktop": 4 },
                    "bgColor": "#f9fafb"
                },
                {
                    "type": "product-slider",
                    "id": "new-launches",
                    "enabled": true,
                    "title": "New Launches",
                    "subtitle": "Fresh arrivals you'll love",
                    "dataSource": "cms",
                    "filter": "new",
                    "limit": 8
                },
                {
                    "type": "promo-banner",
                    "id": "promo-1",
                    "enabled": true,
                    "image": "https://images.unsplash.com/photo-1487412947147-5cebf100ffc2?w=1920&q=80",
                    "overlay": true,
                    "subtitle": "Limited Time Offer",
                    "title": "Flat 40% Off",
                    "description": "On all lip products. Use code LIPS40 at checkout",
                    "bgColor": "#000000",
                    "textColor": "#ffffff",
                    "cta": {
                        "text": "Shop The Sale",
                        "href": "/shop"
                    }
                },
                {
                    "type": "features",
                    "id": "features",
                    "enabled": true,
                    "title": "Why Choose LUXE",
                    "bgColor": "#f9fafb",
                    "items": [
                        {
                            "icon": "heart",
                            "title": "Cruelty Free",
                            "description": "Never tested on animals"
                        },
                        {
                            "icon": "shield",
                            "title": "Dermatologically Tested",
                            "description": "Safe for all skin types"
                        },
                        {
                            "icon": "leaf",
                            "title": "Natural Ingredients",
                            "description": "Made with premium natural extracts"
                        },
                        {
                            "icon": "truck",
                            "title": "Free Shipping",
                            "description": "On orders above ₹499"
                        }
                    ]
                },
                {
                    "type": "instagram-feed",
                    "id": "instagram",
                    "enabled": true,
                    "title": "#LUXEBeauty",
                    "subtitle": "Tag us on Instagram and get featured",
                    "images": [
                        "https://images.unsplash.com/photo-1588387472419-ceac28917c66?w=300&q=80",
                        "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=300&q=80",
                        "https://images.unsplash.com/photo-1522338140262-f46f5913618a?w=300&q=80",
                        "https://images.unsplash.com/photo-1597225244660-1cd128c64284?w=300&q=80",
                        "https://images.unsplash.com/photo-1583241475880-083f84372725?w=300&q=80",
                        "https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=300&q=80"
                    ]
                },
                {
                    "type": "newsletter",
                    "id": "newsletter",
                    "enabled": true,
                    "title": "Join Our Community",
                    "description": "Subscribe to get exclusive offers, early access to new launches, and beauty tips delivered to your inbox.",
                    "bgColor": "#000000",
                    "textColor": "#ffffff",
                    "placeholder": "Enter your email address",
                    "buttonText": "Subscribe",
                    "privacyText": "By subscribing, you agree to our Privacy Policy and Terms of Service."
                }
            ],
            "footer": {
                "brandDescription": "Premium, cruelty-free cosmetics crafted with love for the modern beauty enthusiast.",
                "social": [
                    { "platform": "twitter", "url": "#" },
                    { "platform": "instagram", "url": "#" },
                    { "platform": "facebook", "url": "#" },
                    { "platform": "youtube", "url": "#" }
                ],
                "columns": [
                    {
                        "title": "Shop",
                        "links": [
                            { "label": "Lips", "href": "#" },
                            { "label": "Eyes", "href": "#" },
                            { "label": "Face", "href": "#" },
                            { "label": "Skincare", "href": "#" },
                            { "label": "New Arrivals", "href": "#" },
                            { "label": "Best Sellers", "href": "#" }
                        ]
                    },
                    {
                        "title": "Help",
                        "links": [
                            { "label": "Contact Us", "href": "#" },
                            { "label": "FAQs", "href": "#" },
                            { "label": "Shipping Info", "href": "#" },
                            { "label": "Returns & Exchanges", "href": "#" },
                            { "label": "Track Order", "href": "#" }
                        ]
                    },
                    {
                        "title": "About",
                        "links": [
                            { "label": "Our Story", "href": "#" },
                            { "label": "Sustainability", "href": "#" },
                            { "label": "Cruelty Free", "href": "#" },
                            { "label": "Careers", "href": "#" },
                            { "label": "Press", "href": "#" }
                        ]
                    },
                    {
                        "title": "Policies",
                        "links": [
                            { "label": "Privacy Policy", "href": "#" },
                            { "label": "Terms of Service", "href": "#" },
                            { "label": "Refund Policy", "href": "#" },
                            { "label": "Cookie Policy", "href": "#" }
                        ]
                    }
                ],
                "copyright": "© 2025 LUXE Beauty. All rights reserved.",
                "paymentMethods": ["visa", "mastercard", "paypal"]
            }
        };

        // Update theme in database
        const updatedTheme = await prisma.theme.update({
            where: { id: THEME_ID },
            data: {
                configJson: JSON.stringify(luxeTheme),
                version: '1.0.0',
                updatedAt: new Date()
            }
        });

        console.log('✅ LUXE theme configuration updated successfully!');
        console.log('   Theme ID:', updatedTheme.id);
        console.log('   Version:', updatedTheme.version);
        console.log('   Sections:', luxeTheme.sections.length);
        console.log('   Hero Slides:', luxeTheme.heroSlides.length);
        console.log('   Navigation Items:', luxeTheme.navigation.items.length);

        console.log('\n🎉 Complete LUXE theme ready!');
        console.log('\n💡 Next: Restart server and build components');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

updateLuxeTheme();
