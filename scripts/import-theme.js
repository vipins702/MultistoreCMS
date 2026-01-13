const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function importTheme(themeJsonPath) {
    try {
        console.log('📦 Reading theme file...');

        // Read theme JSON
        const themeData = JSON.parse(fs.readFileSync(themeJsonPath, 'utf8'));

        console.log('✅ Theme loaded:', themeData.siteSettings?.siteName || 'Unknown');

        // Create theme in database
        const theme = await prisma.theme.create({
            data: {
                name: themeData.siteSettings?.siteName || 'Imported Theme',
                slug: themeData.siteSettings?.siteName?.toLowerCase().replace(/\s+/g, '-') || 'imported-theme',
                version: '1.0.0',
                description: themeData.seo?.global?.defaultDescription || 'Imported theme',
                configJson: themeData,
                category: 'beauty', // Can be extracted from theme
                isActive: true,
            }
        });

        console.log('🎨 Theme created in database:', theme.name);
        console.log('   ID:', theme.id);
        console.log('   Slug:', theme.slug);

        return theme;
    } catch (error) {
        console.error('❌ Error importing theme:', error);
        throw error;
    }
}

async function assignThemeToTenant(themeId, tenantId) {
    try {
        console.log('🔗 Assigning theme to tenant...');

        // Deactivate current theme
        await prisma.tenantTheme.updateMany({
            where: { tenantId, isActive: true },
            data: { isActive: false }
        });

        // Activate new theme
        const tenantTheme = await prisma.tenantTheme.create({
            data: {
                tenantId,
                themeId,
                isActive: true
            }
        });

        console.log('✅ Theme assigned and activated');

        return tenantTheme;
    } catch (error) {
        console.error('❌ Error assigning theme:', error);
        throw error;
    }
}

async function main() {
    const args = process.argv.slice(2);

    if (args.length === 0) {
        console.log('Usage: node scripts/import-theme.js <path-to-theme.json> [tenantId]');
        console.log('Example: node scripts/import-theme.js themes/luxe-beauty.json');
        process.exit(1);
    }

    const themeJsonPath = args[0];
    const tenantId = args[1];

    if (!fs.existsSync(themeJsonPath)) {
        console.error('❌ Theme file not found:', themeJsonPath);
        process.exit(1);
    }

    const theme = await importTheme(themeJsonPath);

    if (tenantId) {
        await assignThemeToTenant(theme.id, tenantId);
    } else {
        console.log('\n💡 To assign this theme to a tenant, run:');
        console.log(`   node scripts/assign-theme.js ${theme.id} <tenantId>`);
    }

    console.log('\n🎉 Theme import complete!');
}

main()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
