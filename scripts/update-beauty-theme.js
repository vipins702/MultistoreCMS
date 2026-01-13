const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function updateBeautyTheme() {
    try {
        console.log('🎨 Updating Beauty & Wellness theme...');

        // LUXE Beauty theme configuration
        const luxeConfig = {
            "siteSettings": {
                "siteName": "LUXE Beauty",
                "logo": { "text": "LUXE" },
                "theme": {
                    "colors": {
                        "primary": "#000000",
                        "secondary": "#ffffff",
                        "accent": "#f5f5f5",
                        "background": "#FFF5F7"
                    },
                    "fonts": {
                        "heading": "Jost",
                        "body": "Poppins"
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
                    "subtitle": "Our most-loved products, handpicked by beauty enthusiasts",
                    "dataSource": "cms",
                    "filter": "all",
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
                    "type": "newsletter",
                    "id": "newsletter-1",
                    "enabled": true,
                    "title": "Join Our Community",
                    "subtitle": "Subscribe for exclusive offers and beauty tips",
                    "backgroundColor": "#000000",
                    "textColor": "#ffffff"
                }
            ]
        };

        // Find existing beauty theme
        let beautyTheme = await prisma.theme.findFirst({
            where: {
                slug: 'beauty-wellness'
            }
        });

        if (beautyTheme) {
            // Update existing theme
            beautyTheme = await prisma.theme.update({
                where: { id: beautyTheme.id },
                data: {
                    configJson: luxeConfig,
                    version: '2.0.0',
                    updatedAt: new Date()
                }
            });
            console.log('✅ Updated existing Beauty & Wellness theme');
        } else {
            // Create new theme
            beautyTheme = await prisma.theme.create({
                data: {
                    name: 'Beauty & Wellness',
                    slug: 'beauty-wellness',
                    version: '2.0.0',
                    description: 'LUXE Beauty theme - Premium cosmetics and skincare',
                    configJson: luxeConfig,
                    category: 'beauty',
                    isActive: true
                }
            });
            console.log('✅ Created new Beauty & Wellness theme');
        }

        console.log('   Theme ID:', beautyTheme.id);
        console.log('   Slug:', beautyTheme.slug);
        console.log('   Version:', beautyTheme.version);

        // Find all beauty tenants and update their theme
        const beautyTenants = await prisma.tenant.findMany({
            where: {
                OR: [
                    { businessType: 'beauty' },
                    { businessType: 'wellness' },
                    { name: { contains: 'Beauty', mode: 'insensitive' } }
                ]
            }
        });

        console.log(`\n🏪 Found ${beautyTenants.length} beauty/wellness tenants`);

        for (const tenant of beautyTenants) {
            // Check if tenant already has this theme
            let tenantTheme = await prisma.tenantTheme.findFirst({
                where: {
                    tenantId: tenant.id,
                    themeId: beautyTheme.id
                }
            });

            if (!tenantTheme) {
                // Deactivate other themes
                await prisma.tenantTheme.updateMany({
                    where: { tenantId: tenant.id },
                    data: { isActive: false }
                });

                // Create new tenant theme
                await prisma.tenantTheme.create({
                    data: {
                        tenantId: tenant.id,
                        themeId: beautyTheme.id,
                        isActive: true
                    }
                });

                console.log(`   ✅ Assigned theme to: ${tenant.name}`);
            } else {
                // Just activate it
                await prisma.tenantTheme.update({
                    where: { id: tenantTheme.id },
                    data: { isActive: true }
                });

                console.log(`   ✅ Activated theme for: ${tenant.name}`);
            }
        }

        console.log('\n🎉 Beauty theme update complete!');
        console.log('\n💡 Visit your storefront to see the new LUXE theme!');

        return beautyTheme;
    } catch (error) {
        console.error('❌ Error updating theme:', error);
        throw error;
    }
}

async function main() {
    await updateBeautyTheme();
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
