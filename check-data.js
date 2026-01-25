const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const tenants = await prisma.tenant.findMany({
        select: { id: true, name: true, slug: true }
    });
    console.log('Tenants:', tenants);

    const pages = await prisma.page.findMany();
    console.log('Total Pages:', pages.length);
    pages.forEach(p => {
        console.log(`Page: ${p.title} (/${p.slug}) - TenantId: ${p.tenantId} - Active: ${p.isActive}`);
    });

    const menus = await prisma.navigationMenu.findMany();
    console.log('Total Menus:', menus.length);
    menus.forEach(m => {
        console.log(`Menu: ${m.name} (${m.handle}) - TenantId: ${m.tenantId} - Active: ${m.isActive}`);
    });

    await prisma.$disconnect();
}

main().catch(console.error);
