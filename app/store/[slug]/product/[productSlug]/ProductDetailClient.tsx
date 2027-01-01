"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useCart } from "@/contexts/CartContext";
import { useRouter } from "next/navigation";
import { WhatsAppOrderButton } from "@/components/storefront/WhatsAppButton";
import { toWhatsAppNumber, cartMessage } from "@/lib/whatsapp";

interface ProductDetailClientProps {
    product: any;
    tenant: any;
    relatedProducts: any[];
}

export default function ProductDetailClient({ product, tenant, relatedProducts }: ProductDetailClientProps) {
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [selectedVariant, setSelectedVariant] = useState<any>(null);
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const [showLightbox, setShowLightbox] = useState(false);
    const [zoomPos, setZoomPos] = useState({ x: 0, y: 0, show: false });
    const zoomRef = useRef<HTMLDivElement>(null);
    const { addToCart, itemCount } = useCart();
    const router = useRouter();

    // Healthcare Theme Colors
    const colors = {
        primary: "#0066B3",
        teal: "#00A6A6",
        dark: "#003D6B",
        light: "#E8F4FC"
    };

    const images = product.images?.length > 0
        ? product.images
        : [{ url: '', position: 0 }];

    const currentPrice = selectedVariant?.price || product.price;

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!zoomRef.current) return;
        const { left, top, width, height } = zoomRef.current.getBoundingClientRect();
        const x = ((e.pageX - left) / width) * 100;
        const y = ((e.pageY - top) / height) * 100;
        setZoomPos({ x, y, show: true });
    };

    const handleMouseLeave = () => {
        setZoomPos({ ...zoomPos, show: false });
    };

    const handleAddToCart = () => {
        setIsAddingToCart(true);
        addToCart(product, selectedVariant, quantity);

        setTimeout(() => {
            setIsAddingToCart(false);
        }, 500);
    };

    const handleBuyNow = () => {
        addToCart(product, selectedVariant, quantity);
        router.push(`/store/${tenant.slug}/checkout`);
    };

    return (
        <div className="min-h-screen bg-white font-sans">
            {/* Professional Healthcare Header */}
            <header className="sticky top-0 z-50 bg-white shadow-sm border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16 lg:h-20">
                        <Link href={`/store/${tenant.slug}`} className="flex items-center gap-3">
                            <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md"
                                style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                            >
                                <i className="fas fa-plus-circle text-white text-lg"></i>
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-900 leading-tight">
                                    {tenant.name}
                                </h1>
                                <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Medical Excellence</p>
                            </div>
                        </Link>
                        <nav className="hidden md:flex items-center space-x-8">
                            <Link href={`/store/${tenant.slug}`} className="text-sm font-semibold text-gray-600 hover:text-[#0066B3] transition-colors">Home</Link>
                            <Link href={`/store/${tenant.slug}/products`} className="text-sm font-semibold text-gray-600 hover:text-[#0066B3] transition-colors">Catalog</Link>
                            <Link href={`#specs`} className="text-sm font-semibold text-gray-600 hover:text-[#0066B3] transition-colors">Specifications</Link>
                        </nav>
                        <div className="flex items-center space-x-4">
                            <Link href={`/store/${tenant.slug}/cart`} className="p-2 hover:bg-blue-50 rounded-xl transition-all relative group text-gray-700 hover:text-[#0066B3]">
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
                                {itemCount > 0 && (
                                    <span className="absolute top-0 right-0 w-5 h-5 bg-[#00A6A6] text-white text-[10px] rounded-full flex items-center justify-center font-bold shadow-sm">
                                        {itemCount}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            {/* Simple Breadcrumbs */}
            <div className="bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 py-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-gray-500">
                        <Link href={`/store/${tenant.slug}`} className="hover:text-[#0066B3] transition-colors">Home</Link>
                        <i className="fas fa-chevron-right text-[8px] opacity-30"></i>
                        {product.category && (
                            <>
                                <Link href={`/store/${tenant.slug}/products?category=${product.category.slug}`} className="hover:text-[#0066B3] transition-colors">{product.category.name}</Link>
                                <i className="fas fa-chevron-right text-[8px] opacity-30"></i>
                            </>
                        )}
                        <span className="text-gray-900 font-semibold truncate">{product.name}</span>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-12 lg:py-20">
                <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-start pb-20 border-b border-gray-100">

                    {/* Premium Gallery with 3D Zoom */}
                    <div className="space-y-8 sticky top-28">
                        <div
                            ref={zoomRef}
                            className="group relative aspect-[4/5] bg-gray-50 rounded-[2.5rem] overflow-hidden border border-gray-100 shadow-2xl cursor-zoom-in"
                            onMouseMove={handleMouseMove}
                            onMouseLeave={handleMouseLeave}
                            onClick={() => setShowLightbox(true)}
                        >
                            {images[selectedImage]?.url ? (
                                <>
                                    <img
                                        src={images[selectedImage].url}
                                        alt={product.name}
                                        className={`w-full h-full object-cover transition-transform duration-700 ${zoomPos.show ? 'scale-110 opacity-0' : 'scale-100 opacity-100'}`}
                                    />
                                    {zoomPos.show && (
                                        <div
                                            className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                                            style={{
                                                backgroundImage: `url(${images[selectedImage].url})`,
                                                backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
                                                backgroundSize: '250%',
                                                backgroundRepeat: 'no-repeat'
                                            }}
                                        />
                                    )}
                                    {/* Magnify Indicator */}
                                    <div className="absolute top-6 right-6 w-12 h-12 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-xl opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /><path d="M8 11h6" /><path d="M11 8v6" /></svg>
                                    </div>
                                </>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-9xl grayscale opacity-20">📦</div>
                            )}

                            {/* Gallery Navigation Arrows */}
                            {images.length > 1 && (
                                <>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedImage((prev) => (prev - 1 + images.length) % images.length);
                                            setZoomPos({ ...zoomPos, show: false });
                                        }}
                                        className="absolute left-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 transform -translate-x-2 group-hover:translate-x-0 hover:bg-[#0066B3] hover:text-white z-10"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                                    </button>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedImage((prev) => (prev + 1) % images.length);
                                            setZoomPos({ ...zoomPos, show: false });
                                        }}
                                        className="absolute right-6 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/90 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0 hover:bg-[#0066B3] hover:text-white z-10"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Interactive Thumbnails */}
                        {images.length > 1 && (
                            <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                                {images.map((img: any, idx: number) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedImage(idx)}
                                        className={`flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden transition-all duration-300 border-2 ${selectedImage === idx ? 'border-[#0066B3] shadow-lg scale-105' : 'border-transparent hover:border-gray-200'}`}
                                    >
                                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Info */}
                    <div className="space-y-10">
                        <div>
                            {product.brand && (
                                <span className="inline-block px-3 py-1 bg-blue-50 text-[#0066B3] text-xs font-bold uppercase tracking-wider rounded-lg mb-4 border border-blue-100">
                                    <i className="fas fa-certificate mr-2"></i>{product.brand}
                                </span>
                            )}
                            <h1 className="text-3xl lg:text-5xl font-bold text-gray-900 mb-6 tracking-tight leading-tight">
                                {product.name}
                            </h1>
                            {product.shortDesc ? (
                                <p className="text-lg text-gray-600 font-medium leading-relaxed max-w-lg mb-8">{product.shortDesc}</p>
                            ) : product.description && (
                                <p className="text-lg text-gray-600 font-medium leading-relaxed max-w-lg mb-8 line-clamp-3">{product.description}</p>
                            )}

                            <div className="flex items-center gap-6 pb-6 border-b border-gray-100">
                                <div className="flex text-teal-500">
                                    {[...Array(5)].map((_, i) => (
                                        <svg key={i} className="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" /></svg>
                                    ))}
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-bold text-gray-900">4.9/5.0</span>
                                    <span className="text-xs font-medium text-gray-400">(Trustpilot Verified)</span>
                                </div>
                            </div>
                        </div>

                        {/* Professional Price Card */}
                        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                            <div className="absolute top-0 left-0 w-1 bg-[#0066B3] h-full" />
                            <div>
                                <div className="text-xs font-bold text-[#00A6A6] uppercase tracking-widest mb-2">Unit Price</div>
                                <div className="flex items-baseline gap-3">
                                    <span className="text-4xl font-bold text-gray-900">₹{currentPrice}</span>
                                    {product.comparePrice && (
                                        <span className="text-xl text-gray-400 line-through font-medium">₹{product.comparePrice}</span>
                                    )}
                                </div>
                            </div>
                            <div className="flex flex-col items-end">
                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 ${product.stock > 0 ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                                    {product.stock > 0 ? `In Stock: ${product.stock} Units` : "Out of Stock"}
                                </span>
                                <p className="text-[10px] font-medium text-gray-500">Estimated Delivery: 2-4 Business Days</p>
                            </div>
                        </div>

                        {/* Professional Variant Selection */}
                        {product.variants?.length > 0 && (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-gray-900">Specifications / Version</h3>
                                    {selectedVariant && <span className="text-xs font-bold text-[#0066B3] tracking-tight">+₹{(selectedVariant.price - product.price).toLocaleString()} Adjustment</span>}
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <button
                                        onClick={() => setSelectedVariant(null)}
                                        className={`px-6 py-4 rounded-xl border-2 transition-all text-xs font-bold ${!selectedVariant ? 'border-[#0066B3] bg-blue-50 text-[#0066B3]' : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'}`}
                                    >
                                        Standard Specification
                                    </button>
                                    {product.variants.map((v: any) => (
                                        <button
                                            key={v.id}
                                            onClick={() => setSelectedVariant(v)}
                                            className={`px-6 py-4 rounded-xl border-2 transition-all text-xs font-bold ${selectedVariant?.id === v.id ? 'border-[#0066B3] bg-blue-50 text-[#0066B3]' : 'border-gray-100 bg-white text-gray-500 hover:border-gray-200'}`}
                                        >
                                            {v.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Healthcare Actions */}
                        <div className="space-y-4">
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="flex items-center bg-gray-50 rounded-xl p-1 border border-gray-100 w-full sm:w-36">
                                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="flex-1 h-12 flex items-center justify-center font-bold hover:bg-white rounded-lg transition-all text-gray-600">−</button>
                                    <span className="w-10 text-center font-bold text-gray-900">{quantity}</span>
                                    <button onClick={() => setQuantity(quantity + 1)} className="flex-1 h-12 flex items-center justify-center font-bold hover:bg-white rounded-lg transition-all text-gray-600">+</button>
                                </div>
                                <button
                                    className="flex-1 bg-gray-900 text-white px-8 h-14 rounded-xl font-bold uppercase tracking-wider hover:bg-black transition-all flex items-center justify-center gap-3 text-xs shadow-lg"
                                    onClick={handleAddToCart}
                                    disabled={isAddingToCart || product.stock <= 0}
                                >
                                    <i className="fas fa-shopping-cart text-[14px]"></i>
                                    {isAddingToCart ? "Adding to Order..." : "Add to Order"}
                                </button>
                            </div>
                            <button
                                className="w-full h-14 text-white rounded-xl font-bold uppercase tracking-wider transition-all shadow-lg text-xs"
                                style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                                onClick={handleBuyNow}
                                disabled={product.stock <= 0}
                            >
                                <i className="fas fa-bolt mr-2"></i>
                                Instant Checkout
                            </button>
                            <WhatsAppOrderButton
                                number={toWhatsAppNumber(tenant.phone)}
                                className="w-full h-14 text-sm"
                                message={cartMessage({
                                    storeName: tenant.name,
                                    lines: [{ name: product.name, variantName: selectedVariant?.name, quantity, price: currentPrice }],
                                    total: currentPrice * quantity,
                                    link: typeof window !== "undefined" ? window.location.href : undefined,
                                })}
                            />
                        </div>

                        {/* Technical Specifications Table */}
                        <div id="specs" className="pt-10 border-t border-gray-100">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-6 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-teal-50 text-[#00A6A6] flex items-center justify-center"><i className="fas fa-list-ul"></i></div>
                                Technical Specifications
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-gray-100 rounded-2xl border border-gray-100 overflow-hidden text-sm">
                                <div className="bg-white p-4 flex justify-between group">
                                    <span className="text-gray-500 font-medium">Model / SKU</span>
                                    <span className="text-gray-900 font-bold">{product.sku || "N/A"}</span>
                                </div>
                                <div className="bg-white p-4 flex justify-between">
                                    <span className="text-gray-500 font-medium">Manufacturer</span>
                                    <span className="text-gray-900 font-bold">{product.brand || "Standard Healthcare"}</span>
                                </div>
                                <div className="bg-white p-4 flex justify-between">
                                    <span className="text-gray-500 font-medium">Net Weight</span>
                                    <span className="text-gray-900 font-bold">{product.weight ? `${product.weight} kg` : "Variable"}</span>
                                </div>
                                <div className="bg-white p-4 flex justify-between">
                                    <span className="text-gray-500 font-medium">GTIN / Barcode</span>
                                    <span className="text-gray-900 font-bold">{product.barcode || "Universal Product Code"}</span>
                                </div>
                                <div className="bg-white p-4 flex justify-between">
                                    <span className="text-gray-500 font-medium">Inventory Tracking</span>
                                    <span className="text-gray-900 font-bold">{product.trackInventory ? "Real-time" : "Standard"}</span>
                                </div>
                                <div className="bg-white p-4 flex justify-between">
                                    <span className="text-gray-500 font-medium">Category</span>
                                    <span className="text-gray-900 font-bold underline cursor-pointer hover:text-[#0066B3] transition-colors">{product.category?.name || "Medical Grade"}</span>
                                </div>
                            </div>
                        </div>

                        {/* Detailed Description Section */}
                        <div className="pt-10 border-t border-gray-100">
                            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-900 mb-6 flex items-center gap-3">
                                <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066B3] flex items-center justify-center"><i className="fas fa-info-circle"></i></div>
                                Product Description
                            </h3>
                            <div className="prose prose-sm max-w-none text-gray-600 leading-relaxed font-medium">
                                {product.description ? (
                                    <div dangerouslySetInnerHTML={{ __html: product.description }} />
                                ) : (
                                    <p>Detailed compliance and usage documentation available upon request. This product meets standard medical grade certifications for professional use.</p>
                                )}
                            </div>
                        </div>

                        {/* Features List */}
                        <div className="grid grid-cols-2 gap-6 pt-8 border-t border-gray-100">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">✓</div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Global Shipping</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">🛡️</div>
                                <span className="text-[10px] font-black uppercase tracking-widest text-gray-500">Verified Origin</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Related Products Section */}
                {relatedProducts?.length > 0 && (
                    <div className="mt-20 pt-20 border-t border-gray-100">
                        <div className="flex items-center justify-between mb-10">
                            <div>
                                <span className="inline-block bg-teal-50 text-[#00A6A6] text-[10px] font-bold uppercase tracking-[0.2em] px-3 py-1 rounded-lg mb-2">You May Also Need</span>
                                <h2 className="text-3xl font-bold text-gray-900">Recommended Medical Supplies</h2>
                            </div>
                            <Link href={`/store/${tenant.slug}/products`} className="text-sm font-bold text-[#0066B3] hover:underline">View All Products →</Link>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {relatedProducts.map((rp: any) => (
                                <Link
                                    key={rp.id}
                                    href={`/store/${tenant.slug}/product/${rp.slug}`}
                                    className="group"
                                >
                                    <div className="aspect-square rounded-2xl bg-gray-50 border border-gray-100 overflow-hidden mb-4 relative">
                                        {rp.images?.[0]?.url ? (
                                            <img
                                                src={rp.images[0].url}
                                                alt={rp.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-4xl">📦</div>
                                        )}
                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                                    </div>
                                    <h3 className="font-bold text-gray-900 group-hover:text-[#0066B3] transition-colors line-clamp-1">{rp.name}</h3>
                                    <p className="text-[#0066B3] font-bold mt-1">₹{rp.price}</p>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}

                {/* Lightbox Modal */}
                {showLightbox && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-xl animate-in fade-in duration-300">
                        <button
                            onClick={() => setShowLightbox(false)}
                            className="absolute top-8 right-8 text-white/50 hover:text-white transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                        </button>
                        <div className="max-w-5xl w-full p-4 h-[80vh] flex items-center justify-center relative">
                            {images[selectedImage]?.url && (
                                <img
                                    src={images[selectedImage].url}
                                    alt=""
                                    className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
                                />
                            )}

                            {images.length > 1 && (
                                <>
                                    <button
                                        onClick={() => setSelectedImage((prev) => (prev - 1 + images.length) % images.length)}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center transition-all"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                                    </button>
                                    <button
                                        onClick={() => setSelectedImage((prev) => (prev + 1) % images.length)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/10 hover:bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center transition-all"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                                    </button>
                                </>
                            )}
                        </div>
                        <div className="absolute bottom-12 flex gap-4">
                            {images.map((img: any, idx: number) => (
                                <button
                                    key={idx}
                                    onClick={() => setSelectedImage(idx)}
                                    className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${selectedImage === idx ? 'border-[#0066B3] scale-110' : 'border-white/10 hover:border-white/30'}`}
                                >
                                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <style jsx global>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}</style>
        </div>
    );
}
