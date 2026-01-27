const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('Seeding Stunning Templates...');

    const templates = [
        {
            name: 'Flash Sale (High Voltage)',
            description: 'Red-hot conversion layout with a high-impact hero, urgent CTAs, and a product grid.',
            category: 'sales',
            isSystem: true,
            content: JSON.stringify({
                elements: [
                    {
                        id: 'section-sale-1',
                        type: 'section',
                        props: { backgroundColor: '#7c3aed', className: 'py-20 px-4 text-white rounded-[4rem] my-10 shadow-2xl overflow-hidden relative' },
                        children: [
                            {
                                id: 'cols-sale-1',
                                type: 'columns',
                                props: { columns: 2, gap: 12 },
                                children: [
                                    {
                                        id: 'container-sale-left',
                                        type: 'container',
                                        props: { className: 'flex flex-col justify-center' },
                                        children: [
                                            { id: 'h-sale-1', type: 'heading', props: { text: 'MIDNIGHT FLASH', level: 'h1', className: 'text-7xl font-black italic tracking-tighter mb-4 text-white' }, children: [] },
                                            { id: 'p-sale-1', type: 'paragraph', props: { text: 'The clock is ticking. Grab the season\'s bestsellers at a fraction of the cost. Once they\'re gone, they\'re gone.', className: 'text-lg opacity-80 mb-8 font-medium' }, children: [] },
                                            { id: 'btn-sale-1', type: 'button', props: { text: 'SHOP THE CHAOS →', variant: 'primary', size: 'large', className: 'bg-white text-indigo-600 font-black rounded-2xl hover:bg-slate-50 transition-all' }, children: [] }
                                        ]
                                    },
                                    {
                                        id: 'img-sale-1',
                                        type: 'image',
                                        props: { src: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&q=80&w=1000', alt: 'Flash Sale Banner', rounded: true, className: 'shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-700' },
                                        children: []
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        id: 'section-sale-2',
                        type: 'section',
                        props: { backgroundColor: '#ffffff', className: 'py-12' },
                        children: [
                            { id: 'h-sale-2', type: 'heading', props: { text: 'STUNNING DEALS', level: 'h2', align: 'center', className: 'text-4xl font-black tracking-tighter mb-12 italic' }, children: [] },
                            { id: 'grid-sale-1', type: 'product-grid', props: { source: 'featured', columns: 4, limit: 4, showPrice: true }, children: [] }
                        ]
                    }
                ]
            })
        },
        {
            name: 'Modern Home (Luxury)',
            description: 'Minimalist luxury home page with full-width video/hero, brand values, and bestselling slider.',
            category: 'landing',
            isSystem: true,
            content: JSON.stringify({
                elements: [
                    {
                        id: 'section-home-1',
                        type: 'section',
                        props: { className: 'py-0 px-0' },
                        children: [
                            {
                                id: 'container-home-hero',
                                type: 'container',
                                props: { className: 'relative h-[80vh] w-full flex items-center justify-center text-center overflow-hidden' },
                                children: [
                                    { id: 'bg-home-hero', type: 'image', props: { src: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=2000', className: 'absolute inset-0 w-full h-full object-cover brightness-50' }, children: [] },
                                    {
                                        id: 'content-home-hero',
                                        type: 'container',
                                        props: { className: 'relative z-10 max-w-3xl px-8' },
                                        children: [
                                            { id: 'h-home-1', type: 'heading', props: { text: 'Elegance Redefined', level: 'h1', align: 'center', className: 'text-white text-8xl font-thin tracking-widest mb-6' }, children: [] },
                                            { id: 'p-home-1', type: 'paragraph', props: { text: 'Discover the new collection where minimalism meets artisanal craftsmanship.', align: 'center', className: 'text-white/70 text-xl font-light tracking-wide mb-10' }, children: [] },
                                            { id: 'btn-home-1', type: 'button', props: { text: 'COLLECTION 2026', variant: 'outline', className: 'border-white text-white rounded-full px-12 py-4 font-black tracking-[0.4em] hover:bg-white hover:text-black transition-all' }, children: [] }
                                        ]
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        id: 'section-home-2',
                        type: 'section',
                        props: { className: 'py-20 bg-slate-50' },
                        children: [
                            { id: 'h-home-3', type: 'heading', props: { text: 'CURATED ESSENTIALS', level: 'h2', align: 'center', className: 'text-2xl font-black tracking-[0.2em] mb-12 opacity-30 uppercase' }, children: [] },
                            { id: 'slider-home-1', type: 'product-slider', props: { source: 'newest', limit: 8 }, children: [] }
                        ]
                    }
                ]
            })
        },
        {
            name: 'Brand Story (Antigravity)',
            description: 'Tell your story with high-resolution media and elegant typography hooks.',
            category: 'general',
            isSystem: true,
            content: JSON.stringify({
                elements: [
                    {
                        id: 'section-story-1',
                        type: 'section',
                        props: { className: 'py-32 bg-white' },
                        children: [
                            {
                                id: 'cols-story-1',
                                type: 'columns',
                                props: { columns: 2, gap: 16 },
                                children: [
                                    {
                                        id: 'img-story-1',
                                        type: 'image',
                                        props: { src: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&q=80&w=1000', rounded: true, className: 'shadow-2xl' },
                                        children: []
                                    },
                                    {
                                        id: 'container-story-right',
                                        type: 'container',
                                        props: { className: 'flex flex-col justify-center' },
                                        children: [
                                            { id: 'h-story-1', type: 'heading', props: { text: 'Our Philosophy', level: 'h2', className: 'text-5xl font-black italic tracking-tighter mb-6' }, children: [] },
                                            { id: 'p-story-1', type: 'paragraph', props: { text: 'We didn\'t set out to build another marketplace. we set out to build a platform for reality-bending commerce. Every product in our catalog holds a piece of our future.', className: 'text-lg leading-relaxed text-slate-500 mb-8' }, children: [] },
                                            {
                                                id: 'stats-story-1',
                                                type: 'columns',
                                                props: { columns: 3 },
                                                children: [
                                                    { id: 'stat-1', type: 'container', props: {}, children: [{ id: 'stat-h-1', type: 'heading', props: { text: '12k+', level: 'h4', className: 'text-indigo-600 font-900' }, children: [] }, { id: 'stat-p-1', type: 'paragraph', props: { text: 'Artisans', className: 'text-[10px] font-black uppercase opacity-40' }, children: [] }] },
                                                    { id: 'stat-2', type: 'container', props: {}, children: [{ id: 'stat-h-2', type: 'heading', props: { text: '40+', level: 'h4', className: 'text-indigo-600 font-900' }, children: [] }, { id: 'stat-p-2', type: 'paragraph', props: { text: 'Planets', className: 'text-[10px] font-black uppercase opacity-40' }, children: [] }] },
                                                    { id: 'stat-3', type: 'container', props: {}, children: [{ id: 'stat-h-3', type: 'heading', props: { text: '99.9%', level: 'h4', className: 'text-indigo-600 font-900' }, children: [] }, { id: 'stat-p-3', type: 'paragraph', props: { text: 'Gravity', className: 'text-[10px] font-black uppercase opacity-40' }, children: [] }] }
                                                ]
                                            }
                                        ]
                                    }
                                ]
                            }
                        ]
                    }
                ]
            })
        }
    ];

    for (const t of templates) {
        await prisma.pageTemplate.upsert({
            where: { id: t.name }, // This is a hack for seeding if you change to name as id
            update: t,
            create: t,
        }).catch(async (e) => {
            // Find by name first
            const existing = await prisma.pageTemplate.findFirst({ where: { name: t.name } });
            if (existing) {
                await prisma.pageTemplate.update({ where: { id: existing.id }, data: t });
            } else {
                await prisma.pageTemplate.create({ data: t });
            }
        });
    }

    console.log('Templates seeded successfully.');
}

main().catch(console.error).finally(() => prisma.$disconnect());
