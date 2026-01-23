require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const tenantSlug = 'anna-beauty';
    const themeSlug = 'cake-scrollytelling';

    console.log(`Searching for tenant: ${tenantSlug}...`);
    const tenant = await prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (!tenant) throw new Error(`Tenant not found: ${tenantSlug}`);

    console.log(`Searching for theme: ${themeSlug}...`);
    const theme = await prisma.theme.findUnique({ where: { slug: themeSlug } });
    if (!theme) throw new Error(`Theme not found: ${themeSlug}`);

    console.log(`Activating theme ${theme.id} for tenant ${tenant.id}...`);

    // 1. Update tenant's activeThemeId
    await prisma.tenant.update({
        where: { id: tenant.id },
        data: { activeThemeId: theme.id }
    });

    // 2. Upsert tenant_themes entry
    await prisma.tenantTheme.upsert({
        where: {
            tenantId_themeId: {
                tenantId: tenant.id,
                themeId: theme.id
            }
        },
        update: { isActive: true },
        create: {
            tenantId: tenant.id,
            themeId: theme.id,
            isActive: true,
            customConfig: '{}'
        }
    });

    // 3. Deactivate other themes for this tenant
    await prisma.tenantTheme.updateMany({
        where: {
            tenantId: tenant.id,
            themeId: { not: theme.id }
        },
        data: { isActive: false }
    });

    console.log('✅ Theme activated successfully!');
}

main()
    .catch(e => {
        console.error('❌ Error:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
