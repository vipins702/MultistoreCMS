"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function OrderConfirmationContent() {
    const searchParams = useSearchParams();
    const orderId = searchParams.get("orderId");
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (orderId) {
            // Fetch order details
            fetch(`/api/orders?orderId=${orderId}`)
                .then((res) => res.json())
                .then((data) => {
                    setOrder(data);
                    setLoading(false);
                })
                .catch(() => setLoading(false));
        } else {
            setLoading(false);
        }
    }, [orderId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4 animate-spin">⏳</div>
                    <div className="text-xl text-gray-600">Loading order details...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-blue-50">
            {/* Header */}
            <header className="bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <Link href="/" className="text-2xl font-bold text-[#253F4E]">
                            <span className="text-[#61B482]">Fresh</span>Mart
                        </Link>
                        <Link href="/" className="text-sm text-gray-600 hover:text-[#61B482]">
                            Continue Shopping →
                        </Link>
                    </div>
                </div>
            </header>

            <div className="max-w-4xl mx-auto px-4 py-12">
                {/* Success Animation */}
                <div className="text-center mb-12">
                    <div className="inline-block relative">
                        <div className="w-32 h-32 bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center text-7xl animate-bounce shadow-2xl">
                            ✓
                        </div>
                        <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-20"></div>
                    </div>
                    <h1 className="text-5xl font-bold text-gray-900 mt-8 mb-4">
                        Order Confirmed! 🎉
                    </h1>
                    <p className="text-xl text-gray-600">
                        Thank you for your purchase! Your order has been successfully placed.
                    </p>
                </div>

                {/* Order Details Card */}
                <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden mb-8">
                    <div className="bg-gradient-to-r from-[#61B482] to-[#4CAF50] p-6 text-white">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-sm opacity-90">Order Number</div>
                                <div className="text-3xl font-bold">{order?.orderNumber || "ORD-12345"}</div>
                            </div>
                            <div className="text-right">
                                <div className="text-sm opacity-90">Order Date</div>
                                <div className="text-lg font-semibold">
                                    {new Date().toLocaleDateString("en-US", {
                                        month: "long",
                                        day: "numeric",
                                        year: "numeric",
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-8">
                        {/* Order Status */}
                        <div className="mb-8">
                            <h2 className="text-2xl font-bold text-gray-900 mb-4">Order Status</h2>
                            <div className="flex items-center gap-4">
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-sm font-medium text-gray-700">Processing</span>
                                        <span className="text-sm font-medium text-gray-700">Shipped</span>
                                        <span className="text-sm font-medium text-gray-700">Delivered</span>
                                    </div>
                                    <div className="relative">
                                        <div className="h-2 bg-gray-200 rounded-full">
                                            <div className="h-2 bg-gradient-to-r from-[#61B482] to-[#4CAF50] rounded-full w-1/3"></div>
                                        </div>
                                        <div className="absolute top-0 left-0 w-4 h-4 bg-[#61B482] rounded-full -mt-1 border-4 border-white shadow"></div>
                                    </div>
                                </div>
                            </div>
                            <p className="text-sm text-gray-600 mt-4">
                                Your order is being processed. You'll receive a confirmation email shortly.
                            </p>
                        </div>

                        {/* Estimated Delivery */}
                        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
                            <div className="flex items-center gap-4">
                                <div className="text-5xl">📦</div>
                                <div>
                                    <div className="font-bold text-gray-900 text-lg">Estimated Delivery</div>
                                    <div className="text-2xl font-bold text-blue-600">
                                        {new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toLocaleDateString("en-US", {
                                            month: "long",
                                            day: "numeric",
                                            year: "numeric",
                                        })}
                                    </div>
                                    <div className="text-sm text-gray-600 mt-1">
                                        Typically arrives in 5-7 business days
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Order Summary */}
                        <div className="border-t border-gray-200 pt-6">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h3>
                            <div className="space-y-3">
                                <div className="flex justify-between text-gray-700">
                                    <span>Subtotal</span>
                                    <span className="font-semibold">${order?.subtotal?.toFixed(2) || "45.50"}</span>
                                </div>
                                <div className="flex justify-between text-gray-700">
                                    <span>Shipping</span>
                                    <span className="font-semibold">${order?.shipping?.toFixed(2) || "5.99"}</span>
                                </div>
                                <div className="flex justify-between text-gray-700">
                                    <span>Tax</span>
                                    <span className="font-semibold">${order?.tax?.toFixed(2) || "4.09"}</span>
                                </div>
                                <div className="border-t border-gray-200 pt-3 flex justify-between text-xl font-bold text-gray-900">
                                    <span>Total</span>
                                    <span className="text-[#61B482]">${order?.total?.toFixed(2) || "55.58"}</span>
                                </div>
                            </div>
                        </div>

                        {/* Payment Method */}
                        <div className="border-t border-gray-200 pt-6 mt-6">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">Payment Method</h3>
                            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                                <div className="text-3xl">💳</div>
                                <div>
                                    <div className="font-semibold text-gray-900">
                                        {order?.paymentMethod || "Credit Card"}
                                    </div>
                                    <div className="text-sm text-gray-600">Payment successful</div>
                                </div>
                            </div>
                        </div>

                        {/* Shipping Address */}
                        <div className="border-t border-gray-200 pt-6 mt-6">
                            <h3 className="text-xl font-bold text-gray-900 mb-4">Shipping Address</h3>
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <div className="font-semibold text-gray-900">{order?.shippingAddress?.name || "John Doe"}</div>
                                <div className="text-gray-600 mt-1">
                                    {order?.shippingAddress?.address || "123 Main Street"}
                                </div>
                                <div className="text-gray-600">
                                    {order?.shippingAddress?.city || "New York"}, {order?.shippingAddress?.state || "NY"} {order?.shippingAddress?.zip || "10001"}
                                </div>
                                <div className="text-gray-600">
                                    {order?.shippingAddress?.country || "United States"}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="grid md:grid-cols-3 gap-4">
                    <Link
                        href="/orders"
                        className="flex items-center justify-center gap-2 px-6 py-4 bg-white border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:border-[#61B482] hover:text-[#61B482] transition-all"
                    >
                        <span>📋</span> View All Orders
                    </Link>
                    <Link
                        href="/"
                        className="flex items-center justify-center gap-2 px-6 py-4 bg-gradient-to-r from-[#61B482] to-[#4CAF50] text-white rounded-xl font-bold hover:shadow-lg transition-all"
                    >
                        <span>🛒</span> Continue Shopping
                    </Link>
                    <button className="flex items-center justify-center gap-2 px-6 py-4 bg-white border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:border-blue-600 hover:text-blue-600 transition-all">
                        <span>📧</span> Email Receipt
                    </button>
                </div>

                {/* Help Section */}
                <div className="mt-12 text-center">
                    <p className="text-gray-600 mb-4">
                        Need help with your order? We're here to assist!
                    </p>
                    <div className="flex items-center justify-center gap-6">
                        <a href="mailto:support@freshmart.com" className="text-[#61B482] hover:text-[#4CAF50] font-semibold">
                            📧 Email Support
                        </a>
                        <a href="tel:+1234567890" className="text-[#61B482] hover:text-[#4CAF50] font-semibold">
                            📞 Call Us
                        </a>
                        <Link href="/help" className="text-[#61B482] hover:text-[#4CAF50] font-semibold">
                            ❓ Help Center
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function OrderConfirmationPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4 animate-spin">⏳</div>
                    <div className="text-xl text-gray-600">Loading order context...</div>
                </div>
            </div>
        }>
            <OrderConfirmationContent />
        </Suspense>
    );
}
