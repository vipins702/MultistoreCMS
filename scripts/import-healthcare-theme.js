// Script to import Healthcare Medical theme into database
// Run with: node scripts/import-healthcare-theme.js

const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

async function importHealthcareTheme() {
    console.log('🏥 Importing Healthcare Medical Theme...');

    try {
        // Read theme configuration
        const themePath = path.join(__dirname, '..', 'themes', 'healthcare-medical.json');
        const configJson = fs.readFileSync(themePath, 'utf-8');
        const config = JSON.parse(configJson);

        // Check if theme already exists
        const existingTheme = await prisma.theme.findUnique({
            where: { slug: 'healthcare-medical' }
        });

        if (existingTheme) {
            console.log('📝 Theme already exists, updating...');
            const updatedTheme = await prisma.theme.update({
                where: { id: existingTheme.id },
                data: {
                    name: 'Healthcare Medical',
                    description: 'Professional B2B medical disposables theme with quote forms, compliance certifications, and global export features.',
                    thumbnail: 'https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?w=400&h=300&fit=crop',
                    category: 'healthcare',
                    configJson: configJson,
                    isPremium: false,
                    isActive: true,
                    updatedAt: new Date()
                }
            });
            console.log('✅ Theme updated:', updatedTheme.id);
            return updatedTheme;
        }

        // Create new theme
        const theme = await prisma.theme.create({
            data: {
                name: 'Healthcare Medical',
                slug: 'healthcare-medical',
                version: '1.0.0',
                description: 'Professional B2B medical disposables theme with quote forms, compliance certifications, and global export features.',
                thumbnail: 'https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?w=400&h=300&fit=crop',
                category: 'healthcare',
                configJson: configJson,
                isPremium: false,
                isActive: true
            }
        });

        console.log('✅ Healthcare theme created successfully!');
        console.log('   Theme ID:', theme.id);
        console.log('   Theme Slug:', theme.slug);
        console.log('');
        console.log('📋 To assign this theme to a tenant, run:');
        console.log('   node scripts/assign-theme-to-tenant.js <tenant-slug> healthcare-medical');

        return theme;
    } catch (error) {
        console.error('❌ Error importing theme:', error);
        throw error;
    } finally {
        await prisma.$disconnect();
    }
}

importHealthcareTheme()
    .then(() => {
        console.log('\n🎉 Done!');
        process.exit(0);
    })
    .catch((error) => {
        console.error('Failed:', error);
        process.exit(1);
    });
