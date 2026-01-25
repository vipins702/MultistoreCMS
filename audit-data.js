const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('--- Tenant Audit ---');
    const tenants = await prisma.tenant.findMany({
        include: {
            _count: {
                select: { pages: true, navigationMenus: true }
            }
        }
    });

    tenants.forEach(t => {
        console.log(`Tenant: ${t.name} (${t.slug})`);
        console.log(`  ID: ${t.id}`);
        console.log(`  Pages: ${t._count.pages}`);
        console.log(`  Menus: ${t._count.navigationMenus}`);
    });

    console.log('\n--- Page Details ---');
    const pages = await prisma.page.findMany();
    pages.forEach(p => {
        console.log(`Page: ${p.title} (${p.slug}) -> TenantID: ${p.tenantId}`);
    });
}

main().catch(console.error).finally(() => prisma.$disconnect());
