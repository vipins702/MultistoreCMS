"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import Link from "next/link";

export default function CheckoutPage() {
    const router = useRouter();
    const params = useParams();
    const slug = params.slug as string;
    const { items, total, clearCart } = useCart();
    const [loading, setLoading] = useState(false);
    const [tenant, setTenant] = useState<any>(null);
    const [formData, setFormData] = useState({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
        paymentMethod: "COD",
    });

    useEffect(() => {
        if (items.length === 0) {
            router.push(`/store/${slug}/cart`);
            return;
        }

        const loadTenant = async () => {
            const res = await fetch(`/api/tenants/by-slug?slug=${slug}`);
            const data = await res.json();
            if (data.tenant) {
                setTenant(data.tenant);
            }
        };
        loadTenant();
    }, [items, slug, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (!tenant) {
                alert("Tenant information not loaded. Please try again.");
                setLoading(false);
                return;
            }

            console.log("Submitting order with data:", {
                tenantId: tenant.id,
                customerName: formData.customerName,
                customerEmail: formData.customerEmail,
                itemsCount: items.length,
                total
            });

            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    tenantId: tenant.id,
                    customerName: formData.customerName,
                    customerEmail: formData.customerEmail,
                    customerPhone: formData.customerPhone,
                    shippingAddress: `${formData.address}, ${formData.city}, ${formData.state} ${formData.zipCode}`,
                    items,
                    total,
                    paymentMethod: formData.paymentMethod,
                }),
            });

            const data = await res.json();
            console.log("Order API response:", data);

            if (res.ok && data.success && data.order) {
                console.log("Order created successfully:", data.order.id);
                clearCart();

                // Show success message
                alert(`✅ Order placed successfully! Order Number: ${data.order.orderNumber}`);

                // Redirect to store homepage for now (simpler redirect)
                const redirectUrl = `/store/${slug}`;
                console.log("Redirecting to:", redirectUrl);
                window.location.href = redirectUrl; // Use window.location for more reliable redirect
            } else {
                console.error("Order creation failed:", data);
                alert(`Error: ${data.error || "Failed to create order"}`);
            }
        } catch (err) {
            console.error("Error placing order:", err);
            alert(`Failed to place order: ${err instanceof Error ? err.message : "Unknown error"}`);
        } finally {
            setLoading(false);
        }
    };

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
            <header className="bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16 lg:h-20">
                        <Link href={`/store/${slug}`} className="flex-shrink-0">
                            <h1 className="text-2xl lg:text-3xl font-bold tracking-[0.3em] heading-font">
                                {tenant?.name || 'LUXE'}
                            </h1>
                        </Link>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="text-gray-900 font-semibold">Checkout</span>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
                <div className="mb-12">
                    <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2 heading-font uppercase tracking-wide">
                        Checkout
                    </h1>
                    <p className="text-gray-600">Complete your order</p>
                </div>

                <div className="grid lg:grid-cols-3 gap-12">
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit} className="space-y-8">
                            {/* Contact Information */}
                            <div className="bg-white border border-gray-200 p-8">
                                <h2 className="text-xl font-bold text-gray-900 mb-6 heading-font uppercase tracking-wide">
                                    Contact Information
                                </h2>
                                <div className="grid md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Full Name *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.customerName}
                                            onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Email Address *
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={formData.customerEmail}
                                            onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                                            placeholder="john@example.com"
                                        />
                                    </div>
                                </div>
                                <div className="mt-6">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Phone Number *
                                    </label>
                                    <input
                                        type="tel"
                                        required
                                        value={formData.customerPhone}
                                        onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                                        className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                                        placeholder="+91 98765 43210"
                                    />
                                </div>
                            </div>

                            {/* Shipping Address */}
                            <div className="bg-white border border-gray-200 p-8">
                                <h2 className="text-xl font-bold text-gray-900 mb-6 heading-font uppercase tracking-wide">
                                    Shipping Address
                                </h2>
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                                            Street Address *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                                            placeholder="123 Main Street"
                                        />
                                    </div>
                                    <div className="grid md:grid-cols-3 gap-6">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                City *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.city}
                                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                                                placeholder="Mumbai"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                State *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.state}
                                                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                                                placeholder="Maharashtra"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                                Postal Code *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={formData.zipCode}
                                                onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                                                placeholder="400001"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Payment Method */}
                            <div className="bg-white border border-gray-200 p-8">
                                <h2 className="text-xl font-bold text-gray-900 mb-6 heading-font uppercase tracking-wide">
                                    Payment Method
                                </h2>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <label className={`flex items-center gap-4 p-6 border-2 cursor-pointer transition-all ${formData.paymentMethod === "COD"
                                        ? "border-black bg-gray-50"
                                        : "border-gray-200 hover:border-gray-400"
                                        }`}>
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="COD"
                                            checked={formData.paymentMethod === "COD"}
                                            onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                                            className="w-4 h-4"
                                        />
                                        <div>
                                            <span className="block font-semibold text-gray-900">Cash on Delivery</span>
                                            <span className="text-sm text-gray-600">Pay when you receive</span>
                                        </div>
                                    </label>
                                    <label className={`flex items-center gap-4 p-6 border-2 cursor-pointer transition-all ${formData.paymentMethod === "STRIPE"
                                        ? "border-black bg-gray-50"
                                        : "border-gray-200 hover:border-gray-400"
                                        }`}>
                                        <input
                                            type="radio"
                                            name="payment"
                                            value="STRIPE"
                                            checked={formData.paymentMethod === "STRIPE"}
                                            onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                                            className="w-4 h-4"
                                        />
                                        <div>
                                            <span className="block font-semibold text-gray-900">Card Payment</span>
                                            <span className="text-sm text-gray-600">Secure online payment</span>
                                        </div>
                                    </label>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-black text-white py-4 text-sm uppercase tracking-wide font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading ? "Processing..." : "Place Order"}
                            </button>
                        </form>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-gray-50 p-8 sticky top-24">
                            <h2 className="text-xl font-bold text-gray-900 mb-6 heading-font uppercase tracking-wide">
                                Order Summary
                            </h2>
                            <div className="space-y-4 mb-6">
                                {items.map((item) => (
                                    <div key={item.id} className="flex gap-4">
                                        <div className="w-16 h-16 bg-white border border-gray-200 flex items-center justify-center flex-shrink-0">
                                            {item.image.startsWith('http') || item.image.startsWith('/') ? (
                                                <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
                                            ) : (
                                                <div className="text-2xl">{item.image}</div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-semibold text-gray-900 line-clamp-1">{item.name}</p>
                                            <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm font-semibold text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="border-t border-gray-300 pt-6 space-y-3">
                                <div className="flex justify-between text-gray-700">
                                    <span>Subtotal</span>
                                    <span className="font-semibold">₹{total.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-gray-700">
                                    <span>Shipping</span>
                                    <span className="font-semibold text-green-600">Free</span>
                                </div>
                                <div className="border-t border-gray-300 pt-3 flex justify-between text-lg font-bold text-gray-900">
                                    <span>Total</span>
                                    <span>₹{total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
