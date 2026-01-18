const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    const tenants = await prisma.tenant.findMany();

    for (const tenant of tenants) {
        // Check if tenant has a home page
        const homePage = await prisma.page.findFirst({
            where: {
                tenantId: tenant.id,
                slug: 'home'
            }
        });

        if (!homePage) {
            console.log(`Creating Home page for ${tenant.name}...`);
            await prisma.page.create({
                data: {
                    tenantId: tenant.id,
                    title: "Home",
                    slug: "home",
                    isActive: true,
                    content: JSON.stringify({
                        sections: [
                            {
                                id: `hero-${Date.now()}`,
                                type: "hero",
                                enabled: true,
                                settings: {
                                    slides: [{
                                        title: `Welcome to ${tenant.name}`,
                                        subtitle: "Experience premium commerce redefined.",
                                        image: ""
                                    }]
                                }
                            }
                        ]
                    })
                }
            });
        } else {
            console.log(`Home page already exists for ${tenant.name}`);
        }
    }
}

main()
    .catch(e => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
