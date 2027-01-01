"use client";

/**
 * Bakery and Jewellery themes for Instagram sellers.
 *
 * Built to feel like a premium boutique: large photography, a serif display
 * face, generous spacing and hairline details. Laid out for phones first,
 * because buyers arrive from Instagram on mobile, with an Instagram-style
 * highlights row and photo grid so the store feels familiar.
 *
 * Colours and fonts come from the theme's CSS variables. `settings.variant`
 * picks small differences in shape and tone:
 *   - "bakery": warm, softly rounded
 *   - "jewellery": crisp square corners, spaced capitals
 */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { toWhatsAppNumber, whatsappLink } from "@/lib/whatsapp";
import { productPhoto, themeAbout, themeHero } from "@/lib/storefront-media";

type Variant = "bakery" | "jewellery";
const CATEGORY_EVENT = "niche:category";

const rupees = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const isJewellery = (v: Variant) => v === "jewellery";
const round = (v: Variant) => (isJewellery(v) ? "rounded-none" : "rounded-2xl");
const label = (v: Variant) =>
    isJewellery(v) ? "uppercase tracking-[0.28em] text-[10px] md:text-[11px]" : "uppercase tracking-[0.2em] text-[10px] md:text-[11px] font-medium";
const display = "font-[family-name:var(--font-heading)]";

function instagramHandle(settings: any, tenant: any): string {
    const raw = settings?.instagram || (typeof tenant?.website === "string" && tenant.website.includes("instagram.com") ? tenant.website : "");
    return String(raw || "")
        .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
        .replace(/^@/, "")
        .replace(/[/?#].*$/, "")
        .trim();
}

function pickCategory(id: string | null) {
    window.dispatchEvent(new CustomEvent(CATEGORY_EVENT, { detail: id }));
    document.getElementById("shop")?.scrollIntoView({ behavior: "smooth" });
}

// ---------- icons (thin line, inherit colour) ----------

const Icon = {
    bag: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
    ),
    menu: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} {...p}><path d="M4 8h16M4 16h16" /></svg>
    ),
    close: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>
    ),
    arrow: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
    ),
    plus: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} {...p}><path d="M12 5v14M5 12h14" /></svg>
    ),
    check: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} {...p}><path d="m5 12 5 5 9-10" /></svg>
    ),
    instagram: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} {...p}><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.3" cy="6.7" r=".9" fill="currentColor" stroke="none" /></svg>
    ),
    whatsapp: (p: any) => (
        <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
    ),
    truck: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3} {...p}><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" /><circle cx="7" cy="17.5" r="1.6" /><circle cx="17" cy="17.5" r="1.6" /></svg>
    ),
    shield: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3} {...p}><path d="M12 3 5 6v5c0 4.5 3 8.4 7 10 4-1.6 7-5.5 7-10V6l-7-3Z" /><path d="m9 12 2 2 4-4" /></svg>
    ),
    gift: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3} {...p}><path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13" /><path d="M12 7S10.5 3 8 4s1 3 4 3Zm0 0s1.5-4 4-3-1 3-4 3Z" /></svg>
    ),
    sparkle: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3} {...p}><path d="M12 3c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7Z" /></svg>
    ),
    heart: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3} {...p}><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
    ),
    wallet: (p: any) => (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.3} {...p}><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M16 12.5h2M3 9h18" /></svg>
    ),
};

function PromiseIcon({ name, className }: { name?: string; className?: string }) {
    const key = (name || "").toLowerCase();
    const Comp =
        key.includes("deliver") || key.includes("ship") || key.includes("truck") ? Icon.truck
        : key.includes("pay") || key.includes("upi") || key.includes("cod") || key.includes("cash") ? Icon.wallet
        : key.includes("whatsapp") || key.includes("chat") ? Icon.whatsapp
        : key.includes("gift") || key.includes("note") || key.includes("message") ? Icon.gift
        : key.includes("quality") || key.includes("safe") || key.includes("photo") ? Icon.shield
        : key.includes("fresh") || key.includes("order") || key.includes("bake") || key.includes("hand") ? Icon.heart
        : Icon.sparkle;
    return <Comp className={className} />;
}

// ---------- Header ----------

