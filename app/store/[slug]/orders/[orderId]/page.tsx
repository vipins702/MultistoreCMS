"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

export default function OrderConfirmationPage() {
    const params = useParams();
    const slug = params.slug as string;
    const orderId = params.orderId as string;
    const [order, setOrder] = useState<any>(null);
    const [tenant, setTenant] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = async () => {
            try {
                // Load tenant
                const tenantRes = await fetch(`/api/tenants/by-slug?slug=${slug}`);
                const tenantData = await tenantRes.json();
                if (tenantData.tenant) {
                    setTenant(tenantData.tenant);
                }

                // Load order
                const orderRes = await fetch(`/api/orders/${orderId}`);
                const orderData = await orderRes.json();
                if (orderData.order) {
                    setOrder(orderData.order);
                }
            } catch (error) {
                console.error("Error loading data:", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, [slug, orderId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading order details...</p>
                </div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900 mb-4">Order Not Found</h1>
                    <Link
                        href={`/store/${slug}`}
                        className="inline-block bg-black text-white px-8 py-4 text-sm uppercase tracking-wide font-semibold hover:bg-gray-800 transition-colors"
                    >
                        Return to Store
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
            <header className="bg-white border-b border-gray-100">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16 lg:h-20">
                        <Link href={`/store/${slug}`} className="flex-shrink-0">
                            <h1 className="text-2xl lg:text-3xl font-bold tracking-[0.3em] heading-font">
                                {tenant?.name || 'LUXE'}
                            </h1>
                        </Link>
                    </div>
                </div>
            </header>

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
                {/* Success Message */}
                <div className="text-center mb-12">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-6">
                        <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4 heading-font uppercase tracking-wide">
                        Order Confirmed!
                    </h1>
                    <p className="text-gray-600 text-lg mb-2">
                        Thank you for your order. We've received it and will process it shortly.
                    </p>
                    <p className="text-sm text-gray-500">
                        Order Number: <span className="font-semibold text-gray-900">{order.orderNumber}</span>
                    </p>
                </div>

                {/* Order Details */}
                <div className="bg-white border border-gray-200 p-8 mb-8">
                    <h2 className="text-xl font-bold text-gray-900 mb-6 heading-font uppercase tracking-wide">
                        Order Details
                    </h2>

                    {/* Customer Info */}
                    <div className="mb-6 pb-6 border-b border-gray-200">
                        <h3 className="font-semibold text-gray-900 mb-3">Customer Information</h3>
                        <div className="space-y-1 text-sm text-gray-600">
                            <p><span className="font-semibold">Name:</span> {order.customer?.name}</p>
                            <p><span className="font-semibold">Email:</span> {order.customer?.email}</p>
                            {order.customer?.phone && <p><span className="font-semibold">Phone:</span> {order.customer?.phone}</p>}
                        </div>
                    </div>

                    {/* Shipping Address */}
                    <div className="mb-6 pb-6 border-b border-gray-200">
                        <h3 className="font-semibold text-gray-900 mb-3">Shipping Address</h3>
                        {order.shippingAddress ? (
                            <div className="text-sm text-gray-600 space-y-1">
                                <p className="font-semibold">{order.shippingAddress.fullName}</p>
                                <p>{order.shippingAddress.address1}</p>
                                {order.shippingAddress.address2 && <p>{order.shippingAddress.address2}</p>}
                                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}</p>
                                <p>{order.shippingAddress.country}</p>
                                <p className="mt-2">Phone: {order.shippingAddress.phone}</p>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-600">No shipping address provided</p>
                        )}
                    </div>

                    {/* Order Items */}
                    <div className="mb-6 pb-6 border-b border-gray-200">
                        <h3 className="font-semibold text-gray-900 mb-4">Items Ordered</h3>
                        <div className="space-y-4">
                            {order.items?.map((item: any) => (
                                <div key={item.id} className="flex gap-4">
                                    <div className="w-16 h-16 bg-gray-50 flex items-center justify-center flex-shrink-0 border border-gray-200">
                                        {item.product?.images?.[0]?.url ? (
                                            <img
                                                src={item.product.images[0].url}
                                                alt={item.product.name}
                                                className="w-full h-full object-cover"
                                            />
                                        ) : (
                                            <div className="text-2xl">📦</div>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold text-gray-900">{item.product?.name}</p>
                                        <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-sm font-semibold text-gray-900">₹{item.total.toFixed(2)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="space-y-3">
                        <div className="flex justify-between text-gray-700">
                            <span>Subtotal</span>
                            <span className="font-semibold">₹{order.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-700">
                            <span>Shipping</span>
                            <span className="font-semibold text-green-600">Free</span>
                        </div>
                        <div className="border-t border-gray-300 pt-3 flex justify-between text-lg font-bold text-gray-900">
                            <span>Total</span>
                            <span>₹{order.total.toFixed(2)}</span>
                        </div>
                    </div>

                    {/* Payment Info */}
                    <div className="mt-6 pt-6 border-t border-gray-200">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Payment Method:</span>
                            <span className="font-semibold text-gray-900">
                                {order.paymentMethod === 'COD' ? 'Cash on Delivery' : order.paymentMethod === 'RAZORPAY' ? 'Paid online (UPI / card)' : 'Card Payment'}
                            </span>
                        </div>
                        <div className="flex items-center justify-between text-sm mt-2">
                            <span className="text-gray-600">Payment Status:</span>
                            <span className={`font-semibold ${order.paymentStatus === 'PAID' ? 'text-green-600' : 'text-orange-600'}`}>
                                {order.paymentStatus}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <Link
                        href={`/store/${slug}`}
                        className="flex-1 bg-black text-white py-4 text-center text-sm uppercase tracking-wide font-semibold hover:bg-gray-800 transition-colors"
                    >
                        Continue Shopping
                    </Link>
                    <button
                        onClick={() => window.print()}
                        className="flex-1 border border-gray-300 text-gray-700 py-4 text-center text-sm uppercase tracking-wide font-semibold hover:bg-gray-100 transition-colors"
                    >
                        Print Order
                    </button>
                </div>

                {/* Additional Info */}
                <div className="mt-8 p-6 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold text-gray-900 mb-3">What's Next?</h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-start gap-2">
                            <span className="text-green-600 mt-0.5">✓</span>
                            <span>You'll receive an order confirmation email shortly</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-green-600 mt-0.5">✓</span>
                            <span>We'll notify you when your order ships</span>
                        </li>
                        <li className="flex items-start gap-2">
                            <span className="text-green-600 mt-0.5">✓</span>
                            <span>Expected delivery: 3-5 business days</span>
                        </li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
