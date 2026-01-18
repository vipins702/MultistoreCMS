// Script to assign Healthcare theme to Equinox Healthcare tenant
// Run with: node scripts/assign-healthcare-to-equinox.js

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function assignTheme() {
    console.log('🏥 Assigning Healthcare theme to Equinox Healthcare...');

    const tenantId = '5813cc38-ba1c-4c76-ac31-e3660d0453e5';
    const themeSlug = 'healthcare-medical';

    try {
        // Find the theme
        const theme = await prisma.theme.findUnique({ where: { slug: themeSlug } });
        if (!theme) {
            console.log('❌ Theme not found:', themeSlug);
            return;
        }
        console.log('✅ Found theme:', theme.name, '(' + theme.id + ')');

        // Deactivate any existing active themes first
        await prisma.tenantTheme.updateMany({
            where: { tenantId, isActive: true },
            data: { isActive: false }
        });
        console.log('📝 Deactivated previous themes');

        // Check if already assigned
        const existing = await prisma.tenantTheme.findFirst({
            where: { tenantId, themeId: theme.id }
        });

        if (existing) {
            // Update to active
            await prisma.tenantTheme.update({
                where: { id: existing.id },
                data: { isActive: true }
            });
            console.log('✅ Theme already exists, reactivated');
        } else {
            // Create the relationship
            const result = await prisma.tenantTheme.create({
                data: {
                    tenantId,
                    themeId: theme.id,
                    isActive: true
                }
            });
            console.log('✅ Theme assigned:', result.id);
        }

        // Update tenant's activeThemeId
        await prisma.tenant.update({
            where: { id: tenantId },
            data: { activeThemeId: theme.id }
        });
        console.log('✅ Tenant activeThemeId updated');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

assignTheme()
    .then(() => console.log('\n🎉 Done! Refresh the store page to see the new theme.'))
    .catch(e => console.error(e));
