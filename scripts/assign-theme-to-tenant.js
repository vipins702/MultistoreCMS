const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const THEME_ID = "2e8ea272-aadc-4c5c-a0c3-be7277d87f81";

async function assignTheme() {
    try {
        console.log('🔗 Assigning theme to tenants...');

        // Find Anna Beauty Parlour
        const tenant = await prisma.tenant.findFirst({
            where: { slug: 'anna-beauty-parlour' }
        });

        if (!tenant) {
            console.log('❌ Tenant not found');
            return;
        }

        console.log('✅ Found tenant:', tenant.name);

        // Deactivate current themes
        await prisma.tenantTheme.updateMany({
            where: { tenantId: tenant.id },
            data: { isActive: false }
        });

        // Check if already assigned
        let tenantTheme = await prisma.tenantTheme.findFirst({
            where: {
                tenantId: tenant.id,
                themeId: THEME_ID
            }
        });

        if (tenantTheme) {
            // Activate existing
            await prisma.tenantTheme.update({
                where: { id: tenantTheme.id },
                data: { isActive: true }
            });
            console.log('✅ Activated theme');
        } else {
            // Create new
            await prisma.tenantTheme.create({
                data: {
                    tenantId: tenant.id,
                    themeId: THEME_ID,
                    isActive: true
                }
            });
            console.log('✅ Assigned theme');
        }

        console.log('\n🎉 Done! Restart server: npm run dev');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

assignTheme();
