require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log("🔍 Checking state for 'cake-studio-my-brown'...");

    const tenant = await prisma.tenant.findUnique({
        where: { slug: 'cake-studio-my-brown' },
        include: {
            users: true,
            themes: { include: { theme: true } },
            pages: true,
            categories: true
        }
    });

    if (!tenant) {
        console.log("❌ Tenant 'cake-studio-my-brown' NOT FOUND.");
        return;
    }

    console.log("✅ Tenant Found:", {
        id: tenant.id,
        name: tenant.name,
        slug: tenant.slug,
        email: tenant.email,
        activeThemeId: tenant.activeThemeId
    });

    console.log(`\n👥 Users found: ${tenant.users.length}`);
    tenant.users.forEach(u => console.log(` - ${u.email} (${u.role})`));

    console.log(`\n🎨 Themes found: ${tenant.themes.length}`);
    tenant.themes.forEach(t => console.log(` - ${t.theme.slug} (Active: ${t.isActive})`));

    console.log(`\n📄 Pages found: ${tenant.pages.length}`);
    tenant.pages.forEach(p => console.log(` - ${p.slug} (${p.title})`));

    console.log(`\n📂 Categories found: ${tenant.categories.length}`);
    tenant.categories.forEach(c => console.log(` - ${c.slug}`));
}

main()
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());
