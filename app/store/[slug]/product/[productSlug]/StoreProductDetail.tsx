"use client";

/**
 * Product page for every theme except the healthcare theme (which keeps its
 * own page). Uses the store theme's colours and fonts, and is laid out for
 * phones first.
 */
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { WhatsAppOrderButton } from "@/components/storefront/WhatsAppButton";
import { toWhatsAppNumber, cartMessage } from "@/lib/whatsapp";

interface Props {
    product: any;
    tenant: any;
    relatedProducts: any[];
    colors: Record<string, string>;
    fonts: { heading?: string; body?: string };
}

const rupees = (n: number) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

export default function StoreProductDetail({ product, tenant, relatedProducts, colors, fonts }: Props) {
    const router = useRouter();
    const { addToCart, itemCount } = useCart();
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [selectedVariant, setSelectedVariant] = useState<any>(null);
    const [added, setAdded] = useState(false);

    const primary = colors.primary || "#111111";
    const onPrimary = colors.secondary || "#ffffff";
    const text = colors.text || "#111111";
    const muted = colors.textSecondary || "#666666";
    const accent = colors.accent || "#f5f5f5";
    const background = colors.background || "#ffffff";

    const images = product.images?.length ? product.images : [];
    const price = selectedVariant?.price || product.price;
    const soldOut = product.trackInventory && (selectedVariant ? selectedVariant.stock <= 0 : product.stock <= 0);

    const handleAdd = () => {
        addToCart(product, selectedVariant, quantity);
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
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
                .map((f) => `family=${String(f).replace(/ /g, "+")}:wght@400;600;700`)
                .join("&")}&display=swap`
            : null;

    return (
        <div className="min-h-screen" style={{ background, color: text, fontFamily: bodyFont }}>
            {fontHref && <link rel="stylesheet" href={fontHref} />}

            <header className="sticky top-0 z-50 border-b" style={{ background, borderColor: `${primary}22` }}>
                <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
                    <Link href={`/store/${tenant.slug}`} className="text-xl font-bold truncate" style={{ fontFamily: headingFont }}>
                        {tenant.logo ? <img src={tenant.logo} alt={tenant.name} className="h-9 w-auto" /> : tenant.name}
                    </Link>
                    <Link href={`/store/${tenant.slug}/cart`} className="relative text-xl" aria-label="Cart">
                        🛍️
                        {itemCount > 0 && (
                            <span
                                className="absolute -top-1 -right-2 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] flex items-center justify-center"
                                style={{ background: primary, color: onPrimary }}
                            >
                                {itemCount}
                            </span>
                        )}
                    </Link>
                </div>
            </header>

            <main className="max-w-6xl mx-auto px-4 py-6 md:py-12">
                <nav className="text-xs mb-6" style={{ color: muted }}>
                    <Link href={`/store/${tenant.slug}`}>Home</Link>
                    {product.category && (
                        <>
                            {" / "}
                            <Link href={`/store/${tenant.slug}/products?category=${product.category.slug}`}>{product.category.name}</Link>
                        </>
                    )}
                </nav>

                <div className="grid md:grid-cols-2 gap-8 md:gap-12">
                    {/* Images */}
                    <div>
                        <div className="aspect-square rounded-2xl overflow-hidden flex items-center justify-center" style={{ background: accent }}>
                            {images[selectedImage]?.url ? (
                                <img src={images[selectedImage].url} alt={product.name} className="w-full h-full object-cover" />
                            ) : (
                                <span className="text-7xl opacity-40">🛍️</span>
                            )}
                        </div>
                        {images.length > 1 && (
                            <div className="flex gap-2 mt-3 overflow-x-auto">
                                {images.map((img: any, i: number) => (
                                    <button
                                        key={img.id || i}
                                        onClick={() => setSelectedImage(i)}
                                        className="w-16 h-16 flex-shrink-0 rounded-lg overflow-hidden border-2"
                                        style={{ borderColor: i === selectedImage ? primary : "transparent" }}
                                    >
                                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Details */}
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold mb-3" style={{ fontFamily: headingFont }}>
                            {product.name}
                        </h1>
                        <p className="text-2xl font-semibold mb-6" style={{ color: primary }}>
                            {rupees(price)}
                            {product.comparePrice && product.comparePrice > price && (
                                <span className="ml-3 text-base font-normal line-through" style={{ color: muted }}>
                                    {rupees(product.comparePrice)}
                                </span>
                            )}
                        </p>

                        {product.variants?.length > 0 && (
                            <div className="mb-6">
                                <p className="text-sm font-semibold mb-2">Choose an option</p>
                                <div className="flex flex-wrap gap-2">
                                    {product.variants.map((v: any) => (
                                        <button
                                            key={v.id}
                                            onClick={() => setSelectedVariant(selectedVariant?.id === v.id ? null : v)}
                                            className="px-4 py-2 rounded-full border text-sm"
                                            style={
                                                selectedVariant?.id === v.id
                                                    ? { background: primary, color: onPrimary, borderColor: primary }
                                                    : { borderColor: `${primary}44` }
                                            }
                                        >
                                            {v.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex items-center gap-3 mb-4">
                            <div className="flex items-center rounded-full border" style={{ borderColor: `${primary}44` }}>
                                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-11 h-11 text-lg" aria-label="Less">−</button>
                                <span className="w-8 text-center font-semibold">{quantity}</span>
                                <button onClick={() => setQuantity(quantity + 1)} className="w-11 h-11 text-lg" aria-label="More">+</button>
                            </div>
                            <button
                                onClick={handleAdd}
                                disabled={soldOut}
                                className="flex-1 h-11 rounded-full border-2 font-semibold text-sm disabled:opacity-40"
                                style={{ borderColor: primary, color: primary }}
                            >
                                {soldOut ? "Sold out" : added ? "Added ✓" : "Add to cart"}
                            </button>
                        </div>
                        <button
                            onClick={handleBuyNow}
                            disabled={soldOut}
                            className="w-full h-13 py-4 rounded-full font-semibold text-sm mb-3 disabled:opacity-40"
                            style={{ background: primary, color: onPrimary }}
                        >
                            Buy now
                        </button>
                        <WhatsAppOrderButton
                            number={toWhatsAppNumber(tenant.phone)}
                            className="w-full py-4 text-sm !rounded-full"
                            message={cartMessage({
                                storeName: tenant.name,
                                lines: [{ name: product.name, variantName: selectedVariant?.name, quantity, price }],
                                total: price * quantity,
                                link: typeof window !== "undefined" ? window.location.href : undefined,
                            })}
                        />

                        {(product.description || product.shortDesc) && (
                            <div className="mt-8 pt-6 border-t text-sm leading-relaxed whitespace-pre-line" style={{ borderColor: `${primary}22`, color: muted }}>
                                {product.description || product.shortDesc}
                            </div>
                        )}
                    </div>
                </div>

                {relatedProducts.length > 0 && (
                    <section className="mt-16">
                        <h2 className="text-2xl font-bold mb-6" style={{ fontFamily: headingFont }}>You may also like</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {relatedProducts.map((rp: any) => (
                                <Link key={rp.id} href={`/store/${tenant.slug}/product/${rp.slug}`} className="block">
                                    <div className="aspect-square rounded-xl overflow-hidden mb-2 flex items-center justify-center" style={{ background: accent }}>
                                        {rp.images?.[0]?.url ? (
                                            <img src={rp.images[0].url} alt={rp.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-4xl opacity-40">🛍️</span>
                                        )}
                                    </div>
                                    <p className="text-sm line-clamp-1">{rp.name}</p>
                                    <p className="text-sm font-semibold" style={{ color: primary }}>{rupees(rp.price)}</p>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}
            </main>
        </div>
    );
}
