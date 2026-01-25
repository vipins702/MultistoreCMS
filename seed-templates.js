const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Seeding Stunning Templates...');

    const templates = [
        {
            name: 'Flash Sale Pulse',
            description: 'High-conversion sales page with countdown, hero banner, and limited-time offer grid.',
            category: 'sales',
            isSystem: true,
            content: JSON.stringify({
                elements: [
                    { id: 'h1', type: 'heading', props: { content: 'MIDNIGHT FLASH SALE', level: 1, textAlign: 'center', color: '#ef4444' } },
                    { id: 'p1', type: 'text', props: { content: 'Everything must go. Up to 70% off for the next 4 hours only!', textAlign: 'center' } },
                    { id: 'b1', type: 'button', props: { label: 'SHOP THE SALE NOW', variant: 'primary', width: 'full' } },
                    { id: 'g1', type: 'grid', props: { columns: 3, gap: 4 } }
                ]
            })
        },
        {
            name: 'Minimalist Portfolio',
            description: 'Clean, spacious layout for showcase or brand story.',
            category: 'landing',
            isSystem: true,
            content: JSON.stringify({
                elements: [
                    { id: 'hero', type: 'hero', props: { title: 'Crafting Digital Excellence', subtitle: 'Design. Strategy. Results.', buttonLabel: 'Our Story' } },
                    { id: 'txt1', type: 'text', props: { content: 'We believe in the power of simplicity. Every pixel has a purpose.', textAlign: 'center' } }
                ]
            })
        }
    ];

    for (const t of templates) {
        await prisma.pageTemplate.upsert({
            where: { id: t.name }, // This is a hack for seeding
            update: t,
            create: t,
        }).catch(async (e) => {
            // If ID check fails (since name isn't unique ID), just create
            await prisma.pageTemplate.create({ data: t });
        });
    }

    console.log('Templates seeded successfully.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
