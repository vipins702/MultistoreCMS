"use client";

/**
 * Section components for the niche themes made for Instagram sellers
 * (Bakery and Jewellery). Colours and fonts come from the theme's CSS
 * variables; `settings.variant` picks the shape language:
 *   - "bakery": soft, rounded, warm
 *   - "jewellery": fine lines, square corners, serif headings, centred
 * Everything is laid out for small phones first, since buyers arrive from
 * Instagram on mobile.
 */
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { toWhatsAppNumber, whatsappLink } from "@/lib/whatsapp";

type Variant = "bakery" | "jewellery";

const look = (variant: Variant) =>
    variant === "jewellery"
        ? {
            radius: "rounded-none",
            card: "border niche-border bg-white",
            button: "rounded-none uppercase tracking-[0.2em] text-xs",
            heading: "font-normal tracking-wide",
            eyebrow: "uppercase tracking-[0.35em] text-[11px]",
        }
        : {
            radius: "rounded-3xl",
            card: "bg-white shadow-sm",
            button: "rounded-full text-sm",
            heading: "font-bold",
            eyebrow: "uppercase tracking-widest text-xs font-semibold",
        };

const rupees = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const placeholderIcon = (variant: Variant) => (variant === "jewellery" ? "💍" : "🎂");

export function NicheHeader({ settings = {}, tenant, slug }: any) {
    const variant: Variant = settings.variant || "bakery";
    const { itemCount } = useCart();
    return (
        <header className="sticky top-0 z-50 bg-[color:var(--color-background)] backdrop-blur border-b niche-border-soft">
            {settings.announcement && (
                <div className="bg-[color:var(--color-primary)] text-[color:var(--color-secondary)] text-center text-xs py-2 px-4">
                    {settings.announcement}
                </div>
            )}
            <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
                <Link
                    href={`/store/${slug}`}
                    className={`text-xl md:text-2xl text-[color:var(--color-text)] truncate ${variant === "jewellery" ? "tracking-[0.25em] uppercase" : "font-bold"}`}
                    style={{ fontFamily: "var(--font-heading)" }}
                >
                    {tenant.logo ? <img src={tenant.logo} alt={tenant.name} className="h-9 w-auto" /> : tenant.name}
                </Link>
                <nav className="flex items-center gap-5 text-sm text-[color:var(--color-text)]">
                    <a href={`/store/${slug}#shop`} className="hidden sm:inline hover:opacity-70">Shop</a>
                    <Link href={`/store/${slug}/cart`} className="relative hover:opacity-70" aria-label="Cart">
                        <span className="text-xl">🛍️</span>
                        {itemCount > 0 && (
                            <span className="absolute -top-1 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-[color:var(--color-primary)] text-[color:var(--color-secondary)] text-[10px] flex items-center justify-center">
                                {itemCount}
                            </span>
                        )}
                    </Link>
                </nav>
            </div>
        </header>
    );
}

export function NicheHero({ settings = {}, tenant, products = [], slug }: any) {
    const variant: Variant = settings.variant || "bakery";
    const l = look(variant);
    const image = settings.image || products.find((p: any) => p.images?.[0]?.url)?.images?.[0]?.url;
    return (
        <section className="bg-[color:var(--color-accent)]">
            <div className={`max-w-6xl mx-auto px-4 py-10 md:py-20 grid md:grid-cols-2 gap-8 items-center ${variant === "jewellery" ? "text-center md:text-left" : ""}`}>
                <div>
                    {settings.eyebrow && <p className={`${l.eyebrow} text-[color:var(--color-primary)] mb-4`}>{settings.eyebrow}</p>}
                    <h1
                        className={`text-4xl md:text-6xl leading-tight text-[color:var(--color-text)] mb-5 ${l.heading}`}
                        style={{ fontFamily: "var(--font-heading)" }}
                    >
                        {settings.title || tenant.name}
                    </h1>
                    {settings.subtitle && (
                        <p className="text-base md:text-lg text-[color:var(--color-text-secondary)] mb-8 max-w-md mx-auto md:mx-0">{settings.subtitle}</p>
                    )}
                    <a
                        href="#shop"
                        className={`inline-block px-8 py-4 bg-[color:var(--color-primary)] text-[color:var(--color-secondary)] font-semibold hover:opacity-90 ${l.button}`}
                    >
                        {settings.buttonText || "Shop now"}
                    </a>
                </div>
                <div className={`aspect-square md:aspect-[4/5] overflow-hidden ${l.radius} niche-tint flex items-center justify-center`}>
                    {image ? (
                        <img src={image} alt={settings.title || tenant.name} className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-8xl opacity-60">{placeholderIcon(variant)}</span>
                    )}
                </div>
            </div>
        </section>
    );
}

