const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function checkThemeStructure() {
    try {
        // Get Anna Beauty tenant
        const tenant = await prisma.tenant.findFirst({
            where: { slug: 'anna-beauty-parlour' }
        });

        if (!tenant) {
            console.log('❌ Tenant not found');
            return;
        }

        // Get active theme
        const tenantTheme = await prisma.tenantTheme.findFirst({
            where: { tenantId: tenant.id, isActive: true },
            include: { theme: true }
        });

        if (!tenantTheme) {
            console.log('❌ No active theme');
            return;
        }

        console.log('📋 Theme Structure Check:\n');
        console.log('Theme Name:', tenantTheme.theme.name);
        console.log('Theme Version:', tenantTheme.theme.version);

        // Parse configJson (it's a string in SQLite)
        const config = JSON.parse(tenantTheme.theme.configJson);

        console.log('\n🎨 Config Structure:');
        console.log('- siteSettings:', !!config.siteSettings);
        console.log('  - siteName:', config.siteSettings?.siteName);
        console.log('  - theme:', !!config.siteSettings?.theme);
        console.log('    - colors:', !!config.siteSettings?.theme?.colors);
        console.log('      - primary:', config.siteSettings?.theme?.colors?.primary);
        console.log('      - background:', config.siteSettings?.theme?.colors?.background);
        console.log('\n📦 Sections:', config.sections?.length || 0);

        if (config.sections) {
            config.sections.forEach((section, i) => {
                console.log(`  ${i + 1}. ${section.type} (${section.enabled ? 'enabled' : 'disabled'})`);
                if (section.title) console.log(`     Title: "${section.title}"`);
            });
        }

        console.log('\n✅ Theme is in database!');
        console.log('\n💡 Issue: StorefrontClient needs to read these values');

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

checkThemeStructure();
