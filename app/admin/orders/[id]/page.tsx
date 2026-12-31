"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const orderStatuses = [
    { value: "PENDING", label: "Order Placed", color: "from-amber-400 to-orange-500", icon: "📋", description: "Your order has been received" },
    { value: "CONFIRMED", label: "Confirmed", color: "from-blue-400 to-indigo-500", icon: "✅", description: "Order confirmed by seller" },
    { value: "PROCESSING", label: "Processing", color: "from-purple-400 to-violet-500", icon: "⚙️", description: "Order is being prepared" },
    { value: "SHIPPED", label: "Shipped", color: "from-cyan-400 to-blue-500", icon: "🚚", description: "On the way to you" },
    { value: "DELIVERED", label: "Delivered", color: "from-emerald-400 to-green-500", icon: "🎉", description: "Package delivered" },
    { value: "CANCELLED", label: "Cancelled", color: "from-red-400 to-rose-500", icon: "❌", description: "Order was cancelled" },
];

const getStatusIndex = (status: string) => {
    const idx = orderStatuses.findIndex(s => s.value === status);
    return idx === -1 ? 0 : idx;
};

export default function OrderDetailPage() {
    const params = useParams();
    const orderId = params.id as string;
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [trackingNumber, setTrackingNumber] = useState("");

    useEffect(() => {
        fetch(`/api/orders/${orderId}`)
            .then((res) => res.json())
            .then((data) => {
                const orderData = data.order || data;
                setOrder(orderData);
                setTrackingNumber(orderData.trackingNumber || "");
                setLoading(false);
            })
            .catch((error) => {
                console.error("Error fetching order:", error);
                setLoading(false);
            });
    }, [orderId]);

    const updateOrderStatus = async (newStatus: string) => {
        setUpdating(true);
        try {
            const response = await fetch(`/api/orders/${orderId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status: newStatus }),
            });
            const updatedOrder = await response.json();

            if (response.ok && updatedOrder.trackingNumber) {
                setTrackingNumber(updatedOrder.trackingNumber);
                if (newStatus === "SHIPPED") {
                    alert(`Order marked as shipped! Tracking number: ${updatedOrder.trackingNumber}`);
                }
            }

            setOrder(updatedOrder);
        } catch (error) {
            console.error("Error updating status:", error);
            alert("Failed to update order status");
        }
        setUpdating(false);
    };

    const saveTrackingNumber = async () => {
        try {
            const response = await fetch(`/api/orders/${orderId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ trackingNumber }),
            });
            const updatedOrder = await response.json();
            setOrder(updatedOrder);
            alert("Tracking number saved successfully!");
        } catch (error) {
            console.error("Error saving tracking number:", error);
            alert("Failed to save tracking number");
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="relative w-20 h-20 mx-auto mb-6">
                        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 animate-spin" style={{
                            mask: 'linear-gradient(transparent 30%, black 70%)',
                            WebkitMask: 'linear-gradient(transparent 30%, black 70%)'
                        }} />
                        <div className="absolute inset-2 rounded-full bg-[var(--bg-primary)]" />
                        <div className="absolute inset-0 flex items-center justify-center text-2xl">📦</div>
                    </div>
                    <p className="text-sm font-bold text-[var(--text-muted)] uppercase tracking-widest animate-pulse">Loading Order...</p>
                </div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="text-8xl mb-6 opacity-30">📦</div>
                    <h3 className="text-2xl font-black text-[var(--text-primary)] mb-2">Order Not Found</h3>
                    <p className="text-[var(--text-muted)] mb-4">This order doesn't exist or has been deleted.</p>
                    <Link href="/admin/orders" className="text-purple-400 hover:text-purple-300 font-bold">
                        ← Back to Orders
                    </Link>
                </div>
            </div>
        );
    }

    const currentStatusIndex = getStatusIndex(order.status);
    const isCancelled = order.status === "CANCELLED";
    const items = order.items || [];
    const customer = order.customer || {};
    const shippingAddress = order.shippingAddress || {};

    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div className="flex items-center gap-4">
                <Link
                    href="/admin/orders"
                    className="w-12 h-12 flex items-center justify-center rounded-2xl bg-[var(--bg-tertiary)] hover:bg-[var(--bg-elevated)] transition-all group border border-[var(--border-light)]"
                >
                    <span className="text-xl group-hover:-translate-x-1 transition-transform">←</span>
                </Link>
                <div>
                    <h1 className="text-3xl font-black text-[var(--text-primary)] tracking-tight">Order #{order.orderNumber || order.id.substring(0, 8).toUpperCase()}</h1>
                    <p className="text-sm text-[var(--text-muted)] font-medium">
                        Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
                            month: 'long',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                        })}
                    </p>
                </div>
            </div>

            {/* ============================================ */}
            {/* DELIVERY TRACKING TIMELINE - THE JOURNEY */}
            {/* ============================================ */}
            <div className="magic-card-glass overflow-hidden">
                <div className="p-8 bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h2 className="text-2xl font-black text-white mb-1">📦 Order Journey</h2>
                            <p className="text-purple-100 text-sm">Track your order progress in real-time</p>
                        </div>
                        {order.trackingNumber && (
                            <div className="bg-white/20 backdrop-blur-sm rounded-2xl px-6 py-3">
                                <p className="text-xs text-purple-100 uppercase tracking-wider font-bold">Tracking Number</p>
                                <p className="text-lg font-black text-white">{order.trackingNumber}</p>
                            </div>
                        )}
                    </div>

                    {/* Timeline Journey */}
                    <div className="relative">
                        {/* Progress Bar Background */}
                        <div className="absolute top-10 left-0 right-0 h-2 bg-white/20 rounded-full" />

                        {/* Active Progress Bar */}
                        <div
                            className={`absolute top-10 left-0 h-2 rounded-full transition-all duration-1000 ease-out ${isCancelled
                                ? 'bg-gradient-to-r from-red-400 to-rose-500'
                                : 'bg-gradient-to-r from-white to-emerald-300'
                                }`}
                            style={{
                                width: isCancelled
                                    ? '100%'
                                    : `${(currentStatusIndex / (orderStatuses.length - 2)) * 100}%`
                            }}
                        />

                        {/* Status Points */}
                        <div className="relative flex justify-between">
                            {orderStatuses.slice(0, -1).map((status, index) => {
                                const isCompleted = currentStatusIndex >= index && !isCancelled;
                                const isCurrent = currentStatusIndex === index && !isCancelled;
                                const isUpcoming = currentStatusIndex < index && !isCancelled;

                                return (
                                    <div key={status.value} className="flex flex-col items-center relative z-10" style={{ width: '20%' }}>
                                        {/* Status Circle */}
                                        <div
                                            className={`
                                                w-20 h-20 rounded-full flex items-center justify-center text-3xl
                                                transition-all duration-500 transform
                                                ${isCompleted ? 'bg-white shadow-2xl scale-100' : ''}
                                                ${isCurrent ? 'bg-white shadow-2xl scale-110 ring-4 ring-white/50 animate-pulse' : ''}
                                                ${isUpcoming ? 'bg-white/30 backdrop-blur-sm' : ''}
                                                ${isCancelled ? 'bg-white/20' : ''}
                                            `}
                                        >
                                            <span className={`${isUpcoming ? 'opacity-50' : ''} ${isCancelled ? 'opacity-30' : ''}`}>
                                                {isCancelled && index === orderStatuses.length - 2 ? '❌' : status.icon}
                                            </span>
                                        </div>

                                        {/* Status Label */}
                                        <div className="mt-4 text-center">
                                            <p className={`font-bold text-sm ${isCompleted || isCurrent ? 'text-white' : 'text-white/50'
                                                }`}>
                                                {status.label}
                                            </p>
                                            <p className={`text-xs mt-1 ${isCompleted || isCurrent ? 'text-purple-100' : 'text-white/30'
                                                }`}>
                                                {status.description}
                                            </p>
                                        </div>

                                        {/* Completed Checkmark */}
                                        {isCompleted && !isCurrent && (
                                            <div className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full flex items-center justify-center text-white text-xs shadow-lg">
                                                ✓
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Cancelled Status */}
                    {isCancelled && (
                        <div className="mt-8 bg-red-500/20 backdrop-blur-sm rounded-2xl p-6 border border-red-300/30">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center text-3xl">
                                    ❌
                                </div>
                                <div>
                                    <p className="font-black text-white text-lg">Order Cancelled</p>
                                    <p className="text-red-100 text-sm">This order has been cancelled and will not be processed.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Current Status Message */}
                    {!isCancelled && (
                        <div className="mt-8 bg-white/10 backdrop-blur-sm rounded-2xl p-6 border border-white/20">
                            <div className="flex items-center gap-4">
                                <div className={`w-16 h-16 bg-gradient-to-r ${orderStatuses[currentStatusIndex].color} rounded-full flex items-center justify-center text-3xl shadow-lg`}>
                                    {orderStatuses[currentStatusIndex].icon}
                                </div>
                                <div>
                                    <p className="font-black text-white text-lg">{orderStatuses[currentStatusIndex].label}</p>
                                    <p className="text-purple-100 text-sm">{orderStatuses[currentStatusIndex].description}</p>
                                </div>
                                {currentStatusIndex < orderStatuses.length - 2 && (
                                    <div className="ml-auto text-right">
                                        <p className="text-xs text-purple-200 uppercase tracking-wider">Next Step</p>
                                        <p className="font-bold text-white">{orderStatuses[currentStatusIndex + 1].label}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Status Update Buttons */}
                <div className="p-8 bg-[var(--bg-secondary)] border-t border-[var(--border-light)]">
                    <h3 className="text-lg font-black text-[var(--text-primary)] mb-4">Update Order Status</h3>
                    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
                        {orderStatuses.map((status) => (
                            <button
                                key={status.value}
                                onClick={() => updateOrderStatus(status.value)}
                                disabled={updating}
                                className={`
                                    p-4 rounded-2xl border-2 transition-all duration-300 group
                                    ${order.status === status.value
                                        ? 'border-purple-500 bg-purple-500/20 shadow-lg shadow-purple-500/20 scale-105'
                                        : 'border-[var(--border-light)] bg-[var(--bg-tertiary)] hover:border-purple-400 hover:bg-purple-500/10'
                                    }
                                    ${updating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer hover:scale-105'}
                                `}
                            >
                                <div className={`text-2xl mb-2 transition-transform group-hover:scale-110`}>{status.icon}</div>
                                <div className={`text-xs font-bold ${order.status === status.value ? 'text-purple-400' : 'text-[var(--text-secondary)]'}`}>
                                    {status.label}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content Grid */}
            <div className="grid lg:grid-cols-3 gap-8">
                {/* Left Column - Order Items */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Order Items */}
                    <div className="magic-card-glass p-8">
                        <h2 className="text-xl font-black text-[var(--text-primary)] mb-6 flex items-center gap-3">
                            <span className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center text-lg">🛒</span>
                            Order Items
                        </h2>
                        <div className="space-y-4">
                            {items.map((item: any, idx: number) => (
                                <div
                                    key={item.id || idx}
                                    className="flex items-center gap-4 p-4 bg-[var(--bg-tertiary)] rounded-2xl border border-[var(--border-light)] hover:border-purple-500/30 transition-all group"
                                >
                                    <div className="w-20 h-20 bg-[var(--bg-elevated)] rounded-xl flex items-center justify-center border border-[var(--border-light)] overflow-hidden shadow-sm group-hover:shadow-md transition-all">
                                        {item.product?.images?.[0]?.url ? (
                                            <img src={item.product.images[0].url} alt={item.productName} className="w-full h-full object-cover" />
                                        ) : (
                                            <span className="text-3xl">📦</span>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <div className="font-bold text-[var(--text-primary)] text-lg">{item.productName}</div>
                                        <div className="text-sm text-[var(--text-muted)] font-medium">SKU: {item.product?.sku || 'N/A'}</div>
                                        <div className="flex items-center gap-4 mt-2">
                                            <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs font-bold">
                                                Qty: {item.quantity}
                                            </span>
                                            <span className="text-sm text-[var(--text-secondary)]">@ ₹{item.price?.toFixed(2)}</span>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-2xl font-black bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">₹{(item.price * item.quantity).toFixed(2)}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Price Summary */}
                        <div className="mt-8 pt-6 border-t border-[var(--border-light)]">
                            <div className="space-y-3">
                                <div className="flex justify-between text-[var(--text-secondary)]">
                                    <span>Subtotal</span>
                                    <span className="font-bold">₹{order.subtotal?.toFixed(2) || '0.00'}</span>
                                </div>
                                <div className="flex justify-between text-[var(--text-secondary)]">
                                    <span>Shipping</span>
                                    <span className="font-bold">₹{order.shipping?.toFixed(2) || '0.00'}</span>
                                </div>
                                <div className="flex justify-between text-[var(--text-secondary)]">
                                    <span>Tax</span>
                                    <span className="font-bold">₹{order.tax?.toFixed(2) || '0.00'}</span>
                                </div>
                                {order.discount > 0 && (
                                    <div className="flex justify-between text-emerald-400">
                                        <span>Discount</span>
                                        <span className="font-bold">-₹{order.discount?.toFixed(2)}</span>
                                    </div>
                                )}
                            </div>
                            <div className="mt-4 pt-4 border-t border-[var(--border-light)] flex justify-between">
                                <span className="text-xl font-black text-[var(--text-primary)]">Total</span>
                                <span className="text-3xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">
                                    ₹{order.total.toFixed(2)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Tracking Number Input */}
                    <div className="magic-card-glass p-8">
                        <h2 className="text-xl font-black text-[var(--text-primary)] mb-6 flex items-center gap-3">
                            <span className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center text-lg">🔍</span>
                            Shipping Details
                        </h2>
                        <div>
                            <label className="block text-sm font-bold text-[var(--text-secondary)] mb-3 uppercase tracking-wider">
                                Tracking Number
                            </label>
                            <div className="flex gap-3">
                                <input
                                    type="text"
                                    value={trackingNumber}
                                    onChange={(e) => setTrackingNumber(e.target.value)}
                                    placeholder="Enter tracking number or courier ID"
                                    className="flex-1 px-5 py-4 bg-[var(--bg-tertiary)] border-2 border-[var(--border-light)] rounded-xl focus:outline-none focus:ring-4 focus:ring-purple-500/20 focus:border-purple-500 text-lg font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-all"
                                />
                                <button
                                    onClick={saveTrackingNumber}
                                    className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black rounded-xl hover:shadow-xl hover:shadow-purple-500/30 hover:scale-105 transition-all"
                                >
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Sidebar */}
                <div className="space-y-6">
                    {/* Customer Info Card */}
                    <div className="magic-card-glass p-6">
                        <h3 className="font-black text-[var(--text-primary)] mb-4 flex items-center gap-2">
                            <span className="text-xl">👤</span> Customer
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-xl font-bold">
                                    {(customer.name || 'C').charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <p className="font-bold text-[var(--text-primary)]">{customer.name || 'Guest'}</p>
                                    <p className="text-sm text-[var(--text-muted)]">{customer.email || 'N/A'}</p>
                                </div>
                            </div>
                            <div className="pt-4 border-t border-[var(--border-light)] space-y-3">
                                <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                                    <span className="text-lg">📧</span>
                                    <span className="text-sm font-medium">{customer.email || 'N/A'}</span>
                                </div>
                                <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                                    <span className="text-lg">📱</span>
                                    <span className="text-sm font-medium">{customer.phone || 'N/A'}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Shipping Address */}
                    <div className="magic-card-glass p-6">
                        <h3 className="font-black text-[var(--text-primary)] mb-4 flex items-center gap-2">
                            <span className="text-xl">📍</span> Shipping Address
                        </h3>
                        <div className="bg-[var(--bg-tertiary)] rounded-2xl p-4 text-[var(--text-secondary)] leading-relaxed border border-[var(--border-light)]">
                            <p className="font-bold text-[var(--text-primary)]">{shippingAddress.fullName || 'N/A'}</p>
                            <p>{shippingAddress.address1 || ''}</p>
                            {shippingAddress.address2 && <p>{shippingAddress.address2}</p>}
                            <p>
                                {shippingAddress.city || ''}, {shippingAddress.state || ''} {shippingAddress.zipCode || ''}
                            </p>
                            <p className="font-medium">{shippingAddress.country || ''}</p>
                            {shippingAddress.phone && (
                                <p className="mt-2 flex items-center gap-2">
                                    <span>📞</span>
                                    <span>{shippingAddress.phone}</span>
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Buyer note and payment notes */}
                    {order.notes && (
                        <div className="magic-card-glass p-6">
                            <h3 className="font-black text-[var(--text-primary)] mb-4 flex items-center gap-2">
                                <span className="text-xl">📝</span> Notes
                            </h3>
                            <p className="text-sm text-[var(--text-secondary)] whitespace-pre-line">{order.notes}</p>
                        </div>
                    )}

                    {/* Payment Info */}
                    <div className="magic-card-glass p-6">
                        <h3 className="font-black text-[var(--text-primary)] mb-4 flex items-center gap-2">
                            <span className="text-xl">💳</span> Payment
                        </h3>
                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-[var(--bg-tertiary)] rounded-2xl border border-[var(--border-light)]">
                                <div>
                                    <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider">Method</p>
                                    <p className="font-bold text-[var(--text-primary)]">{order.paymentMethod === 'RAZORPAY' ? 'Razorpay (UPI / card)' : order.paymentMethod === 'COD' || !order.paymentMethod ? 'Cash on Delivery' : order.paymentMethod}</p>
                                </div>
                                <span className="text-2xl">{order.paymentMethod === 'card' || order.paymentMethod === 'STRIPE' ? '💳' : order.paymentMethod === 'upi' || order.paymentMethod === 'RAZORPAY' ? '📲' : '💵'}</span>
                            </div>
                            <div>
                                <p className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-2">Status</p>
                                <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold ${order.paymentStatus === 'PAID'
                                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                    : order.paymentStatus === 'FAILED'
                                        ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                                    }`}>
                                    <span className="w-2 h-2 rounded-full bg-current" />
                                    {order.paymentStatus}
                                </span>
                            </div>

                            {/* COD Payment Collection - Show when delivered and payment pending */}
                            {(order.paymentMethod === 'COD' || order.paymentMethod === 'cod' || !order.paymentMethod) &&
                                order.paymentStatus === 'PENDING' &&
                                order.status === 'DELIVERED' && (
                                    <button
                                        onClick={async () => {
                                            try {
                                                const res = await fetch(`/api/orders/${orderId}`, {
                                                    method: 'PATCH',
                                                    headers: { 'Content-Type': 'application/json' },
                                                    body: JSON.stringify({ paymentStatus: 'PAID' })
                                                });
                                                if (res.ok) {
                                                    const updated = await res.json();
                                                    setOrder(updated);
                                                    alert('✅ Payment marked as collected!');
                                                }
                                            } catch (err) {
                                                alert('Failed to update payment status');
                                            }
                                        }}
                                        className="w-full py-3 bg-gradient-to-r from-emerald-500 to-green-600 text-white font-bold rounded-xl hover:shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2"
                                    >
                                        <span>💵</span>
                                        Mark Payment Collected
                                    </button>
                                )}

                            {/* Already Paid Badge */}
                            {order.paymentStatus === 'PAID' && (
                                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-center">
                                    <span className="text-emerald-400 font-bold text-sm">✓ Payment Collected</span>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="bg-gradient-to-br from-purple-600 via-pink-600 to-orange-500 rounded-3xl p-6 text-white">
                        <h3 className="font-black text-lg mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                            <button
                                onClick={() => window.print()}
                                className="w-full py-3 bg-white/20 hover:bg-white/30 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                            >
                                🖨️ Print Invoice
                            </button>
                            <button className="w-full py-3 bg-white/20 hover:bg-white/30 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                                📧 Email Customer
                            </button>
                            <button className="w-full py-3 bg-white/20 hover:bg-white/30 rounded-xl font-bold transition-all flex items-center justify-center gap-2">
                                🏷️ Print Label
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
