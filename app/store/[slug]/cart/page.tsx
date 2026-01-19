"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCart } from "@/contexts/CartContext";

export default function CartPage() {
    const params = useParams();
    const slug = params.slug as string;
    const { items, removeFromCart, updateQuantity, total, clearCart } = useCart();
    const [tenant, setTenant] = useState<any>(null);

    useEffect(() => {
        const loadTenant = async () => {
            const res = await fetch(`/api/tenants/by-slug?slug=${slug}`);
            const data = await res.json();
            if (data.tenant) {
                setTenant(data.tenant);
            }
        };
        loadTenant();
    }, [slug]);

    if (items.length === 0) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center p-4">
                {/* Google Fonts */}
                <style jsx global>{`
                    @import url('https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap');
                    
                    * {
                        font-family: 'Poppins', sans-serif;
                    }
                    
                    h1, h2, h3, h4, h5, h6, .heading-font {
                        font-family: 'Jost', sans-serif;
                    }
                `}</style>

                <div className="text-center max-w-md">
                    <div className="text-9xl mb-8">🛒</div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-4 heading-font">Your Cart is Empty</h1>
                    <p className="text-gray-600 mb-8">
                        Looks like you haven't added anything to your cart yet.
                    </p>
                    <Link
                        href={`/store/${slug}`}
                        className="inline-block bg-black text-white px-8 py-4 text-sm uppercase tracking-wide font-semibold hover:bg-gray-800 transition-colors"
                    >
                        Continue Shopping
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Google Fonts */}
            <style jsx global>{`
                @import url('https://fonts.googleapis.com/css2?family=Jost:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600&display=swap');
                
                * {
                    font-family: 'Poppins', sans-serif;
                }
                
                h1, h2, h3, h4, h5, h6, .heading-font {
                    font-family: 'Jost', sans-serif;
                }
            `}</style>

            {/* Header */}
            <header className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16 lg:h-20">
                        <Link href={`/store/${slug}`} className="flex-shrink-0">
                            <h1 className="text-2xl lg:text-3xl font-bold tracking-[0.3em] heading-font">
                                {tenant?.name || 'LUXE'}
                            </h1>
                        </Link>
                        <nav className="hidden md:flex items-center space-x-8">
                            <Link href={`/store/${slug}`} className="text-sm uppercase tracking-wide font-medium hover:text-gray-600 transition-colors">
                                Home
                            </Link>
                        </nav>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
                {/* Page Title */}
                <div className="mb-12">
                    <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2 heading-font uppercase tracking-wide">
                        Shopping Cart
                    </h1>
                    <p className="text-gray-600">{items.length} {items.length === 1 ? 'item' : 'items'} in your cart</p>
                </div>

                <div className="grid lg:grid-cols-3 gap-12">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 space-y-6">
                        {items.map((item) => (
                            <div key={item.id} className="bg-white border border-gray-200 p-6 flex gap-6 hover:shadow-md transition-shadow">
                                {/* Product Image */}
                                <div className="w-32 h-32 bg-gray-50 flex items-center justify-center overflow-hidden flex-shrink-0">
                                    {item.image.startsWith('http') || item.image.startsWith('/') ? (
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="w-full h-full object-cover"
                                        />
                                    ) : (
                                        <div className="text-6xl">{item.image}</div>
                                    )}
                                </div>

                                {/* Product Details */}
                                <div className="flex-1 flex flex-col justify-between">
                                    <div>
                                        <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.name}</h3>
                                        <p className="text-xl font-bold text-gray-900">₹{item.price.toFixed(2)}</p>
                                    </div>

                                    <div className="flex items-center justify-between mt-4">
                                        {/* Quantity Controls */}
                                        <div className="flex items-center border border-gray-300">
                                            <button
                                                onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                                                className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition-colors"
                                            >
                                                −
                                            </button>
                                            <span className="w-12 text-center font-semibold">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                                                className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 transition-colors"
                                            >
                                                +
                                            </button>
                                        </div>

                                        {/* Remove Button */}
                                        <button
                                            onClick={() => removeFromCart(item.productId)}
                                            className="text-sm text-gray-500 hover:text-red-600 transition-colors uppercase tracking-wide"
                                        >
                                            Remove
                                        </button>
                                    </div>
                                </div>

                                {/* Item Total */}
                                <div className="text-right">
                                    <p className="text-sm text-gray-500 mb-1">Total</p>
                                    <p className="text-xl font-bold text-gray-900">
                                        ₹{(item.price * item.quantity).toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        ))}

                        {/* Clear Cart Button */}
                        <button
                            onClick={clearCart}
                            className="text-sm text-gray-500 hover:text-red-600 transition-colors uppercase tracking-wide"
                        >
                            Clear Cart
                        </button>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-gray-50 p-8 sticky top-32">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 heading-font uppercase tracking-wide">
                                Order Summary
                            </h2>

                            <div className="space-y-4 mb-6">
                                <div className="flex justify-between text-gray-700">
                                    <span>Subtotal</span>
                                    <span className="font-semibold">₹{total.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-700">
                                    <span>Shipping</span>
                                    <span className="font-semibold text-green-600">Free</span>
                                </div>
                                <div className="border-t border-gray-300 pt-4 flex justify-between text-lg font-bold text-gray-900">
                                    <span>Total</span>
                                    <span>₹{total.toFixed(2)}</span>
                                </div>
                            </div>

                            <Link
                                href={`/store/${slug}/checkout`}
                                className="block w-full bg-black text-white py-4 text-center text-sm uppercase tracking-wide font-semibold hover:bg-gray-800 transition-colors mb-4"
                            >
                                Proceed to Checkout
                            </Link>

                            <Link
                                href={`/store/${slug}`}
                                className="block w-full border border-gray-300 text-gray-700 py-4 text-center text-sm uppercase tracking-wide font-semibold hover:bg-gray-100 transition-colors"
                            >
                                Continue Shopping
                            </Link>

                            {/* Features */}
                            <div className="mt-8 pt-8 border-t border-gray-300 space-y-3">
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <span className="text-green-600">✓</span>
                                    <span>Free delivery on orders above ₹499</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <span className="text-green-600">✓</span>
                                    <span>Easy 30-day returns</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm text-gray-600">
                                    <span className="text-green-600">✓</span>
                                    <span>Secure checkout</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
