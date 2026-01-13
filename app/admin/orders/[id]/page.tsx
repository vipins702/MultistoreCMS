"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

const orderStatuses = [
    { value: "PENDING", label: "Pending", color: "bg-yellow-100 text-yellow-800", icon: "⏳" },
    { value: "CONFIRMED", label: "Confirmed", color: "bg-blue-100 text-blue-800", icon: "✓" },
    { value: "PROCESSING", label: "Processing", color: "bg-purple-100 text-purple-800", icon: "⚙️" },
    { value: "SHIPPED", label: "Shipped", color: "bg-indigo-100 text-indigo-800", icon: "🚚" },
    { value: "DELIVERED", label: "Delivered", color: "bg-green-100 text-green-800", icon: "✅" },
    { value: "CANCELLED", label: "Cancelled", color: "bg-red-100 text-red-800", icon: "❌" },
];

export default function OrderDetailPage() {
    const params = useParams();
    const orderId = params.id as string;
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [trackingNumber, setTrackingNumber] = useState("");

    useEffect(() => {
        // Fetch order details from database
        fetch(`/api/orders/${orderId}`)
            .then((res) => res.json())
            .then((data) => {
                console.log('Order API response:', data);
                // API returns { order: {...} }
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

            // If it's a success and we have a new tracking number, update the state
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

    const generateShippingLabel = () => {
        // Generate PDF shipping label
        window.print();
    };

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

    if (!order) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4">❌</div>
                    <div className="text-xl text-gray-600">Order not found</div>
                    <Link href="/admin/orders" className="mt-4 inline-block text-blue-600 hover:underline">
                        ← Back to Orders
                    </Link>
                </div>
            </div>
        );
    }

    const currentStatusIndex = orderStatuses.findIndex(s => s.value === order.status);
    const items = order.items || [];
    const customer = order.customer || {};
    const shippingAddress = order.shippingAddress || {};

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Admin Header */}
            <header className="bg-white border-b sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-8">
                            <Link href="/admin" className="text-2xl font-bold text-gray-900">
                                Admin Panel
                            </Link>
                            <nav className="hidden md:flex items-center gap-6">
                                <Link href="/admin" className="text-gray-600 hover:text-gray-900">Dashboard</Link>
                                <Link href="/admin/products" className="text-gray-600 hover:text-gray-900">Products</Link>
                                <Link href="/admin/orders" className="text-gray-900 font-semibold">Orders</Link>
                                <Link href="/admin/customers" className="text-gray-600 hover:text-gray-900">Customers</Link>
                            </nav>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Breadcrumb */}
                <div className="mb-6">
                    <Link href="/admin/orders" className="text-blue-600 hover:underline">← Back to Orders</Link>
                </div>

                {/* Order Header */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 mb-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Order {order.orderNumber}</h1>
                            <p className="text-gray-600 mt-1">
                                Placed on {new Date(order.createdAt).toLocaleDateString("en-US", {
                                    month: "long",
                                    day: "numeric",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })}
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={generateShippingLabel}
                                className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-all"
                            >
                                🖨️ Print Label
                            </button>
                        </div>
                    </div>

                    {/* Status Update */}
                    <div className="border-t border-gray-200 pt-6">
                        <h3 className="text-lg font-bold text-gray-900 mb-4">Update Order Status</h3>
                        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                            {orderStatuses.map((status) => (
                                <button
                                    key={status.value}
                                    onClick={() => updateOrderStatus(status.value)}
                                    disabled={updating}
                                    className={`p-4 rounded-lg border-2 transition-all ${order.status === status.value
                                        ? "border-blue-600 bg-blue-50"
                                        : "border-gray-200 hover:border-blue-600"
                                        } ${updating ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
                                >
                                    <div className="text-3xl mb-2">{status.icon}</div>
                                    <div className="text-sm font-semibold text-gray-900">{status.label}</div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Order Details */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Order Items */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Order Items</h2>
                            <div className="space-y-4">
                                {items.map((item: any) => (
                                    <div key={item.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                                        <div className="w-16 h-16 bg-white rounded-lg flex items-center justify-center border border-gray-200">
                                            {item.product?.images?.[0]?.url ? (
                                                <img src={item.product.images[0].url} alt={item.productName} className="w-full h-full object-cover rounded-lg" />
                                            ) : (
                                                <span className="text-2xl">📦</span>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="font-semibold text-gray-900">{item.productName}</div>
                                            <div className="text-sm text-gray-600">Quantity: {item.quantity}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="font-bold text-gray-900">₹{(item.price * item.quantity).toFixed(2)}</div>
                                            <div className="text-sm text-gray-600">₹{item.price.toFixed(2)} each</div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="border-t border-gray-200 mt-6 pt-6 space-y-3">
                                <div className="flex justify-between text-gray-700">
                                    <span>Subtotal</span>
                                    <span className="font-semibold">₹{order.subtotal?.toFixed(2) || '0.00'}</span>
                                </div>
                                <div className="flex justify-between text-gray-700">
                                    <span>Shipping</span>
                                    <span className="font-semibold">₹{order.shipping?.toFixed(2) || '0.00'}</span>
                                </div>
                                <div className="flex justify-between text-gray-700">
                                    <span>Tax</span>
                                    <span className="font-semibold">₹{order.tax?.toFixed(2) || '0.00'}</span>
                                </div>
                                <div className="border-t border-gray-200 pt-3 flex justify-between text-xl font-bold text-gray-900">
                                    <span>Total</span>
                                    <span className="text-green-600">₹{order.total.toFixed(2)}</span>
                                </div>
                            </div>
                        </div>

                        {/* Shipping Tracking */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Shipping Tracking</h2>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Tracking Number
                                </label>
                                <div className="flex gap-3">
                                    <input
                                        type="text"
                                        value={trackingNumber}
                                        onChange={(e) => setTrackingNumber(e.target.value)}
                                        placeholder="Enter tracking number"
                                        className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                    <button
                                        onClick={saveTrackingNumber}
                                        className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700"
                                    >
                                        Save
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* Customer Info */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Customer Information</h3>
                            <div className="space-y-3">
                                <div>
                                    <div className="text-sm text-gray-600">Name</div>
                                    <div className="font-semibold text-gray-900">{customer.name || 'N/A'}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-600">Email</div>
                                    <div className="font-semibold text-gray-900">{customer.email || 'N/A'}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-600">Phone</div>
                                    <div className="font-semibold text-gray-900">{customer.phone || 'N/A'}</div>
                                </div>
                            </div>
                        </div>

                        {/* Shipping Address */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Shipping Address</h3>
                            <div className="text-gray-700 leading-relaxed">
                                <div className="font-semibold">{shippingAddress.fullName || 'N/A'}</div>
                                <div>{shippingAddress.address1 || ''}</div>
                                {shippingAddress.address2 && <div>{shippingAddress.address2}</div>}
                                <div>
                                    {shippingAddress.city || ''}, {shippingAddress.state || ''} {shippingAddress.zipCode || ''}
                                </div>
                                <div>{shippingAddress.country || ''}</div>
                            </div>
                        </div>

                        {/* Payment Info */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Payment Information</h3>
                            <div className="space-y-3">
                                <div>
                                    <div className="text-sm text-gray-600">Payment Method</div>
                                    <div className="font-semibold text-gray-900">{order.paymentMethod || 'COD'}</div>
                                </div>
                                <div>
                                    <div className="text-sm text-gray-600">Payment Status</div>
                                    <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${order.paymentStatus === "PAID" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"
                                        }`}>
                                        {order.paymentStatus}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