export function NicheCategories({ settings = {}, categories = [], slug }: any) {
    const variant: Variant = settings.variant || "bakery";
    const l = look(variant);
    if (!categories.length) return null;
    return (
        <section className="max-w-6xl mx-auto px-4 py-10">
            {settings.title && (
                <h2 className={`text-2xl md:text-3xl text-center mb-6 text-[color:var(--color-text)] ${l.heading}`} style={{ fontFamily: "var(--font-heading)" }}>
                    {settings.title}
                </h2>
            )}
            <div className="flex gap-3 overflow-x-auto pb-2 md:justify-center snap-x">
                {categories.map((cat: any) => (
                    <Link
                        key={cat.id}
                        href={`/store/${slug}/products?category=${cat.slug}`}
                        className={`snap-start whitespace-nowrap px-5 py-3 border niche-border-strong text-sm text-[color:var(--color-text)] hover:bg-[color:var(--color-primary)] hover:text-[color:var(--color-secondary)] transition-colors ${variant === "jewellery" ? "rounded-none uppercase tracking-widest text-xs" : "rounded-full"}`}
                    >
                        {cat.name}
                    </Link>
                ))}
            </div>
        </section>
    );
}

export function NicheProducts({ settings = {}, products = [], categories = [], slug }: any) {
    const variant: Variant = settings.variant || "bakery";
    const l = look(variant);
    const [categoryId, setCategoryId] = useState<string | null>(null);
    const usedCategories = categories.filter((c: any) => products.some((p: any) => p.categoryId === c.id));
    const filtered = categoryId ? products.filter((p: any) => p.categoryId === categoryId) : products;
    const shown = filtered.slice(0, settings.limit || 48);
    const chip = (active: boolean) =>
        `snap-start whitespace-nowrap px-5 py-2.5 border text-sm transition-colors ${variant === "jewellery" ? "rounded-none uppercase tracking-widest text-xs" : "rounded-full"} ${active ? "bg-[color:var(--color-primary)] text-[color:var(--color-secondary)] border-transparent" : "niche-border-strong text-[color:var(--color-text)]"}`;
    return (
        <section id="shop" className="max-w-6xl mx-auto px-4 py-10 md:py-16 scroll-mt-20">
            <h2 className={`text-2xl md:text-4xl text-center mb-2 text-[color:var(--color-text)] ${l.heading}`} style={{ fontFamily: "var(--font-heading)" }}>
                {settings.title || "Our products"}
            </h2>
            {settings.subtitle && <p className="text-center text-[color:var(--color-text-secondary)] mb-8">{settings.subtitle}</p>}
            {usedCategories.length > 1 && (
                <div className="flex gap-2 overflow-x-auto pb-2 mt-6 md:justify-center snap-x">
                    <button onClick={() => setCategoryId(null)} className={chip(categoryId === null)}>All</button>
                    {usedCategories.map((c: any) => (
                        <button key={c.id} onClick={() => setCategoryId(c.id)} className={chip(categoryId === c.id)}>
                            {c.name}
                        </button>
                    ))}
                </div>
            )}
            {shown.length === 0 ? (
                <p className="text-center text-[color:var(--color-text-secondary)] py-12">New products are coming soon.</p>
            ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mt-8">
                    {shown.map((p: any) => (
                        <Link key={p.id} href={`/store/${slug}/product/${p.slug || p.id}`} className={`group overflow-hidden ${l.radius} ${l.card}`}>
                            <div className="aspect-square bg-[color:var(--color-accent)] overflow-hidden flex items-center justify-center">
                                {p.images?.[0]?.url ? (
                                    <img src={p.images[0].url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                ) : (
                                    <span className="text-5xl opacity-40">{placeholderIcon(variant)}</span>
                                )}
                            </div>
                            <div className={`p-3 md:p-4 ${variant === "jewellery" ? "text-center" : ""}`}>
                                <h3 className="text-sm md:text-base text-[color:var(--color-text)] line-clamp-2 mb-1">{p.name}</h3>
                                <p className="text-sm md:text-base font-semibold text-[color:var(--color-primary)]">
                                    {rupees(p.price)}
                                    {p.comparePrice && p.comparePrice > p.price && (
                                        <span className="ml-2 text-xs font-normal text-[color:var(--color-text-secondary)] line-through">{rupees(p.comparePrice)}</span>
                                    )}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </section>
    );
}

export function NichePromises({ settings = {} }: any) {
    const variant: Variant = settings.variant || "bakery";
    const items: { icon?: string; title: string; text?: string }[] = settings.items || [];
    if (!items.length) return null;
    return (
        <section className="bg-[color:var(--color-accent)]">
            <div className="max-w-6xl mx-auto px-4 py-10 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                {items.map((item, i) => (
                    <div key={i}>
                        {item.icon && <div className="text-3xl mb-2">{item.icon}</div>}
                        <p className={`text-sm text-[color:var(--color-text)] ${variant === "jewellery" ? "uppercase tracking-widest text-xs" : "font-semibold"}`}>{item.title}</p>
                        {item.text && <p className="text-xs text-[color:var(--color-text-secondary)] mt-1">{item.text}</p>}
                    </div>
                ))}
            </div>
        </section>
    );
}

export function NicheOrderSteps({ settings = {}, tenant }: any) {
    const variant: Variant = settings.variant || "bakery";
    const l = look(variant);
    const steps: string[] = settings.steps || [];
    const number = toWhatsAppNumber(tenant.phone);
    return (
        <section className="max-w-3xl mx-auto px-4 py-12 md:py-16 text-center">
            <h2 className={`text-2xl md:text-3xl mb-8 text-[color:var(--color-text)] ${l.heading}`} style={{ fontFamily: "var(--font-heading)" }}>
                {settings.title || "How to order"}
            </h2>
            <ol className="grid md:grid-cols-3 gap-6 mb-10">
                {steps.map((step, i) => (
                    <li key={i} className="flex md:flex-col items-center gap-4 text-left md:text-center">
                        <span className={`w-10 h-10 flex-shrink-0 flex items-center justify-center bg-[color:var(--color-primary)] text-[color:var(--color-secondary)] ${variant === "jewellery" ? "" : "rounded-full"}`}>
                            {i + 1}
                        </span>
                        <span className="text-sm text-[color:var(--color-text-secondary)]">{step}</span>
                    </li>
                ))}
            </ol>
            {number && settings.whatsappText && (
                <a
                    href={whatsappLink(number, settings.whatsappMessage || `Hi ${tenant.name}, I would like to place an order.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`inline-flex items-center gap-2 px-8 py-4 bg-[#25D366] text-white font-semibold hover:bg-[#1ebe5b] ${l.button}`}
                >
                    {settings.whatsappText}
                </a>
            )}
        </section>
    );
}

export function NicheAbout({ settings = {} }: any) {
    const variant: Variant = settings.variant || "bakery";
    const l = look(variant);
    if (!settings.text) return null;
    return (
        <section className="bg-[color:var(--color-primary)] text-[color:var(--color-secondary)]">
            <div className="max-w-3xl mx-auto px-4 py-14 text-center">
                {settings.title && (
                    <h2 className={`text-2xl md:text-3xl mb-4 ${l.heading}`} style={{ fontFamily: "var(--font-heading)" }}>
                        {settings.title}
                    </h2>
                )}
                <p className="text-base md:text-lg opacity-90 leading-relaxed">{settings.text}</p>
            </div>
        </section>
    );
}

export function NicheFooter({ settings = {}, tenant, slug }: any) {
    const instagram = settings.instagram || "";
    return (
        <footer className="border-t niche-border-soft">
            <div className="max-w-6xl mx-auto px-4 py-10 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-[color:var(--color-text-secondary)]">
                <p>&copy; {new Date().getFullYear()} {tenant.name}</p>
                <div className="flex items-center gap-5">
                    <a href={`/store/${slug}#shop`} className="hover:opacity-70">Shop</a>
                    {instagram && (
                        <a href={`https://instagram.com/${instagram.replace(/^@/, "")}`} target="_blank" rel="noopener noreferrer" className="hover:opacity-70">
                            Instagram
                        </a>
                    )}
                </div>
            </div>
            {settings.showBadge !== false && (
                <p className="text-center text-[11px] text-[color:var(--color-text-secondary)] opacity-70 pb-6">
                    Made with <a href="/" className="underline">StoreFleet</a>
                </p>
            )}
        </footer>
    );
}
