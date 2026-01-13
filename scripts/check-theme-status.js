const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkTheme() {
    try {
        console.log('🔍 Checking theme status...\n');

        // Get all themes
        const themes = await prisma.theme.findMany();
        console.log(`📚 Total themes in database: ${themes.length}`);
        themes.forEach(theme => {
            console.log(`   - ${theme.name} (${theme.slug}) v${theme.version}`);
        });

        // Find beauty theme
        const beautyTheme = await prisma.theme.findFirst({
            where: { slug: 'beauty-wellness' }
        });

        if (beautyTheme) {
            console.log('\n✅ Beauty theme found:');
            console.log('   ID:', beautyTheme.id);
            console.log('   Name:', beautyTheme.name);
            console.log('   Version:', beautyTheme.version);
            console.log('   Has config:', !!beautyTheme.configJson);

            if (beautyTheme.configJson) {
                const config = beautyTheme.configJson;
                console.log('   Site name:', config.siteSettings?.siteName);
                console.log('   Primary color:', config.siteSettings?.theme?.colors?.primary);
                console.log('   Sections:', config.sections?.length || 0);
            }
        } else {
            console.log('\n❌ Beauty theme NOT found in database');
            console.log('   Run: node scripts/update-beauty-theme.js');
        }

        // Find Anna Beauty Parlour
        const tenant = await prisma.tenant.findFirst({
            where: { slug: 'anna-beauty-parlour' }
        });

        if (tenant) {
            console.log('\n🏪 Anna Beauty Parlour:');
            console.log('   ID:', tenant.id);
            console.log('   Name:', tenant.name);

            // Check assigned theme
            const tenantTheme = await prisma.tenantTheme.findFirst({
                where: { tenantId: tenant.id, isActive: true },
                include: { theme: true }
            });

            if (tenantTheme) {
                console.log('   ✅ Active theme:', tenantTheme.theme.name);
                console.log('   Theme version:', tenantTheme.theme.version);
            } else {
                console.log('   ❌ No active theme assigned');
                console.log('   Run: node scripts/update-beauty-theme.js');
            }
        } else {
            console.log('\n❌ Anna Beauty Parlour NOT found');
        }

        console.log('\n' + '='.repeat(50));
        console.log('STATUS SUMMARY:');
        console.log('='.repeat(50));

        if (beautyTheme && tenant) {
            const tenantTheme = await prisma.tenantTheme.findFirst({
                where: { tenantId: tenant.id, isActive: true }
            });

            if (tenantTheme && tenantTheme.themeId === beautyTheme.id) {
                console.log('✅ Everything is set up correctly!');
                console.log('   Theme should be visible on storefront');
            } else {
                console.log('⚠️  Theme exists but not assigned to tenant');
                console.log('   Run: node scripts/update-beauty-theme.js');
            }
        } else {
            console.log('❌ Setup incomplete');
            console.log('   Run: node scripts/update-beauty-theme.js');
        }

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await prisma.$disconnect();
    }
}

checkTheme();
