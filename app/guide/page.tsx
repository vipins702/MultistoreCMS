import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
    title: "How to Manage Multiple E-commerce Stores | StoreFleet Guide",
    description: "A practical guide to building and running multiple online stores from a single dashboard. No coding required.",
    openGraph: {
        title: "How to Manage Multiple E-commerce Stores",
        description: "A practical guide to building and running multiple online stores from a single dashboard.",
        type: "article",
    }
};

export default function GuidePage() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Article",
        "headline": "How to Manage Multiple E-commerce Stores",
        "description": "A practical guide to building and running multiple online stores from a single dashboard. No coding required.",
        "author": {
            "@type": "Organization",
            "name": "StoreFleet"
        },
        "publisher": {
            "@type": "Organization",
            "name": "StoreFleet",
            "logo": {
                "@type": "ImageObject",
                "url": "https://yourdomain.com/logo.png"
            }
        },
        "datePublished": new Date().toISOString().split('T')[0],
    };

    return (
        <div className="min-h-screen bg-[#FAFAFA] font-sans selection:bg-indigo-100 selection:text-indigo-900 pb-20">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            {/* Simple Navigation */}
            <nav className="border-b border-slate-200 bg-white sticky top-0 z-50">
                <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="font-black text-xl text-slate-900 tracking-tight">
                        Store<span className="text-indigo-600">Fleet</span>
                    </Link>
                    <Link href="/onboarding" className="text-sm font-bold bg-slate-900 text-white px-4 py-2 rounded-lg hover:bg-slate-800 transition-colors">
                        Start Building
                    </Link>
                </div>
            </nav>

            {/* Article Content - Human Written Tone */}
            <article className="max-w-2xl mx-auto px-6 mt-16">
                <header className="mb-12">
                    <h1 className="text-4xl md:text-5xl font-black text-slate-900 tracking-tight leading-[1.1] mb-6">
                        How to manage multiple e-commerce stores without losing your mind
                    </h1>
                    <div className="flex items-center gap-3 text-sm font-semibold text-slate-500">
                        <span>By The StoreFleet Team</span>
                        <span>•</span>
                        <span>5 min read</span>
                    </div>
                </header>

                <div className="prose prose-lg prose-slate max-w-none text-slate-700 font-medium">
                    <p className="text-xl text-slate-600 leading-relaxed mb-8">
                        If you run a marketing agency or own several brands, you know the headache of jumping between different website builders. You log out of one client account just to log into another. You pay for ten different hosting plans. It gets expensive and annoying very fast.
                    </p>

                    <h2 className="text-2xl font-black text-slate-900 mt-12 mb-4 tracking-tight">The problem with standard store builders</h2>
                    <p className="mb-6">
                        Most platforms are built for one person running one shop. They want you to buy a new subscription for every new brand you launch.
                    </p>
                    <p className="mb-6">
                        When you need to update a product price on Store A, check an order on Store B, and design a new landing page for Store C, you end up with twenty tabs open. This wastes time. You need a system that puts everything in one place.
                    </p>

                    <h2 className="text-2xl font-black text-slate-900 mt-12 mb-4 tracking-tight">The multi-store approach</h2>
                    <p className="mb-6">
                        We built a single dashboard that acts as a control room. From this one screen, you can click a dropdown menu and instantly switch between all your websites.
                    </p>
                    
                    <ul className="space-y-4 my-8 list-none pl-0">
                        <li className="flex gap-3">
                            <span className="text-indigo-600 font-bold">1.</span>
                            <span><strong>One login.</strong> You sign in once. You see all your client stores lined up.</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-indigo-600 font-bold">2.</span>
                            <span><strong>Global templates.</strong> Build a layout you like? Save it and copy it directly to your other stores with one click.</span>
                        </li>
                        <li className="flex gap-3">
                            <span className="text-indigo-600 font-bold">3.</span>
                            <span><strong>Centralized data.</strong> View sales, orders, and customer data for the entire network at once.</span>
                        </li>
                    </ul>

                    <h2 className="text-2xl font-black text-slate-900 mt-12 mb-4 tracking-tight">How to set up your first store today</h2>
                    <p className="mb-6">
                        You do not need to know how to code. You do not need to hire a developer. Follow these steps:
                    </p>

                    <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm my-8">
                        <h3 className="font-bold text-slate-900 mb-2">Step 1: Pick your industry</h3>
                        <p className="text-slate-600 text-sm mb-6">Choose whether you are selling clothes, medical supplies, or digital products. The system will set up the right features for you automatically.</p>
                        
                        <h3 className="font-bold text-slate-900 mb-2">Step 2: Let the engine write your copy</h3>
                        <p className="text-slate-600 text-sm mb-6">Type in what you sell. The AI tool will read your products and write actual paragraphs for your website. No generic placeholder text.</p>

                        <h3 className="font-bold text-slate-900 mb-2">Step 3: Drag and drop your design</h3>
                        <p className="text-slate-600 text-sm">Click on the visual editor. Move images and text blocks exactly where you want them. Hit publish.</p>
                    </div>

                    <h2 className="text-2xl font-black text-slate-900 mt-12 mb-4 tracking-tight">Ready to stop paying for separate hosting?</h2>
                    <p className="mb-8">
                        Stop juggling passwords. Move all your brands to a single, fast platform designed for scale.
                    </p>

                    <Link href="/onboarding" className="inline-block bg-indigo-600 text-white font-bold px-8 py-4 rounded-xl hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-600/20">
                        Create Your First Store Free →
                    </Link>
                </div>
            </article>
        </div>
    );
}
