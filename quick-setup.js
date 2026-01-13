const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function quickSetup() {
    try {
        console.log('🚀 Quick Setup - Creating sample tenant and data...\n');

        // Create a sample tenant
        console.log('📦 Creating tenant...');
        const tenant = await prisma.tenant.create({
            data: {
                name: "Anna Beauty Parlour",
                slug: "anna-beauty",
                domain: null,
                logo: null,
                primaryColor: "#FF6B9D",
                businessType: "retail",
                country: "India",
                currency: "INR",
                language: "en",
                timezone: "Asia/Kolkata",
                email: "contact@annabeauty.com",
                phone: "+91 98765 43210",
                city: "Mumbai",
                state: "Maharashtra",
                isActive: true,
                plan: "free",
            },
        });
        console.log(`✅ Created tenant: ${tenant.name} (slug: ${tenant.slug})`);

        // Create categories
        console.log('\n📂 Creating categories...');
        const categories = await Promise.all([
            prisma.category.create({
                data: {
                    tenantId: tenant.id,
                    name: "Skincare",
                    slug: "skincare",
                    description: "Skincare products and treatments",
                    displayOrder: 1,
                    isActive: true,
                    isFeatured: true,
                },
            }),
            prisma.category.create({
                data: {
                    tenantId: tenant.id,
                    name: "Makeup",
                    slug: "makeup",
                    description: "Makeup and cosmetics",
                    displayOrder: 2,
                    isActive: true,
                    isFeatured: true,
                },
            }),
            prisma.category.create({
                data: {
                    tenantId: tenant.id,
                    name: "Haircare",
                    slug: "haircare",
                    description: "Hair products and treatments",
                    displayOrder: 3,
                    isActive: true,
                    isFeatured: true,
                },
            }),
        ]);
        console.log(`✅ Created ${categories.length} categories`);

        // Create sample products
        console.log('\n🛍️  Creating sample products...');
        const products = [];

        for (let i = 0; i < 3; i++) {
            const product = await prisma.product.create({
                data: {
                    tenantId: tenant.id,
                    categoryId: categories[i % categories.length].id,
                    name: `Sample Product ${i + 1}`,
                    slug: `sample-product-${i + 1}`,
                    description: `This is a sample product for ${categories[i % categories.length].name}`,
                    price: (i + 1) * 100,
                    comparePrice: (i + 1) * 150,
                    stock: 50,
                    status: "published",
                    isActive: true,
                    isFeatured: true,
                },
            });
            products.push(product);
            console.log(`  ✅ ${product.name}`);
        }

        // Create admin user
        console.log('\n👤 Creating admin user...');
        const adminUser = await prisma.user.create({
            data: {
                tenantId: tenant.id,
                email: "admin@annabeauty.com",
                password: "admin123", // In production, this should be hashed!
                name: "Admin User",
                role: "TENANT_ADMIN",
                status: "active",
                emailVerified: true,
            },
        });
        console.log(`✅ Created admin: ${adminUser.email}`);

        console.log('\n✨ Setup Complete!');
        console.log('===================');
        console.log(`🏪 Tenant: ${tenant.name}`);
        console.log(`🔗 Store URL: /store/${tenant.slug}`);
        console.log(`👤 Admin Email: ${adminUser.email}`);
        console.log(`🔑 Admin Password: admin123`);
        console.log(`📦 Products: ${products.length}`);
        console.log(`📂 Categories: ${categories.length}`);
        console.log('\n🎉 You can now access your store!');

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error(error);
    } finally {
        await prisma.$disconnect();
    }
}

quickSetup();
