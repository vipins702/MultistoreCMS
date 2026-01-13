"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/contexts/CartContext";
import { useRouter } from "next/navigation";

interface ProductDetailClientProps {
    product: any;
    tenant: any;
    relatedProducts: any[];
}

export default function ProductDetailClient({ product, tenant, relatedProducts }: ProductDetailClientProps) {
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [isAddingToCart, setIsAddingToCart] = useState(false);
    const { addToCart, itemCount } = useCart();
    const router = useRouter();

    const images = product.images?.length > 0
        ? product.images
        : [{ url: '', position: 0 }];

    const handleAddToCart = () => {
        setIsAddingToCart(true);

        // Add items based on quantity
        for (let i = 0; i < quantity; i++) {
            addToCart(product);
        }

        // Show success feedback
        setTimeout(() => {
            setIsAddingToCart(false);
            // Reset quantity to 1 after adding
            setQuantity(1);
        }, 500);
    };

    const handleBuyNow = () => {
        // Add to cart first
        for (let i = 0; i < quantity; i++) {
            addToCart(product);
        }
        // Navigate to cart/checkout with tenant slug
        router.push(`/store/${tenant.slug}/checkout`);
    };

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16 lg:h-20">
                        {/* Logo */}
                        <Link href={`/store/${tenant.slug}`} className="flex-shrink-0">
                            <h1 className="text-2xl lg:text-3xl font-bold tracking-[0.3em] heading-font">
                                {tenant.name || 'STORE'}
                            </h1>
                        </Link>

                        {/* Navigation */}
                        <nav className="hidden md:flex items-center space-x-8">
                            <Link href={`/store/${tenant.slug}`} className="text-sm uppercase tracking-wide font-medium hover:text-gray-600 transition-colors">
                                Home
                            </Link>
                            <Link href="/shop" className="text-sm uppercase tracking-wide font-medium hover:text-gray-600 transition-colors">
                                Shop
                            </Link>
                        </nav>

                        {/* Icons */}
                        <div className="flex items-center space-x-4 lg:space-x-6">
                            <Link href={`/store/${tenant.slug}/cart`} className="p-2 hover:bg-gray-100 rounded-full transition-colors relative" aria-label="Cart">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                </svg>
                                {itemCount > 0 && (
                                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-black text-white text-xs rounded-full flex items-center justify-center font-semibold">
                                        {itemCount}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </div>
            </header>

            {/* Breadcrumb */}
            <div className="border-b">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center gap-2 text-sm">
                        <Link href={`/store/${tenant.slug}`} className="text-gray-600 hover:text-black">
                            {tenant.name}
                        </Link>
                        <span className="text-gray-400">/</span>
                        {product.category && (
                            <>
                                <Link href={`/store/${tenant.slug}/category/${product.category.slug}`} className="text-gray-600 hover:text-black">
                                    {product.category.name}
                                </Link>
                                <span className="text-gray-400">/</span>
                            </>
                        )}
                        <span className="text-gray-900">{product.name}</span>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="grid lg:grid-cols-2 gap-12">
                    {/* Gallery */}
                    <div className="space-y-4">
                        {/* Main Image */}
                        <div className="aspect-square bg-gray-50 rounded-lg overflow-hidden border">
                            {images[selectedImage]?.url ? (
                                <img
                                    src={images[selectedImage].url}
                                    alt={product.name}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center text-9xl">
                                    📦
                                </div>
                            )}
                        </div>

                        {/* Thumbnails */}
                        {images.length > 1 && (
                            <div className="grid grid-cols-5 gap-2">
                                {images.map((img: any, idx: number) => (
                                    <button
                                        key={idx}
                                        onClick={() => setSelectedImage(idx)}
                                        className={`aspect-square border-2 rounded-lg overflow-hidden transition-all ${selectedImage === idx
                                            ? 'border-black'
                                            : 'border-gray-200 hover:border-gray-400'
                                            }`}
                                    >
                                        {img.url ? (
                                            <img
                                                src={img.url}
                                                alt={`${product.name} ${idx + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="w-full h-full bg-gray-100 flex items-center justify-center text-2xl">
                                                📦
                                            </div>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Product Info */}
                    <div className="space-y-6">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>
                            {product.category && (
                                <p className="text-sm text-gray-600">
                                    Category: <span className="font-semibold">{product.category.name}</span>
                                </p>
                            )}
                        </div>

                        {/* Rating Placeholder */}
                        <div className="flex items-center gap-2">
                            <div className="flex text-yellow-400">
                                {[...Array(5)].map((_, i) => (
                                    <svg key={i} className="w-5 h-5 fill-current" viewBox="0 0 20 20">
                                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                                    </svg>
                                ))}
                            </div>
                            <span className="text-sm text-gray-600">4.5 out of 5</span>
                            <span className="text-sm text-gray-400">(128 reviews)</span>
                        </div>

                        {/* Price */}
                        <div className="border-t border-b py-4">
                            <div className="flex items-baseline gap-3">
                                <span className="text-3xl font-bold text-gray-900">₹{product.price}</span>
                                {product.compareAtPrice && (
                                    <>
                                        <span className="text-xl text-gray-500 line-through">
                                            ₹{product.compareAtPrice}
                                        </span>
                                        <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold">
                                            Save {Math.round((1 - product.price / product.compareAtPrice) * 100)}%
                                        </span>
                                    </>
                                )}
                            </div>
                            <p className="text-sm text-green-600 mt-2">✓ In Stock</p>
                        </div>

                        {/* Description */}
                        {product.description && (
                            <div>
                                <h3 className="font-semibold text-gray-900 mb-2">About this product</h3>
                                <p className="text-gray-700 leading-relaxed">{product.description}</p>
                            </div>
                        )}

                        {/* Quantity & Add to Cart */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-900 mb-2">
                                    Quantity
                                </label>
                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                        className="w-10 h-10 border rounded-lg hover:bg-gray-100 transition-colors"
                                    >
                                        −
                                    </button>
                                    <span className="w-12 text-center font-semibold">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(quantity + 1)}
                                        className="w-10 h-10 border rounded-lg hover:bg-gray-100 transition-colors"
                                    >
                                        +
                                    </button>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={handleAddToCart}
                                    disabled={isAddingToCart}
                                    className="flex-1 bg-black text-white py-4 px-8 rounded-lg font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {isAddingToCart ? (
                                        <>
                                            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Adding...
                                        </>
                                    ) : (
                                        <>
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                                            </svg>
                                            Add to Cart
                                        </>
                                    )}
                                </button>
                                <button className="w-14 h-14 border-2 border-gray-300 rounded-lg hover:border-black transition-colors flex items-center justify-center">
                                    ♡
                                </button>
                            </div>

                            <button
                                onClick={handleBuyNow}
                                className="w-full bg-orange-500 text-white py-4 px-8 rounded-lg font-semibold hover:bg-orange-600 transition-colors flex items-center justify-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                Buy Now
                            </button>
                        </div>

                        {/* Features */}
                        <div className="bg-gray-50 p-6 rounded-lg space-y-3">
                            <div className="flex items-center gap-3 text-sm">
                                <span className="text-green-600">✓</span>
                                <span>Free delivery on orders above ₹499</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <span className="text-green-600">✓</span>
                                <span>Easy 30-day returns</span>
                            </div>
                            <div className="flex items-center gap-3 text-sm">
                                <span className="text-green-600">✓</span>
                                <span>100% authentic products</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Reviews Section */}
                <div className="mt-16 border-t pt-12">
                    <h2 className="text-2xl font-bold mb-8">Customer Reviews</h2>

                    <div className="grid lg:grid-cols-3 gap-8">
                        {/* Review Summary */}
                        <div className="lg:col-span-1 space-y-4">
                            <div>
                                <div className="flex items-baseline gap-2 mb-2">
                                    <span className="text-5xl font-bold">4.5</span>
                                    <span className="text-gray-600">out of 5</span>
                                </div>
                                <div className="flex text-yellow-400 mb-2">
                                    {[...Array(5)].map((_, i) => (
                                        <svg key={i} className="w-6 h-6 fill-current" viewBox="0 0 20 20">
                                            <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                                        </svg>
                                    ))}
                                </div>
                                <p className="text-sm text-gray-600">128 global ratings</p>
                            </div>

                            <div className="space-y-2">
                                {[5, 4, 3, 2, 1].map(star => (
                                    <div key={star} className="flex items-center gap-3">
                                        <span className="text-sm w-12">{star} star</span>
                                        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-yellow-400"
                                                style={{ width: `${star === 5 ? 70 : star === 4 ? 20 : 5}%` }}
                                            />
                                        </div>
                                        <span className="text-sm text-gray-600 w-12 text-right">
                                            {star === 5 ? '70%' : star === 4 ? '20%' : '5%'}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Review List */}
                        <div className="lg:col-span-2 space-y-6">
                            {[1, 2, 3].map(i => (
                                <div key={i} className="border-b pb-6">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-semibold">
                                            {['A', 'S', 'R'][i - 1]}
                                        </div>
                                        <div>
                                            <p className="font-semibold">
                                                {['Anjali Kumar', 'Sneha Patel', 'Riya Sharma'][i - 1]}
                                            </p>
                                            <div className="flex text-yellow-400">
                                                {[...Array(5)].map((_, idx) => (
                                                    <svg key={idx} className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                                                        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                                                    </svg>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                    <h4 className="font-semibold text-gray-900 mb-2">
                                        {['Amazing quality!', 'Love it!', 'Great product'][i - 1]}
                                    </h4>
                                    <p className="text-gray-700 text-sm mb-2">
                                        {['This product exceeded my expectations. The quality is fantastic and it lasted all day without fading.',
                                            'Absolutely love this! The color is perfect and it feels so smooth.',
                                            'Great value for money. Will definitely buy again!'][i - 1]}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        Verified Purchase • {['2 days ago', '1 week ago', '2 weeks ago'][i - 1]}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Related Products */}
                {relatedProducts.length > 0 && (
                    <div className="mt-16 border-t pt-12">
                        <h2 className="text-2xl font-bold mb-8">You may also like</h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                            {relatedProducts.map(relProduct => (
                                <Link
                                    key={relProduct.id}
                                    href={`/store/${tenant.slug}/product/${relProduct.slug}`}
                                    className="group"
                                >
                                    <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden mb-3">
                                        {relProduct.images?.[0]?.url ? (
                                            <img
                                                src={relProduct.images[0].url}
                                                alt={relProduct.name}
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-6xl">📦</div>
                                        )}
                                    </div>
                                    <h3 className="font-semibold text-sm line-clamp-2 mb-1">
                                        {relProduct.name}
                                    </h3>
                                    <p className="font-bold text-lg">₹{relProduct.price}</p>
                                </Link>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