export function NicheHeader({ settings = {}, tenant, slug, categories = [] }: any) {
    const variant: Variant = settings.variant || "bakery";
    const { itemCount } = useCart();
    const [open, setOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const handle = instagramHandle(settings, tenant);
    const number = toWhatsAppNumber(tenant?.phone);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    const choose = (id: string | null) => {
        setOpen(false);
        pickCategory(id);
    };

    return (
        <>
            {settings.announcement && (
                <div className="bg-[color:var(--color-primary)] text-[color:var(--color-secondary)]">
                    <p className={`text-center py-2.5 px-4 ${label(variant)} opacity-90`}>{settings.announcement}</p>
                </div>
            )}
            <header className={`sticky top-0 z-50 bg-[color:var(--color-background)] transition-shadow duration-300 ${scrolled ? "shadow-[0_1px_0_0_rgba(0,0,0,0.07)]" : ""}`}>
                <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 md:h-20 grid grid-cols-[1fr_auto_1fr] items-center">
                    <div className="flex items-center gap-6">
                        <button onClick={() => setOpen(true)} className="md:hidden -ml-1 p-1.5 text-[color:var(--color-text)]" aria-label="Open menu">
                            <Icon.menu className="w-6 h-6" />
                        </button>
                        <nav className={`hidden md:flex items-center gap-7 text-[color:var(--color-text)] ${label(variant)}`}>
                            <a href={`/store/${slug}#shop`} className="hover:opacity-60 transition-opacity">Shop</a>
                            {categories.slice(0, 3).map((c: any) => (
                                <button key={c.id} onClick={() => choose(c.id)} className="hover:opacity-60 transition-opacity uppercase">
                                    {c.name}
                                </button>
                            ))}
                        </nav>
                    </div>

                    <Link href={`/store/${slug}`} className="justify-self-center text-center text-[color:var(--color-text)] max-w-[56vw] md:max-w-none">
                        {tenant.logo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={tenant.logo} alt={tenant.name} className="h-9 md:h-11 w-auto mx-auto" />
                        ) : (
                            <span
                                className={`${display} block leading-none truncate ${isJewellery(variant) ? "text-lg md:text-[28px] uppercase tracking-[0.32em] pl-[0.32em]" : "text-2xl md:text-[34px] tracking-tight italic"}`}
                            >
                                {tenant.name}
                            </span>
                        )}
                    </Link>

                    <div className="flex items-center justify-end gap-4 md:gap-6 text-[color:var(--color-text)]">
                        {handle && (
                            <a href={`https://instagram.com/${handle}`} target="_blank" rel="noopener noreferrer" className="hidden md:block hover:opacity-60" aria-label="Instagram">
                                <Icon.instagram className="w-5 h-5" />
                            </a>
                        )}
                        <Link href={`/store/${slug}/cart`} className="relative p-1 hover:opacity-60" aria-label="Bag">
                            <Icon.bag className="w-6 h-6" />
                            {itemCount > 0 && (
                                <span className="absolute -top-0.5 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[color:var(--color-primary)] text-[color:var(--color-secondary)] text-[10px] font-medium flex items-center justify-center">
                                    {itemCount}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>
            </header>

            {/* Mobile menu */}
            <div className={`fixed inset-0 z-[60] md:hidden ${open ? "visible" : "invisible"}`} aria-hidden={!open}>
                <div className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`} onClick={() => setOpen(false)} />
                <aside className={`absolute inset-y-0 left-0 w-[86%] max-w-sm bg-[color:var(--color-background)] flex flex-col transition-transform duration-300 ${open ? "translate-x-0" : "-translate-x-full"}`}>
                    <div className="h-16 px-5 flex items-center justify-between border-b border-black/5">
                        <span className={`${display} text-xl text-[color:var(--color-text)] truncate ${isJewellery(variant) ? "uppercase tracking-[0.25em]" : "italic"}`}>{tenant.name}</span>
                        <button onClick={() => setOpen(false)} aria-label="Close menu" className="p-1.5 text-[color:var(--color-text)]">
                            <Icon.close className="w-6 h-6" />
                        </button>
                    </div>
                    <nav className="flex-1 overflow-y-auto px-5 py-6">
                        <button onClick={() => choose(null)} className={`${display} block w-full text-left text-3xl py-3 text-[color:var(--color-text)]`}>
                            Shop all
                        </button>
                        {categories.map((c: any) => (
                            <button key={c.id} onClick={() => choose(c.id)} className={`${display} block w-full text-left text-2xl py-2.5 text-[color:var(--color-text)]`}>
                                {c.name}
                            </button>
                        ))}
                    </nav>
                    <div className="px-5 py-6 border-t border-black/5 space-y-4">
                        {number && (
                            <a href={whatsappLink(number, `Hi ${tenant.name}!`)} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-3 text-[color:var(--color-text)] ${label(variant)}`}>
                                <Icon.whatsapp className="w-5 h-5" /> Chat on WhatsApp
                            </a>
                        )}
                        {handle && (
                            <a href={`https://instagram.com/${handle}`} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-3 text-[color:var(--color-text)] ${label(variant)}`}>
                                <Icon.instagram className="w-5 h-5" /> @{handle}
                            </a>
                        )}
                    </div>
                </aside>
            </div>
        </>
    );
}

// ---------- Hero ----------

export function NicheHero({ settings = {}, tenant, products = [] }: any) {
    const variant: Variant = settings.variant || "bakery";
    const number = toWhatsAppNumber(tenant?.phone);
    const sellerPhoto = products.map((p: any) => p.images?.[0]?.url).find(Boolean);
    const image = settings.image || sellerPhoto || themeHero(variant);

    return (
        <section className="relative">
            <div className="relative h-[82svh] min-h-[520px] md:h-[88vh] md:max-h-[860px] overflow-hidden bg-[color:var(--color-accent)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" fetchPriority="high" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/10" />
                <div className="relative h-full max-w-7xl mx-auto px-5 md:px-8 flex flex-col justify-end pb-12 md:pb-20">
                    <div className="max-w-2xl text-white">
                        {settings.eyebrow && <p className={`${label(variant)} text-white/80 mb-4 md:mb-6`}>{settings.eyebrow}</p>}
                        <h1 className={`${display} text-[44px] leading-[1.02] md:text-[88px] md:leading-[0.98] ${isJewellery(variant) ? "font-light" : "font-normal"} tracking-tight`}>
                            {settings.title || tenant.name}
                        </h1>
                        {settings.subtitle && <p className="mt-5 md:mt-7 text-base md:text-lg text-white/85 max-w-md leading-relaxed">{settings.subtitle}</p>}
                        <div className="mt-8 md:mt-10 flex flex-col sm:flex-row gap-3">
                            <a href="#shop" className={`inline-flex items-center justify-center gap-3 px-8 h-14 bg-white text-black ${round(variant)} ${label(variant)} hover:bg-white/90 transition`}>
                                {settings.buttonText || "Shop now"} <Icon.arrow className="w-4 h-4" />
                            </a>
                            {number && (
                                <a
                                    href={whatsappLink(number, `Hi ${tenant.name}, I'd like to order.`)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`inline-flex items-center justify-center gap-3 px-8 h-14 border border-white/60 text-white ${round(variant)} ${label(variant)} hover:bg-white/10 transition`}
                                >
                                    <Icon.whatsapp className="w-4 h-4" /> Order on WhatsApp
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// ---------- Instagram-style highlights (categories) ----------

export function NicheCategories({ settings = {}, categories = [], products = [] }: any) {
    const variant: Variant = settings.variant || "bakery";
    const items = useMemo(
        () =>
            categories
                .map((c: any) => {
                    const inCategory = products.filter((p: any) => p.categoryId === c.id);
                    const cover = c.image || inCategory.map((p: any) => productPhoto(p, 0, 300)).find(Boolean);
                    return { ...c, cover, count: inCategory.length };
                })
                .filter((c: any) => c.count > 0),
        [categories, products]
    );
    if (items.length < 2) return null;

    return (
        <section className="border-b border-black/5">
            <div className="max-w-7xl mx-auto px-4 md:px-8 py-7 md:py-10">
                <div className="flex gap-5 md:gap-9 overflow-x-auto md:justify-center no-scrollbar snap-x">
                    {items.map((c: any) => (
                        <button key={c.id} onClick={() => pickCategory(c.id)} className="snap-start shrink-0 flex flex-col items-center gap-2.5 group">
                            <span className="p-[2px] rounded-full bg-[conic-gradient(from_200deg,var(--color-highlight),var(--color-primary),var(--color-highlight))]">
                                <span className="block p-[3px] rounded-full bg-[color:var(--color-background)]">
                                    <span className="block w-[68px] h-[68px] md:w-[88px] md:h-[88px] rounded-full overflow-hidden bg-[color:var(--color-accent)]">
                                        {c.cover && (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={c.cover} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                        )}
                                    </span>
                                </span>
                            </span>
                            <span className={`text-[color:var(--color-text)] max-w-[88px] truncate ${isJewellery(variant) ? "uppercase tracking-[0.18em] text-[10px]" : "text-xs"}`}>{c.name}</span>
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ---------- Products ----------

function ProductCard({ p, slug, variant, index }: { p: any; slug: string; variant: Variant; index: number }) {
    const { addToCart } = useCart();
    const [added, setAdded] = useState(false);
    const first = productPhoto(p, 0);
    const second = p.images?.[1]?.url;
    const onSale = p.comparePrice && p.comparePrice > p.price;
    const soldOut = p.trackInventory && p.stock <= 0;
    const href = `/store/${slug}/product/${p.slug || p.id}`;

    return (
        <div className="group">
            <div className={`relative aspect-[4/5] overflow-hidden bg-[color:var(--color-accent)] ${round(variant)}`}>
                <Link href={href} className="absolute inset-0" aria-label={p.name}>
                    {first ? (
                        <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={first} alt={p.name} loading={index < 4 ? "eager" : "lazy"} className={`absolute inset-0 w-full h-full object-cover transition duration-700 ease-out group-hover:scale-[1.04] ${second ? "md:group-hover:opacity-0" : ""}`} />
                            {second && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={second} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover opacity-0 md:group-hover:opacity-100 transition duration-700" />
                            )}
                        </>
                    ) : (
                        <span className="absolute inset-0 flex items-center justify-center">
                            <span className={`${display} text-6xl text-[color:var(--color-text)] opacity-15`}>{(p.name || "?").charAt(0)}</span>
                        </span>
                    )}
                </Link>
                {(onSale || soldOut) && (
                    <span className={`absolute top-3 left-3 px-2.5 py-1 bg-[color:var(--color-background)] text-[color:var(--color-text)] pointer-events-none ${label(variant)} ${isJewellery(variant) ? "" : "rounded-full"}`}>
                        {soldOut ? "Sold out" : "Sale"}
                    </span>
                )}
                {!soldOut && (
                    <button
                        onClick={() => {
                            addToCart(p, undefined, 1);
                            setAdded(true);
                            setTimeout(() => setAdded(false), 1400);
                        }}
                        aria-label={`Add ${p.name} to bag`}
                        className={`absolute bottom-3 right-3 w-10 h-10 flex items-center justify-center bg-[color:var(--color-background)] text-[color:var(--color-text)] shadow-md md:opacity-0 md:translate-y-1 md:group-hover:opacity-100 md:group-hover:translate-y-0 transition ${isJewellery(variant) ? "" : "rounded-full"}`}
                    >
                        {added ? <Icon.check className="w-4 h-4" /> : <Icon.plus className="w-4 h-4" />}
                    </button>
                )}
            </div>
            <Link href={href} className={`block pt-3.5 ${isJewellery(variant) ? "text-center" : ""}`}>
                <h3 className={`leading-snug text-[color:var(--color-text)] line-clamp-2 ${isJewellery(variant) ? "uppercase tracking-[0.12em] text-[11px] md:text-xs" : "text-[13px] md:text-[15px]"}`}>{p.name}</h3>
                <p className="mt-1.5 text-[13px] md:text-[15px] text-[color:var(--color-text)]">
                    <span className={onSale ? "text-[color:var(--color-highlight)]" : ""}>{rupees(p.price)}</span>
                    {onSale && <span className="ml-2 text-[color:var(--color-text-secondary)] line-through">{rupees(p.comparePrice)}</span>}
                </p>
            </Link>
        </div>
    );
}

export function NicheProducts({ settings = {}, products = [], categories = [], slug }: any) {
    const variant: Variant = settings.variant || "bakery";
    const [categoryId, setCategoryId] = useState<string | null>(null);

    useEffect(() => {
        const onPick = (e: Event) => setCategoryId((e as CustomEvent).detail ?? null);
        window.addEventListener(CATEGORY_EVENT, onPick);
        return () => window.removeEventListener(CATEGORY_EVENT, onPick);
    }, []);

    const usedCategories = categories.filter((c: any) => products.some((p: any) => p.categoryId === c.id));
    const filtered = categoryId ? products.filter((p: any) => p.categoryId === categoryId) : products;
    const shown = filtered.slice(0, settings.limit || 48);

    return (
        <section id="shop" className="scroll-mt-20 max-w-7xl mx-auto px-4 md:px-8 pt-14 pb-16 md:pt-24 md:pb-28">
            <div className={`flex flex-col ${isJewellery(variant) ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"} gap-3 mb-8 md:mb-12`}>
                <div>
                    <p className={`${label(variant)} text-[color:var(--color-text-secondary)] mb-3`}>{settings.eyebrow || "The collection"}</p>
                    <h2 className={`${display} text-[34px] leading-tight md:text-6xl text-[color:var(--color-text)] ${isJewellery(variant) ? "font-light" : ""}`}>{settings.title || "Shop"}</h2>
                </div>
                {settings.subtitle && <p className="text-sm md:text-base text-[color:var(--color-text-secondary)] max-w-sm">{settings.subtitle}</p>}
            </div>

            {usedCategories.length > 1 && (
                <div className={`flex gap-6 md:gap-9 overflow-x-auto no-scrollbar border-b border-black/10 mb-8 md:mb-12 ${isJewellery(variant) ? "md:justify-center" : ""}`}>
                    {[{ id: null, name: "All" }, ...usedCategories].map((c: any) => {
                        const active = categoryId === c.id;
                        return (
                            <button
                                key={c.id || "all"}
                                onClick={() => setCategoryId(c.id)}
                                className={`shrink-0 pb-3.5 -mb-px border-b transition-colors ${label(variant)} ${active ? "border-[color:var(--color-text)] text-[color:var(--color-text)]" : "border-transparent text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-text)]"}`}
                            >
                                {c.name}
                            </button>
                        );
                    })}
                </div>
            )}

            {shown.length === 0 ? (
                <div className="py-20 text-center">
                    <p className={`${display} text-3xl text-[color:var(--color-text)]`}>New pieces are on their way</p>
                    <p className="mt-3 text-sm text-[color:var(--color-text-secondary)]">Follow along on Instagram to see them first.</p>
                </div>
            ) : (
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 gap-y-9 md:gap-x-7 md:gap-y-14">
                    {shown.map((p: any, i: number) => (
                        <ProductCard key={p.id} p={p} slug={slug} variant={variant} index={i} />
                    ))}
                </div>
            )}
        </section>
    );
}

// ---------- Editorial band (about / story) ----------

export function NicheAbout({ settings = {}, products = [] }: any) {
    const variant: Variant = settings.variant || "bakery";
    if (!settings.text) return null;
    const sellerPhotos = products.map((p: any) => p.images?.[1]?.url || p.images?.[0]?.url).filter(Boolean);
    const image = settings.image || sellerPhotos[1] || sellerPhotos[0] || themeAbout(variant);
    return (
        <section className="bg-[color:var(--color-accent)]">
            <div className="max-w-7xl mx-auto grid md:grid-cols-2 items-stretch">
                <div className="relative aspect-[4/5] md:aspect-auto md:min-h-[640px] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" />
                </div>
                <div className="flex items-center px-6 py-14 md:px-20 md:py-24">
                    <div className="max-w-md">
                        <p className={`${label(variant)} text-[color:var(--color-text-secondary)] mb-5`}>{settings.eyebrow || "Our story"}</p>
                        {settings.title && (
                            <h2 className={`${display} text-[34px] leading-[1.08] md:text-[52px] text-[color:var(--color-text)] mb-6 ${isJewellery(variant) ? "font-light" : ""}`}>{settings.title}</h2>
                        )}
                        <p className="text-[15px] md:text-lg leading-relaxed text-[color:var(--color-text-secondary)]">{settings.text}</p>
                    </div>
                </div>
            </div>
        </section>
    );
}

// ---------- Instagram grid ----------

export function NicheInstagram({ settings = {}, tenant, products = [], slug }: any) {
    const variant: Variant = settings.variant || "bakery";
    const handle = instagramHandle(settings, tenant);
    const tiles = products
        .map((p: any) => ({ p, url: productPhoto(p, 0, 600) }))
        .filter((t: any) => t.url)
        .slice(0, 6);
    if (tiles.length < 3) return null;

    return (
        <section className="max-w-7xl mx-auto px-4 md:px-8 py-16 md:py-24">
            <div className="text-center mb-8 md:mb-12">
                <p className={`${label(variant)} text-[color:var(--color-text-secondary)] mb-3`}>{settings.eyebrow || "As seen on Instagram"}</p>
                <h2 className={`${display} text-[30px] md:text-5xl text-[color:var(--color-text)] ${isJewellery(variant) ? "font-light" : ""}`}>{handle ? `@${handle}` : settings.title || "From our feed"}</h2>
            </div>
            <div className="grid grid-cols-3 gap-1 md:gap-3">
                {tiles.map(({ p, url }: any) => (
                    <Link key={p.id} href={`/store/${slug}/product/${p.slug || p.id}`} className="relative aspect-square overflow-hidden group bg-[color:var(--color-accent)]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={url} alt={p.name} loading="lazy" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                        <span className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition flex items-end p-3 md:p-5">
                            <span className="text-white text-xs md:text-sm opacity-0 group-hover:opacity-100 transition line-clamp-1">
                                {p.name} · {rupees(p.price)}
                            </span>
                        </span>
                    </Link>
                ))}
            </div>
            {handle && (
                <div className="text-center mt-8 md:mt-12">
                    <a
                        href={`https://instagram.com/${handle}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`inline-flex items-center gap-3 px-8 py-4 border border-[color:var(--color-text)] text-[color:var(--color-text)] ${round(variant)} ${label(variant)} hover:bg-[color:var(--color-text)] hover:text-[color:var(--color-background)] transition`}
                    >
                        <Icon.instagram className="w-4 h-4" /> Follow us
                    </a>
                </div>
            )}
        </section>
    );
}

// ---------- Promises ----------

export function NichePromises({ settings = {} }: any) {
    const variant: Variant = settings.variant || "bakery";
    const items: { icon?: string; title: string; text?: string }[] = settings.items || [];
    if (!items.length) return null;
    return (
        <section className="border-y border-black/5">
            <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 divide-black/5 md:divide-x">
                {items.map((item, i) => (
                    <div
                        key={i}
                        className={`px-4 py-8 md:py-12 flex flex-col items-center text-center gap-3 border-black/5 ${i % 2 === 0 ? "border-r md:border-r-0" : ""} ${i < 2 ? "border-b md:border-b-0" : ""}`}
                    >
                        <PromiseIcon name={`${item.icon || ""} ${item.title}`} className="w-7 h-7 text-[color:var(--color-highlight)]" />
                        <p className={`text-[color:var(--color-text)] ${isJewellery(variant) ? "uppercase tracking-[0.18em] text-[10px] md:text-[11px]" : "text-[13px] md:text-sm font-medium"}`}>{item.title}</p>
                        {item.text && <p className="text-xs text-[color:var(--color-text-secondary)] -mt-1">{item.text}</p>}
                    </div>
                ))}
            </div>
        </section>
    );
}

// ---------- How to order ----------

export function NicheOrderSteps({ settings = {}, tenant }: any) {
    const variant: Variant = settings.variant || "bakery";
    const steps: string[] = settings.steps || [];
    const number = toWhatsAppNumber(tenant?.phone);
    if (!steps.length) return null;
    return (
        <section className="max-w-7xl mx-auto px-5 md:px-8 py-16 md:py-28">
            <div className="grid md:grid-cols-[1fr_2fr] gap-10 md:gap-20 items-start">
                <div>
                    <p className={`${label(variant)} text-[color:var(--color-text-secondary)] mb-4`}>{settings.eyebrow || "Simple ordering"}</p>
                    <h2 className={`${display} text-[34px] leading-tight md:text-[52px] text-[color:var(--color-text)] ${isJewellery(variant) ? "font-light" : ""}`}>{settings.title || "How to order"}</h2>
                    {number && settings.whatsappText && (
                        <a
                            href={whatsappLink(number, settings.whatsappMessage || `Hi ${tenant.name}, I would like to place an order.`)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`mt-8 inline-flex items-center gap-3 px-7 py-4 bg-[color:var(--color-primary)] text-[color:var(--color-secondary)] ${round(variant)} ${label(variant)} hover:opacity-90 transition`}
                        >
                            <Icon.whatsapp className="w-4 h-4" /> {settings.whatsappText}
                        </a>
                    )}
                </div>
                <ol className="divide-y divide-black/10 border-y border-black/10">
                    {steps.map((step, i) => (
                        <li key={i} className="flex items-baseline gap-6 md:gap-10 py-6 md:py-8">
                            <span className={`${display} text-4xl md:text-6xl text-[color:var(--color-highlight)] leading-none w-12 md:w-20 shrink-0 ${isJewellery(variant) ? "font-light" : "italic"}`}>
                                {String(i + 1).padStart(2, "0")}
                            </span>
                            <span className="text-base md:text-xl text-[color:var(--color-text)] leading-snug">{step}</span>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}

// ---------- Footer ----------

export function NicheFooter({ settings = {}, tenant, slug }: any) {
    const variant: Variant = settings.variant || "bakery";
    const handle = instagramHandle(settings, tenant);
    const number = toWhatsAppNumber(tenant?.phone);
    return (
        <footer className="bg-[color:var(--color-primary)] text-[color:var(--color-secondary)] pb-20 md:pb-0">
            <div className="max-w-7xl mx-auto px-5 md:px-8 pt-16 pb-10 md:pt-24">
                <div className="grid md:grid-cols-[2fr_1fr_1fr] gap-12">
                    <div>
                        <p className={`${display} text-4xl md:text-6xl leading-none ${isJewellery(variant) ? "uppercase tracking-[0.2em] font-light" : "italic"}`}>{tenant.name}</p>
                        {settings.tagline && <p className="mt-5 text-sm opacity-70 max-w-sm leading-relaxed">{settings.tagline}</p>}
                    </div>
                    <div className="space-y-3 text-sm">
                        <p className={`${label(variant)} opacity-60 mb-4`}>Shop</p>
                        <a href={`/store/${slug}#shop`} className="block opacity-85 hover:opacity-100">All products</a>
                        <Link href={`/store/${slug}/cart`} className="block opacity-85 hover:opacity-100">Your bag</Link>
                    </div>
                    <div className="space-y-3 text-sm">
                        <p className={`${label(variant)} opacity-60 mb-4`}>Say hello</p>
                        {number && (
                            <a href={whatsappLink(number, `Hi ${tenant.name}!`)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 opacity-85 hover:opacity-100">
                                <Icon.whatsapp className="w-4 h-4" /> WhatsApp
                            </a>
                        )}
                        {handle && (
                            <a href={`https://instagram.com/${handle}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 opacity-85 hover:opacity-100">
                                <Icon.instagram className="w-4 h-4" /> @{handle}
                            </a>
                        )}
                        {tenant.email && (
                            <a href={`mailto:${tenant.email}`} className="block opacity-85 hover:opacity-100 break-all">
                                {tenant.email}
                            </a>
                        )}
                    </div>
                </div>
                <div className="mt-16 pt-6 border-t flex flex-col md:flex-row gap-3 md:items-center md:justify-between text-xs opacity-60" style={{ borderColor: "color-mix(in srgb, currentColor 15%, transparent)" }}>
                    <p>
                        &copy; {new Date().getFullYear()} {tenant.name}. All rights reserved.
                    </p>
                    {settings.showBadge !== false && (
                        <p>
                            Made with <a href="/" className="underline underline-offset-4">StoreFleet</a>
                        </p>
                    )}
                </div>
            </div>
        </footer>
    );
}
