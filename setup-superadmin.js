const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
    console.log("🚀 Starting System Initialization...");

    // 1. Ensure a 'System' or 'Platform' Tenant exists for the Super Admin
    let platformTenant = await prisma.tenant.findUnique({
        where: { slug: 'platform' }
    });

    if (!platformTenant) {
        platformTenant = await prisma.tenant.create({
            data: {
                name: "MetaStore Platform",
                slug: "platform",
                primaryColor: "#4F46E5",
                country: "Global",
                currency: "USD",
                settings: {}
            }
        });
        console.log("✅ Platform Tenant created.");
    }

    // 2. Create the Super Admin User
    const superAdminEmail = "superadmin@metastore.com";
    const hashedPassword = await bcrypt.hash("SuperAdmin@2025", 12);

    const superAdmin = await prisma.user.upsert({
        where: {
            tenantId_email: {
                tenantId: platformTenant.id,
                email: superAdminEmail
            }
        },
        update: {
            role: "SUPER_ADMIN",
            password: hashedPassword
        },
        create: {
            tenantId: platformTenant.id,
            email: superAdminEmail,
            name: "Platform Master",
            password: hashedPassword,
            role: "SUPER_ADMIN",
            status: "active"
        }
    });

    console.log("✅ Super Admin User Created/Updated.");
    console.log("------------------------------------------");
    console.log(`Email: ${superAdminEmail}`);
    console.log(`Password: SuperAdmin@2025`);
    console.log(`Tenant Slug: ${platformTenant.slug}`);
    console.log("------------------------------------------");

    // 3. Ensure System Settings table is initialized with Multi-Model Support
    const defaultSettings = [
        { key: 'GEMINI_API_KEY', value: '', group: 'ai', label: 'Gemini API Key' },
        { key: 'GEMINI_MODEL_TEXT', value: 'gemini-1.5-flash', group: 'ai', label: 'Gemini Text Model' },
        { key: 'OPENAI_API_KEY', value: '', group: 'ai', label: 'OpenAI API Key' },
        { key: 'OPENAI_MODEL_TEXT', value: 'gpt-4o', group: 'ai', label: 'OpenAI Text Model' },
        { key: 'ANTHROPIC_API_KEY', value: '', group: 'ai', label: 'Anthropic API Key' },
        { key: 'ANTHROPIC_MODEL_TEXT', value: 'claude-3-5-sonnet-latest', group: 'ai', label: 'Anthropic Text Model' },
        { key: 'DEFAULT_AI_PROVIDER', value: 'google', group: 'ai', label: 'Default AI Provider' }
    ];

    for (const setting of defaultSettings) {
        await prisma.systemSetting.upsert({
            where: { key: setting.key },
            update: {},
            create: setting
        });
    }

    console.log("✅ Global AI Infrastructure (Multi-Model) initialized.");
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
