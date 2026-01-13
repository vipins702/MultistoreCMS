const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkDatabase() {
    try {
        const tenants = await prisma.tenant.findMany();
        const themes = await prisma.theme.findMany();
        const products = await prisma.product.findMany();
        const categories = await prisma.category.findMany();

        console.log('\n📊 Database Status:');
        console.log('==================');
        console.log(`✅ Themes: ${themes.length}`);
        console.log(`${tenants.length > 0 ? '✅' : '❌'} Tenants: ${tenants.length}`);
        console.log(`${categories.length > 0 ? '✅' : '❌'} Categories: ${categories.length}`);
        console.log(`${products.length > 0 ? '✅' : '❌'} Products: ${products.length}`);

        if (tenants.length > 0) {
            console.log('\n📋 Tenants:');
            tenants.forEach(t => console.log(`  - ${t.name} (slug: ${t.slug})`));
        } else {
            console.log('\n⚠️  No tenants found! You need to create a tenant through the admin panel.');
        }

    } catch (error) {
        console.error('Error:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

checkDatabase();
