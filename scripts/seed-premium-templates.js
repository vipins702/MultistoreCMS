const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('💎 Seeding $10K Premium SaaS Templates...');

    const templates = [
        {
            name: 'Venture Capital Startup',
            description: 'Ultra-modern, high-conversion landing page with dark-mode aesthetic and crisp typography.',
            category: 'landing',
            isSystem: true,
            content: JSON.stringify({
                elements: [
                    {
                        id: 'hero-vc',
                        type: 'section',
                        props: { backgroundColor: '#09090b', className: 'py-32 px-6 flex items-center justify-center min-h-[85vh] text-center' },
                        children: [
                            {
                                id: 'hero-vc-container',
                                type: 'container',
                                props: { className: 'max-w-4xl mx-auto flex flex-col items-center' },
                                children: [
                                    {
                                        id: 'vc-badge',
                                        type: 'heading',
                                        props: { text: 'Announcing Series A Funding 🚀', level: 'h4', className: 'text-xs font-black uppercase tracking-[0.3em] text-indigo-400 mb-8 px-4 py-2 border border-indigo-500/30 bg-indigo-500/10 rounded-full inline-block' },
                                        children: []
                                    },
                                    {
                                        id: 'vc-h1',
                                        type: 'heading',
                                        props: { text: 'Build the Future of Commerce', level: 'h1', className: 'text-6xl md:text-8xl font-black tracking-tighter text-white mb-8 leading-[1.1]' },
                                        children: []
                                    },
                                    {
                                        id: 'vc-p',
                                        type: 'text',
                                        props: { text: 'The ultimate engine for scaling ambitious brands. No code required. Instant global deployment.', className: 'text-xl text-zinc-400 font-medium max-w-2xl mb-12 leading-relaxed' },
                                        children: []
                                    },
                                    {
                                        id: 'vc-button',
                                        type: 'button',
                                        props: { text: 'Start Building Free →', variant: 'primary', className: 'bg-white text-zinc-950 font-bold px-8 py-4 rounded-xl shadow-[0_0_40px_rgba(255,255,255,0.2)] hover:scale-105 transition-all text-lg' },
                                        children: []
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        id: 'social-proof',
                        type: 'section',
                        props: { backgroundColor: '#ffffff', className: 'py-20 px-6 border-b border-zinc-100' },
                        children: [
                            {
                                id: 'sp-container',
                                type: 'container',
                                props: { className: 'max-w-7xl mx-auto text-center' },
                                children: [
                                    {
                                        id: 'sp-text',
                                        type: 'text',
                                        props: { text: 'TRUSTED BY INNOVATIVE TEAMS WORLDWIDE', className: 'text-xs font-bold uppercase tracking-widest text-zinc-400 mb-10' },
                                        children: []
                                    },
                                    {
                                        id: 'sp-grid',
                                        type: 'columns',
                                        props: { columns: 4, gap: 8 },
                                        children: [
                                            { id: 'logo1', type: 'heading', props: { text: 'ACME CORP', level: 'h3', className: 'text-2xl font-black text-zinc-300' }, children: [] },
                                            { id: 'logo2', type: 'heading', props: { text: 'GLOBEX', level: 'h3', className: 'text-2xl font-black text-zinc-300' }, children: [] },
                                            { id: 'logo3', type: 'heading', props: { text: 'SOYUZ', level: 'h3', className: 'text-2xl font-black text-zinc-300' }, children: [] },
                                            { id: 'logo4', type: 'heading', props: { text: 'INITECH', level: 'h3', className: 'text-2xl font-black text-zinc-300' }, children: [] }
                                        ]
                                    }
                                ]
                            }
                        ]
                    }
                ]
            })
        },
        {
            name: 'Creator "Link in Bio" Pro',
            description: 'A mobile-first, high-conversion link tree for influencers and creators.',
            category: 'profile',
            isSystem: true,
            content: JSON.stringify({
                elements: [
                    {
                        id: 'bio-bg',
                        type: 'section',
                        props: { backgroundColor: '#fdf2f8', className: 'min-h-screen py-16 px-4 flex flex-col items-center' },
                        children: [
                            {
                                id: 'bio-container',
                                type: 'container',
                                props: { className: 'w-full max-w-md mx-auto flex flex-col items-center gap-6' },
                                children: [
                                    {
                                        id: 'avatar',
                                        type: 'image',
                                        props: { src: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=256&h=256&q=80', alt: 'Creator Avatar', className: 'w-32 h-32 rounded-full border-4 border-white shadow-xl object-cover mb-4' },
                                        children: []
                                    },
                                    {
                                        id: 'name',
                                        type: 'heading',
                                        props: { text: '@sarahcreates', level: 'h1', className: 'text-2xl font-black text-pink-950 tracking-tight' },
                                        children: []
                                    },
                                    {
                                        id: 'bio-desc',
                                        type: 'text',
                                        props: { text: 'Fashion • Lifestyle • Tech | Digital Creator based in NYC ✨', className: 'text-pink-900/60 font-medium text-center mb-8' },
                                        children: []
                                    },
                                    {
                                        id: 'link1',
                                        type: 'button',
                                        props: { text: 'Shop My Amazon Store', variant: 'primary', className: 'w-full py-4 bg-white text-pink-950 rounded-2xl shadow-sm border border-pink-100 hover:scale-105 transition-transform font-bold text-lg' },
                                        children: []
                                    },
                                    {
                                        id: 'link2',
                                        type: 'button',
                                        props: { text: 'Watch Latest YouTube Video', variant: 'primary', className: 'w-full py-4 bg-white text-pink-950 rounded-2xl shadow-sm border border-pink-100 hover:scale-105 transition-transform font-bold text-lg' },
                                        children: []
                                    },
                                    {
                                        id: 'link3',
                                        type: 'button',
                                        props: { text: 'Join My Newsletter', variant: 'primary', className: 'w-full py-4 bg-pink-600 text-white rounded-2xl shadow-lg shadow-pink-500/30 hover:scale-105 transition-transform font-bold text-lg' },
                                        children: []
                                    }
                                ]
                            }
                        ]
                    }
                ]
            })
        },
        {
            name: 'Luxury Product Showcase',
            description: 'Apple-style dramatic product reveal with deep blacks and extreme focus.',
            category: 'product',
            isSystem: true,
            content: JSON.stringify({
                elements: [
                    {
                        id: 'lux-hero',
                        type: 'section',
                        props: { backgroundColor: '#000000', className: 'min-h-[100vh] py-32 px-6 flex flex-col items-center justify-center text-center overflow-hidden' },
                        children: [
                            {
                                id: 'lux-title',
                                type: 'heading',
                                props: { text: 'Pro Vision.', level: 'h1', className: 'text-7xl md:text-9xl font-semibold tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-neutral-600 mb-8' },
                                children: []
                            },
                            {
                                id: 'lux-subtitle',
                                type: 'text',
                                props: { text: 'Mind-blowing performance. Boundary-pushing design.', className: 'text-2xl text-neutral-400 font-medium mb-16' },
                                children: []
                            },
                            {
                                id: 'lux-img',
                                type: 'image',
                                props: { src: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=1200&q=80', alt: 'Premium Product', className: 'max-w-4xl w-full mx-auto rounded-3xl shadow-[0_0_100px_rgba(255,255,255,0.1)]' },
                                children: []
                            }
                        ]
                    }
                ]
            })
        }
    ];

    for (const template of templates) {
        await prisma.pageTemplate.create({
            data: template
        });
        console.log(`✅ Seeded premium template: ${template.name}`);
    }

    console.log('💎 Premium Templates successfully injected into the system.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });