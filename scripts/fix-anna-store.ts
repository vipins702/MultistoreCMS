import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function fixAnnaBeautyParlour() {
    console.log("🔧 Fixing Anna Beauty Parlour store...\n");

    try {
        // 1. Find the tenant
        const tenant = await prisma.tenant.findFirst({
            where: {
                OR: [
                    { name: { contains: "Anna" } },
                    { slug: { contains: "anna" } },
                ],
            },
        });

        if (!tenant) {
            console.log("❌ Tenant 'Anna Beauty Parlour' not found");
            return;
        }

        console.log(`✅ Found tenant: ${tenant.name} (ID: ${tenant.id})`);

        // 2. Find the Fashion Modern theme
        const fashionTheme = await prisma.theme.findFirst({
            where: { slug: "fashion-modern" },
        });

        if (!fashionTheme) {
            console.log("❌ Fashion Modern theme not found. Running seed first...");
            return;
        }

        console.log(`✅ Found theme: ${fashionTheme.name} (ID: ${fashionTheme.id})`);

        // 3. Update tenant's activeThemeId
        await prisma.tenant.update({
            where: { id: tenant.id },
            data: { activeThemeId: fashionTheme.id },
        });

        console.log(`✅ Updated tenant activeThemeId to: ${fashionTheme.id}`);

        // 4. Check if TenantTheme relationship exists
        const existingRelation = await prisma.tenantTheme.findFirst({
            where: {
                tenantId: tenant.id,
                themeId: fashionTheme.id,
            },
        });

        if (existingRelation) {
            console.log(`✅ TenantTheme relationship already exists`);
        } else {
            // 5. Create TenantTheme relationship
            await prisma.tenantTheme.create({
                data: {
                    tenantId: tenant.id,
                    themeId: fashionTheme.id,
                    isActive: true,
                },
            });

            console.log(`✅ Created TenantTheme relationship`);
        }

        // 6. Verify the fix
        const updatedTenant = await prisma.tenant.findUnique({
            where: { id: tenant.id },
            include: {
                themes: {
                    include: {
                        theme: true,
                    },
                },
            },
        });

        console.log("\n📊 Final Status:");
        console.log(`   Store Name: ${updatedTenant?.name}`);
        console.log(`   Active Theme ID: ${updatedTenant?.activeThemeId}`);
        console.log(`   Theme Relationships: ${updatedTenant?.themes.length}`);
        if (updatedTenant?.themes.length) {
            updatedTenant.themes.forEach((t) => {
                console.log(`     - ${t.theme.name} (Active: ${t.isActive})`);
            });
        }

        console.log("\n🎉 Anna Beauty Parlour has been fixed successfully!");
        console.log("   ✅ Fashion Modern theme is now active");
        console.log("   ✅ TenantTheme relationship created");
    } catch (error) {
        console.error("❌ Error:", error);
    } finally {
        await prisma.$disconnect();
    }
}

fixAnnaBeautyParlour();
