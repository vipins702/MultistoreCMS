const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Your existing theme ID
const THEME_ID = "2e8ea272-aadc-4c5c-a0c3-be7277d87f81";

async function updateThemeConfig() {
    try {
        console.log('🎨 Updating theme configuration in database...');
        console.log('   Theme ID:', THEME_ID);

        // Complete LUXE configuration - stored in DB
        const luxeConfig = {
            "siteSettings": {
                "siteName": "LUXE Beauty",
                "logo": { "text": "LUXE" },
                "theme": {
                    "colors": {
                        "primary": "#000000",
                        "secondary": "#ffffff",
                        "accent": "#f5f5f5",
                        "background": "#FFF5F7",
                        "textPrimary": "#000000",
                        "textSecondary": "#666666"
                    },
                    "fonts": {
                        "heading": "Jost",
                        "body": "Poppins"
                    },
                    "borderRadius": {
                        "small": "8px",
                        "medium": "12px",
                        "large": "20px"
                    }
                }
            },
            "sections": [
                {
                    "type": "hero-banner",
                    "id": "hero-1",
                    "enabled": true,
                    "title": "Unleash Your Inner Glow",
                    "subtitle": "New Collection",
                    "description": "Discover our premium range of cruelty-free cosmetics",
                    "backgroundGradient": "linear-gradient(135deg, #FFF5F7 0%, #FFE5E9 100%)",
                    "textColor": "#000000",
                    "cta": { "text": "Shop Now", "href": "/shop" }
                },
                {
                    "type": "category-strip",
                    "id": "categories-1",
                    "enabled": true,
                    "title": "Shop by Category",
                    "displayStyle": "circular"
                },
                {
                    "type": "product-grid",
                    "id": "best-sellers",
                    "enabled": true,
                    "title": "Best Sellers",
                    "subtitle": "Our most-loved products",
                    "dataSource": "cms",
                    "limit": 8,
                    "columns": { "mobile": 2, "tablet": 3, "desktop": 4 }
                },
                {
                    "type": "promo-banner",
                    "id": "promo-1",
                    "enabled": true,
                    "title": "Special Offer",
                    "description": "Get 20% off on all products",
                    "backgroundColor": "#000000",
                    "textColor": "#ffffff"
                },
                {
                    "type": "features",
                    "id": "features-1",
                    "enabled": true,
                    "title": "Why Choose LUXE",
                    "features": [
                        { "icon": "✓", "title": "Cruelty Free", "description": "Never tested on animals" },
                        { "icon": "🛡️", "title": "Dermatologically Tested", "description": "Safe for all skin types" },
                        { "icon": "🌿", "title": "Natural Ingredients", "description": "Premium natural extracts" },
                        { "icon": "🚚", "title": "Free Shipping", "description": "On orders above ₹499" }
                    ]
                },
                {
                    "type": "newsletter",
                    "id": "newsletter-1",
                    "enabled": true,
                    "title": "Join Our Community",
                    "subtitle": "Subscribe for exclusive offers",
                    "backgroundColor": "#000000",
                    "textColor": "#ffffff"
                }
            ]
        };

        // Update ONLY the configJson field in database
        // IMPORTANT: SQLite stores JSON as TEXT, so we JSON.stringify
        const updatedTheme = await prisma.theme.update({
            where: { id: THEME_ID },
            data: {
                configJson: JSON.stringify(luxeConfig),  // Convert to string for SQLite
                version: '2.0.0',
                updatedAt: new Date()
            }
        });

        console.log('✅ Theme configuration updated in database');
        console.log('   Name:', updatedTheme.name);
        console.log('   Version:', updatedTheme.version);
        console.log('   Sections:', luxeConfig.sections.length);

        // Check which tenants use this theme
        const tenantThemes = await prisma.tenantTheme.findMany({
            where: { themeId: THEME_ID, isActive: true },
            include: { tenant: true }
        });

        if (tenantThemes.length > 0) {
            console.log(`\n🏪 Active for ${tenantThemes.length} tenant(s):`);
            tenantThemes.forEach(tt => {
                console.log(`   - ${tt.tenant.name}`);
            });
        } else {
            console.log('\n⚠️  No tenants using this theme yet');
        }

        console.log('\n🎉 Update complete!');
        console.log('\n💡 How it works:');
        console.log('   1. Theme config stored in DB (configJson field)');
        console.log('   2. Storefront reads from DB (no hardcode)');
        console.log('   3. Change DB → Storefront updates (metadata-driven)');
        console.log('\n👉 Restart server and visit storefront to see changes!');

    } catch (error) {
        console.error('❌ Error:', error.message);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

updateThemeConfig();
