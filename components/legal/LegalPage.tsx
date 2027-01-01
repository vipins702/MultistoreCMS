import Link from "next/link";
import { ReactNode } from "react";
import { siteConfig } from "@/lib/site-config";

const footerLinks = [
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
    { href: "/privacy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
    { href: "/refund-policy", label: "Refund Policy" },
];

export default function LegalPage({
    title,
    intro,
    showUpdated = true,
    children,
}: {
    title: string;
    intro?: string;
    showUpdated?: boolean;
    children: ReactNode;
}) {
    return (
        <div className="min-h-screen bg-[#06060a] text-slate-300">
            <header className="border-b border-white/[0.06]">
                <div className="max-w-3xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="text-lg font-bold text-white tracking-tight">
                        Store<span className="text-indigo-400">Fleet</span>
                    </Link>
                    <Link href="/onboarding" className="text-sm font-semibold text-indigo-300 hover:text-white">
                        Create your store
                    </Link>
                </div>
            </header>

            <main className="max-w-3xl mx-auto px-6 py-12 md:py-16">
                <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight mb-3">{title}</h1>
                {showUpdated && (
                    <p className="text-sm text-slate-500 mb-8">Last updated: {siteConfig.policiesUpdated}</p>
                )}
                {intro && <p className="text-base text-slate-400 leading-relaxed mb-10">{intro}</p>}
                <div className="legal-content space-y-8 text-[15px] leading-relaxed">{children}</div>
            </main>

            <footer className="border-t border-white/[0.06]">
                <div className="max-w-3xl mx-auto px-6 py-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500">
                    {footerLinks.map((l) => (
                        <Link key={l.href} href={l.href} className="hover:text-white">
                            {l.label}
                        </Link>
                    ))}
                    <span className="w-full text-slate-600">
                        &copy; {new Date().getFullYear()} {siteConfig.brand}
                    </span>
                </div>
            </footer>
        </div>
    );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
    return (
        <section>
            <h2 className="text-xl font-semibold text-white mb-3">{title}</h2>
            <div className="space-y-3 text-slate-400">{children}</div>
        </section>
    );
}
