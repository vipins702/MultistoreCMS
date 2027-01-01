"use client";

/**
 * Product page for every theme except the healthcare theme (which keeps its
 * own page). Uses the store theme's colours and fonts.
 *
 * Phone: a full-width swipeable photo gallery and a sticky "Add to bag" bar.
 * Desktop: thumbnails beside a large photo, with details in a sticky column.
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { toWhatsAppNumber, cartMessage, whatsappLink } from "@/lib/whatsapp";
import { productPhoto } from "@/lib/storefront-media";

interface Props {
    product: any;
    tenant: any;
    relatedProducts: any[];
    colors: Record<string, string>;
    fonts: { heading?: string; body?: string };
    variant?: "bakery" | "jewellery";
}

const rupees = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

const BagIcon = (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} {...p}><path d="M5 8h14l-1 12H6L5 8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
);
const BackIcon = (p: any) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} {...p}><path d="M15 5l-7 7 7 7" /></svg>
);
const WhatsAppIcon = (p: any) => (
    <svg viewBox="0 0 24 24" fill="currentColor" {...p}><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm4.5 12.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.9c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" /></svg>
);
const PlusIcon = ({ open }: { open: boolean }) => (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.4} className={`w-4 h-4 transition-transform ${open ? "rotate-45" : ""}`}><path d="M12 5v14M5 12h14" /></svg>
);

function Fold({ title, children, defaultOpen = false, border }: { title: string; children: React.ReactNode; defaultOpen?: boolean; border: string }) {
    const [open, setOpen] = useState(defaultOpen);
    return (
        <div className="border-b" style={{ borderColor: border }}>
            <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between py-5 text-left text-[11px] uppercase tracking-[0.22em]">
                {title} <PlusIcon open={open} />
            </button>
            {open && <div className="pb-6 text-sm leading-relaxed whitespace-pre-line opacity-80">{children}</div>}
        </div>
    );
}

export default function StoreProductDetail({ product, tenant, relatedProducts, colors, fonts, variant }: Props) {
    const router = useRouter();
    const { addToCart, itemCount } = useCart();
    const [active, setActive] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [selectedVariant, setSelectedVariant] = useState<any>(null);
    const [added, setAdded] = useState(false);
    const gallery = useRef<HTMLDivElement>(null);

    const primary = colors.primary || "#111111";
    const onPrimary = colors.secondary || "#ffffff";
    const text = colors.text || "#111111";
    const muted = colors.textSecondary || "#666666";
    const accent = colors.accent || "#f5f5f5";
    const background = colors.background || "#ffffff";
    const highlight = colors.highlight || primary;
    const hairline = `color-mix(in srgb, ${text} 12%, transparent)`;
    const square = variant === "jewellery";
    const radius = square ? "0px" : "16px";
    const buttonRadius = square ? "0px" : "999px";

    const images: string[] = (product.images?.length ? product.images.map((i: any) => i.url) : [productPhoto(product, 0, 1400)]).filter(Boolean);
    const price = selectedVariant?.price || product.price;
    const soldOut = product.trackInventory && (selectedVariant ? selectedVariant.stock <= 0 : product.stock <= 0);
    const onSale = product.comparePrice && product.comparePrice > price;
    const number = toWhatsAppNumber(tenant.phone);

    // Keep the dots in step with the swipe position on phones.
    useEffect(() => {
        const el = gallery.current;
        if (!el) return;
        const onScroll = () => setActive(Math.round(el.scrollLeft / Math.max(1, el.clientWidth)));
        el.addEventListener("scroll", onScroll, { passive: true });
        return () => el.removeEventListener("scroll", onScroll);
    }, []);

    const showImage = (i: number) => {
        setActive(i);
        const el = gallery.current;
        if (el && el.clientWidth) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    };

    const handleAdd = () => {
        addToCart(product, selectedVariant, quantity);
        setAdded(true);
        setTimeout(() => setAdded(false), 1600);
    };
    const handleBuyNow = () => {
        addToCart(product, selectedVariant, quantity);
        router.push(`/store/${tenant.slug}/checkout`);
    };

    const headingFont = fonts.heading ? `'${fonts.heading}', serif` : undefined;
    const bodyFont = fonts.body ? `'${fonts.body}', sans-serif` : undefined;
    const fontHref =
        fonts.heading || fonts.body
            ? `https://fonts.googleapis.com/css2?${[fonts.heading, fonts.body]
                  .filter(Boolean)
                  .map((f) => `family=${String(f).replace(/ /g, "+")}:wght@300;400;500;600`)
                  .join("&")}&display=swap`
            : null;

    const whatsappText = cartMessage({
        storeName: tenant.name,
        lines: [{ name: product.name, variantName: selectedVariant?.name, quantity, price }],
        total: price * quantity,
        link: typeof window !== "undefined" ? window.location.href : undefined,
    });

    return (
        <div className="min-h-screen pb-24 md:pb-0" style={{ background, color: text, fontFamily: bodyFont }}>
            {fontHref && <link rel="stylesheet" href={fontHref} />}

            <header className="sticky top-0 z-50 border-b" style={{ background, borderColor: hairline }}>
                <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 md:h-20 grid grid-cols-[1fr_auto_1fr] items-center">
                    <Link href={`/store/${tenant.slug}`} className="flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] opacity-80 hover:opacity-100">
                        <BackIcon className="w-5 h-5" /> <span className="hidden sm:inline">Shop</span>
                    </Link>
                    <Link href={`/store/${tenant.slug}`} className="text-center max-w-[56vw] truncate" style={{ fontFamily: headingFont }}>
                        {tenant.logo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={tenant.logo} alt={tenant.name} className="h-9 w-auto mx-auto" />
                        ) : (
                            <span className={square ? "text-lg md:text-2xl uppercase tracking-[0.3em]" : "text-2xl md:text-3xl italic"}>{tenant.name}</span>
                        )}
                    </Link>
                    <Link href={`/store/${tenant.slug}/cart`} className="justify-self-end relative p-1" aria-label="Bag">
                        <BagIcon className="w-6 h-6" />
                        {itemCount > 0 && (
                            <span className="absolute -top-0.5 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] flex items-center justify-center" style={{ background: primary, color: onPrimary }}>
                                {itemCount}
                            </span>
                        )}
                    </Link>
                </div>
            </header>

            <main className="max-w-7xl mx-auto md:px-8 md:py-12">
                <div className="grid md:grid-cols-[1.15fr_1fr] gap-0 md:gap-16 items-start">
                    {/* Gallery */}
                    <div className={images.length > 1 ? "md:grid md:grid-cols-[72px_1fr] md:gap-4" : ""}>
                        {images.length > 1 && (
                            <div className="hidden md:flex flex-col gap-3">
                                {images.map((url, i) => (
                                    <button
                                        key={url + i}
                                        onClick={() => showImage(i)}
                                        className="aspect-[4/5] overflow-hidden border transition"
                                        style={{ borderRadius: square ? 0 : 10, borderColor: i === active ? text : "transparent", background: accent }}
                                    >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img src={url} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                        <div>
                            <div ref={gallery} className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar md:overflow-hidden" style={{ scrollbarWidth: "none" }}>
                                {(images.length ? images : [""]).map((url, i) => (
                                    <div key={url + i} className="relative shrink-0 w-full snap-center aspect-[4/5] overflow-hidden" style={{ background: accent, borderRadius: radius }}>
                                        {url ? (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img src={url} alt={product.name} className="absolute inset-0 w-full h-full object-cover" loading={i === 0 ? "eager" : "lazy"} />
                                        ) : (
                                            <span className="absolute inset-0 flex items-center justify-center text-7xl opacity-10" style={{ fontFamily: headingFont }}>
                                                {product.name.charAt(0)}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                            {images.length > 1 && (
                                <div className="flex justify-center gap-1.5 py-4 md:hidden">
                                    {images.map((_, i) => (
                                        <button
                                            key={i}
                                            onClick={() => showImage(i)}
                                            aria-label={`Photo ${i + 1}`}
                                            className="h-1.5 rounded-full transition-all"
                                            style={{ width: i === active ? 18 : 6, background: i === active ? text : hairline }}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Details */}
                    <div className="px-5 pt-6 md:px-0 md:pt-4 md:sticky md:top-28">
                        {product.category && (
                            <Link href={`/store/${tenant.slug}#shop`} className="text-[11px] uppercase tracking-[0.24em]" style={{ color: muted }}>
                                {product.category.name}
                            </Link>
                        )}
                        <h1 className={`mt-3 text-[32px] leading-[1.1] md:text-5xl ${square ? "font-light" : ""}`} style={{ fontFamily: headingFont }}>
                            {product.name}
                        </h1>
                        <p className="mt-4 text-lg md:text-xl">
                            <span style={{ color: onSale ? highlight : text }}>{rupees(price)}</span>
                            {onSale && (
                                <span className="ml-3 text-base line-through" style={{ color: muted }}>
                                    {rupees(product.comparePrice)}
                                </span>
                            )}
                        </p>
                        {product.shortDesc && product.shortDesc !== product.description && (
                            <p className="mt-4 text-sm leading-relaxed" style={{ color: muted }}>
                                {product.shortDesc}
                            </p>
                        )}

                        {product.variants?.length > 0 && (
                            <div className="mt-8">
                                <p className="text-[11px] uppercase tracking-[0.22em] mb-3" style={{ color: muted }}>
                                    Choose an option
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {product.variants.map((v: any) => {
                                        const on = selectedVariant?.id === v.id;
                                        return (
                                            <button
                                                key={v.id}
                                                onClick={() => setSelectedVariant(on ? null : v)}
                                                className="px-5 h-11 border text-sm transition"
                                                style={{ borderRadius: buttonRadius, background: on ? text : "transparent", color: on ? background : text, borderColor: on ? text : hairline }}
                                            >
                                                {v.name}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        <div className="mt-8 hidden md:flex items-center gap-3">
                            <div className="flex items-center border h-14" style={{ borderRadius: buttonRadius, borderColor: hairline }}>
                                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-12 h-full text-lg" aria-label="Less">
                                    −
                                </button>
                                <span className="w-8 text-center">{quantity}</span>
                                <button onClick={() => setQuantity(quantity + 1)} className="w-12 h-full text-lg" aria-label="More">
                                    +
                                </button>
                            </div>
                            <button
                                onClick={handleAdd}
                                disabled={soldOut}
                                className="flex-1 h-14 text-[11px] uppercase tracking-[0.24em] disabled:opacity-40 transition hover:opacity-90"
                                style={{ borderRadius: buttonRadius, background: primary, color: onPrimary }}
                            >
                                {soldOut ? "Sold out" : added ? "Added to bag" : "Add to bag"}
                            </button>
                        </div>
                        <div className="mt-3 hidden md:grid grid-cols-2 gap-3">
                            <button
                                onClick={handleBuyNow}
                                disabled={soldOut}
                                className="h-14 border text-[11px] uppercase tracking-[0.24em] disabled:opacity-40 transition hover:opacity-80"
                                style={{ borderRadius: buttonRadius, borderColor: text }}
                            >
                                Buy now
                            </button>
                            {number ? (
                                <a
                                    href={whatsappLink(number, whatsappText)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="h-14 flex items-center justify-center gap-2 border text-[11px] uppercase tracking-[0.2em] transition hover:opacity-80"
                                    style={{ borderRadius: buttonRadius, borderColor: hairline }}
                                >
                                    <WhatsAppIcon className="w-4 h-4 text-[#25D366]" /> WhatsApp
                                </a>
                            ) : (
                                <span />
                            )}
                        </div>

                        <div className="mt-10 border-t" style={{ borderColor: hairline }}>
                            {(product.description || product.shortDesc) && (
                                <Fold title="Details" defaultOpen border={hairline}>
                                    {product.description || product.shortDesc}
                                </Fold>
                            )}
                            <Fold title="Delivery and payment" border={hairline}>
                                Pay online by UPI, card or netbanking where the store offers it, or choose cash on delivery. Add a delivery date or a gift note in the order note at checkout.
                            </Fold>
                            {number && (
                                <Fold title="Questions?" border={hairline}>
                                    <a href={whatsappLink(number, `Hi ${tenant.name}, I have a question about ${product.name}.`)} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                                        Message us on WhatsApp
                                    </a>{" "}
                                    and we&apos;ll reply with more photos or details.
                                </Fold>
                            )}
                        </div>
                    </div>
                </div>

                {relatedProducts.length > 0 && (
                    <section className="px-4 md:px-0 mt-20 md:mt-28 mb-12">
                        <h2 className={`text-3xl md:text-4xl mb-8 ${square ? "font-light text-center" : ""}`} style={{ fontFamily: headingFont }}>
                            You may also like
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 md:gap-x-7">
                            {relatedProducts.map((rp: any) => {
                                const url = productPhoto(rp, 0, 700);
                                return (
                                    <Link key={rp.id} href={`/store/${tenant.slug}/product/${rp.slug}`} className="group block">
                                        <div className="aspect-[4/5] overflow-hidden mb-3" style={{ background: accent, borderRadius: radius }}>
                                            {url && (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img src={url} alt={rp.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" loading="lazy" />
                                            )}
                                        </div>
                                        <p className={`text-[13px] md:text-sm line-clamp-1 ${square ? "uppercase tracking-[0.12em] text-[11px] text-center" : ""}`}>{rp.name}</p>
                                        <p className={`text-[13px] md:text-sm mt-1 ${square ? "text-center" : ""}`}>{rupees(rp.price)}</p>
                                    </Link>
                                );
                            })}
                        </div>
                    </section>
                )}
            </main>

            {/* Sticky bar on phones */}
            <div
                className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t px-4 pt-3 flex items-center gap-3"
                style={{ background, borderColor: hairline, paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
            >
                {number && (
                    <a
                        href={whatsappLink(number, whatsappText)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Order on WhatsApp"
                        className="w-14 h-14 shrink-0 flex items-center justify-center border"
                        style={{ borderRadius: buttonRadius, borderColor: hairline }}
                    >
                        <WhatsAppIcon className="w-6 h-6 text-[#25D366]" />
                    </a>
                )}
                <button
                    onClick={handleAdd}
                    disabled={soldOut}
                    className="flex-1 h-14 text-[11px] uppercase tracking-[0.22em] disabled:opacity-40"
                    style={{ borderRadius: buttonRadius, background: primary, color: onPrimary }}
                >
                    {soldOut ? "Sold out" : added ? "Added to bag" : `Add to bag · ${rupees(price)}`}
                </button>
            </div>
            <style>{`.no-scrollbar::-webkit-scrollbar{display:none}`}</style>
        </div>
    );
}
