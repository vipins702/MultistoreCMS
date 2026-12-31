"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { useCart } from "@/contexts/CartContext";
import { useCustomerSession } from "@/contexts/CustomerSessionContext";
import Link from "next/link";
import { WhatsAppOrderButton } from "@/components/storefront/WhatsAppButton";
import { toWhatsAppNumber, orderMessage } from "@/lib/whatsapp";

declare global {
    interface Window {
        Razorpay?: any;
    }
}

type PaymentChoice = "RAZORPAY" | "COD";

interface CheckoutOptions {
    cod: boolean;
    razorpay: { keyId: string } | null;
}

interface PlacedOrder {
    id: string;
    orderNumber: string;
    total: number;
    paymentMethod: PaymentChoice;
    paid: boolean;
}

const RAZORPAY_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

function loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
        if (window.Razorpay) return resolve(true);
        const existing = document.querySelector(`script[src="${RAZORPAY_SCRIPT}"]`);
        if (existing) {
            existing.addEventListener("load", () => resolve(true));
            existing.addEventListener("error", () => resolve(false));
            return;
        }
        const script = document.createElement("script");
        script.src = RAZORPAY_SCRIPT;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}

const inputClass =
    "w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent";
const labelClass = "block text-sm font-semibold text-gray-700 mb-2";

export default function CheckoutPage() {
    const router = useRouter();
    const params = useParams();
    const slug = params.slug as string;
    const { items, total, clearCart } = useCart();
    const { customer, isLoading: sessionLoading } = useCustomerSession();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [tenant, setTenant] = useState<any>(null);
    const [options, setOptions] = useState<CheckoutOptions | null>(null);
    const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);
    const [paymentMessage, setPaymentMessage] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        customerName: "",
        customerEmail: "",
        customerPhone: "",
        address: "",
        city: "",
        state: "",
        zipCode: "",
        note: "",
        paymentMethod: "COD" as PaymentChoice,
    });

    // Load store info and the payment options it accepts
    useEffect(() => {
        const load = async () => {
            try {
                const [tenantRes, optionsRes] = await Promise.all([
                    fetch(`/api/tenants/by-slug?slug=${slug}`),
                    fetch(`/api/store/${slug}/checkout-options`),
                ]);
                const tenantData = await tenantRes.json();
                if (tenantData.tenant) setTenant(tenantData.tenant);
                if (optionsRes.ok) {
                    const opts: CheckoutOptions = await optionsRes.json();
                    setOptions(opts);
                    setFormData((prev) => ({ ...prev, paymentMethod: opts.razorpay ? "RAZORPAY" : "COD" }));
                } else {
                    setOptions({ cod: true, razorpay: null });
                }
            } catch {
                setOptions({ cod: true, razorpay: null });
            }
        };
        load();
    }, [slug]);

    // Send buyers back to the cart if it is empty (but not after an order is placed)
    useEffect(() => {
        if (items.length === 0 && !sessionLoading && !placedOrder) {
            router.push(`/store/${slug}/cart`);
        }
    }, [items.length, slug, router, sessionLoading, placedOrder]);

    // Pre-fill details for signed-in customers
    useEffect(() => {
        if (customer) {
            setFormData((prev) => ({
                ...prev,
                customerName: customer.name || prev.customerName,
                customerEmail: customer.email || prev.customerEmail,
                customerPhone: customer.phone || prev.customerPhone,
            }));
        }
    }, [customer]);

    const startOnlinePayment = useCallback(async (order: PlacedOrder) => {
        setPaymentMessage(null);
        setLoading(true);
        try {
            const ready = await loadRazorpayScript();
            if (!ready) throw new Error("Could not load the payment window. Please check your internet and try again.");

            const res = await fetch("/api/payments/razorpay/order", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ orderId: order.id }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Could not start the payment");

            const rzp = new window.Razorpay({
                key: data.keyId,
                order_id: data.razorpayOrderId,
                amount: data.amount,
                currency: data.currency,
                name: data.storeName,
                image: data.storeLogo || undefined,
                description: `Order ${data.orderNumber}`,
                prefill: data.prefill,
                theme: { color: "#111111" },
                handler: async (response: any) => {
                    try {
                        const verifyRes = await fetch("/api/payments/razorpay/verify", {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ orderId: order.id, ...response }),
                        });
                        const verifyData = await verifyRes.json();
                        if (!verifyRes.ok) throw new Error(verifyData.error || "Payment could not be verified");
                        setPlacedOrder({ ...order, paid: true });
                        setPaymentMessage(null);
                    } catch (err: any) {
                        setPaymentMessage(
                            `${err.message}. If money was taken from your account, the store will confirm your order once the payment reaches them.`
                        );
                    } finally {
                        setLoading(false);
                    }
                },
                modal: {
                    ondismiss: () => {
                        setLoading(false);
                        setPaymentMessage("Payment was not completed. Your order is saved, and you can try paying again.");
                    },
                },
            });
            rzp.on("payment.failed", (resp: any) => {
                setPaymentMessage(resp?.error?.description || "The payment failed. You can try again.");
            });
            rzp.open();
        } catch (err: any) {
            setLoading(false);
            setPaymentMessage(err.message || "Could not start the payment");
        }
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!tenant) {
            setError("Store information is still loading. Please try again in a moment.");
            return;
        }

        setLoading(true);
        try {
            const orderData: any = {
                tenantId: tenant.id,
                customerName: formData.customerName,
                customerEmail: formData.customerEmail,
                customerPhone: formData.customerPhone,
                shippingAddress: `${formData.address}, ${formData.city}, ${formData.state} ${formData.zipCode}`,
                addressFields: {
                    line1: formData.address,
                    city: formData.city,
                    state: formData.state,
                    zipCode: formData.zipCode,
                },
                items,
                total,
                note: formData.note,
                paymentMethod: formData.paymentMethod,
            };
            if (customer) orderData.customerId = customer.id;

            const res = await fetch("/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(orderData),
            });
            const data = await res.json();

            if (!res.ok || !data.success || !data.order) {
                throw new Error(data.error || "Failed to place the order");
            }

            const order: PlacedOrder = {
                id: data.order.id,
                orderNumber: data.order.orderNumber,
                total: data.order.total,
                paymentMethod: formData.paymentMethod,
                paid: false,
            };
            setPlacedOrder(order);
            clearCart();

            if (order.paymentMethod === "RAZORPAY") {
                await startOnlinePayment(order);
            } else {
                setLoading(false);
            }
        } catch (err: any) {
            setError(err.message || "Failed to place the order");
            setLoading(false);
        }
    };

    const header = (
        <header className="bg-white border-b border-gray-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between gap-4 h-16">
                    <Link href={`/store/${slug}`} className="text-xl font-bold tracking-wide truncate">
                        {tenant?.name || "Store"}
                    </Link>
                    <span className="text-sm text-gray-500 truncate">
                        {customer ? (
                            <>Signed in as <strong className="text-gray-900">{customer.email}</strong></>
                        ) : (
                            <Link
                                href={`/store/${slug}/login?callbackUrl=${encodeURIComponent(`/store/${slug}/checkout`)}`}
                                className="underline hover:text-black"
                            >
                                Sign in (optional)
                            </Link>
                        )}
                    </span>
                </div>
            </div>
        </header>
    );

    // ---------- After the order is placed ----------
    if (placedOrder) {
        const awaitingPayment = placedOrder.paymentMethod === "RAZORPAY" && !placedOrder.paid;
        return (
            <div className="min-h-screen bg-white">
                {header}
                <div className="max-w-lg mx-auto px-4 py-16 text-center">
                    <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl mx-auto mb-6 bg-gray-100">
                        {awaitingPayment ? "⏳" : "✅"}
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900 mb-2">
                        {awaitingPayment ? "Complete your payment" : "Thank you, your order is placed!"}
                    </h1>
                    <p className="text-gray-600 mb-6">
                        Order number <strong className="text-gray-900">{placedOrder.orderNumber}</strong> · ₹
                        {placedOrder.total.toLocaleString("en-IN")}
                    </p>
                    <p className="text-sm text-gray-600 mb-8">
                        {placedOrder.paymentMethod === "COD"
                            ? "Please keep the amount ready to pay on delivery."
                            : placedOrder.paid
                                ? "Your payment was received."
                                : "Your order is saved. Pay now to confirm it."}
                    </p>

                    {paymentMessage && (
                        <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg text-sm text-amber-800 text-left">
                            {paymentMessage}
                        </div>
                    )}

                    {awaitingPayment && (
                        <button
                            onClick={() => startOnlinePayment(placedOrder)}
                            disabled={loading}
                            className="w-full mb-4 bg-black text-white py-4 rounded-lg text-sm font-semibold hover:bg-gray-800 disabled:opacity-50"
                        >
                            {loading ? "Opening payment..." : `Pay ₹${placedOrder.total.toLocaleString("en-IN")} now`}
                        </button>
                    )}

                    <WhatsAppOrderButton
                        number={toWhatsAppNumber(tenant?.phone)}
                        label="Send order details on WhatsApp"
                        className="w-full py-4 mb-4 text-sm"
                        message={orderMessage({
                            storeName: tenant?.name || "",
                            orderNumber: placedOrder.orderNumber,
                            total: placedOrder.total,
                            paid: placedOrder.paid,
                            paymentMethod: placedOrder.paymentMethod,
                            customerName: formData.customerName,
                        })}
                    />

                    <Link href={`/store/${slug}`} className="block text-gray-600 hover:text-black underline">
                        Continue shopping
                    </Link>
                </div>
            </div>
        );
    }

    if (sessionLoading || !options) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-white">
                <div className="w-10 h-10 border-4 border-gray-200 border-t-black rounded-full animate-spin" />
            </div>
        );
    }

    const noPaymentOptions = !options.cod && !options.razorpay;

    return (
        <div className="min-h-screen bg-white">
            {header}

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-14">
                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

                <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
                    <div className="lg:col-span-2 order-2 lg:order-1">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            {/* Contact */}
                            <div className="border border-gray-200 rounded-xl p-5 sm:p-8">
                                <h2 className="text-lg font-bold text-gray-900 mb-5">Your details</h2>
                                <div className="grid sm:grid-cols-2 gap-5">
                                    <div>
                                        <label className={labelClass}>Full name *</label>
                                        <input
                                            type="text"
                                            required
                                            autoComplete="name"
                                            value={formData.customerName}
                                            onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                                            className={inputClass}
                                            placeholder="Priya Sharma"
                                        />
                                    </div>
                                    <div>
                                        <label className={labelClass}>Phone (WhatsApp) *</label>
                                        <input
                                            type="tel"
                                            required
                                            inputMode="tel"
                                            autoComplete="tel"
                                            value={formData.customerPhone}
                                            onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                                            className={inputClass}
                                            placeholder="+91 98765 43210"
                                        />
                                    </div>
                                </div>
                                <div className="mt-5">
                                    <label className={labelClass}>Email *</label>
                                    <input
                                        type="email"
                                        required
                                        autoComplete="email"
                                        value={formData.customerEmail}
                                        readOnly={Boolean(customer)}
                                        onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                                        className={`${inputClass} ${customer ? "bg-gray-50 text-gray-600" : ""}`}
                                        placeholder="you@example.com"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">We use this to send your order details.</p>
                                </div>
                            </div>

                            {/* Address */}
                            <div className="border border-gray-200 rounded-xl p-5 sm:p-8">
                                <h2 className="text-lg font-bold text-gray-900 mb-5">Delivery address</h2>
                                <div className="space-y-5">
                                    <div>
                                        <label className={labelClass}>House, street, area *</label>
                                        <input
                                            type="text"
                                            required
                                            autoComplete="street-address"
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                            className={inputClass}
                                            placeholder="Flat 12, Green Park, Andheri West"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-5">
                                        <div className="col-span-2 sm:col-span-1">
                                            <label className={labelClass}>City *</label>
                                            <input
                                                type="text"
                                                required
                                                autoComplete="address-level2"
                                                value={formData.city}
                                                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                                                className={inputClass}
                                                placeholder="Mumbai"
                                            />
                                        </div>
                                        <div>
                                            <label className={labelClass}>State *</label>
                                            <input
                                                type="text"
                                                required
                                                autoComplete="address-level1"
                                                value={formData.state}
                                                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                                                className={inputClass}
                                                placeholder="Maharashtra"
                                            />
                                        </div>
                                        <div>
                                            <label className={labelClass}>PIN code *</label>
                                            <input
                                                type="text"
                                                required
                                                inputMode="numeric"
                                                pattern="[0-9]{6}"
                                                maxLength={6}
                                                autoComplete="postal-code"
                                                value={formData.zipCode}
                                                onChange={(e) => setFormData({ ...formData, zipCode: e.target.value.replace(/\D/g, "") })}
                                                className={inputClass}
                                                placeholder="400001"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Note for the seller */}
                            <div className="border border-gray-200 rounded-xl p-5 sm:p-8">
                                <label className="block text-lg font-bold text-gray-900 mb-2">Order note (optional)</label>
                                <p className="text-sm text-gray-500 mb-4">Delivery date and time, message on the cake, size or anything the seller should know.</p>
                                <textarea
                                    rows={3}
                                    maxLength={500}
                                    value={formData.note}
                                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                                    className={inputClass}
                                    placeholder="e.g. Deliver on 14 Feb by 6 pm. Write 'Happy Birthday Riya' on the cake."
                                />
                            </div>

                            {/* Payment */}
                            <div className="border border-gray-200 rounded-xl p-5 sm:p-8">
                                <h2 className="text-lg font-bold text-gray-900 mb-5">Payment</h2>
                                {noPaymentOptions ? (
                                    <p className="text-sm text-gray-600">
                                        This store is not taking orders online right now. Please contact the store directly.
                                    </p>
                                ) : (
                                    <div className="grid gap-3">
                                        {options.razorpay && (
                                            <label
                                                className={`flex items-start gap-4 p-5 border-2 rounded-xl cursor-pointer transition-all ${formData.paymentMethod === "RAZORPAY" ? "border-black bg-gray-50" : "border-gray-200 hover:border-gray-400"}`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="payment"
                                                    value="RAZORPAY"
                                                    checked={formData.paymentMethod === "RAZORPAY"}
                                                    onChange={() => setFormData({ ...formData, paymentMethod: "RAZORPAY" })}
                                                    className="w-4 h-4 mt-1"
                                                />
                                                <div>
                                                    <span className="block font-semibold text-gray-900">Pay online: UPI, cards, netbanking</span>
                                                    <span className="text-sm text-gray-600">Google Pay, PhonePe, Paytm and more, through Razorpay</span>
                                                </div>
                                            </label>
                                        )}
                                        {options.cod && (
                                            <label
                                                className={`flex items-start gap-4 p-5 border-2 rounded-xl cursor-pointer transition-all ${formData.paymentMethod === "COD" ? "border-black bg-gray-50" : "border-gray-200 hover:border-gray-400"}`}
                                            >
                                                <input
                                                    type="radio"
                                                    name="payment"
                                                    value="COD"
                                                    checked={formData.paymentMethod === "COD"}
                                                    onChange={() => setFormData({ ...formData, paymentMethod: "COD" })}
                                                    className="w-4 h-4 mt-1"
                                                />
                                                <div>
                                                    <span className="block font-semibold text-gray-900">Cash on delivery</span>
                                                    <span className="text-sm text-gray-600">Pay when you receive your order</span>
                                                </div>
                                            </label>
                                        )}
                                    </div>
                                )}
                            </div>

                            {error && (
                                <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
                            )}

                            <button
                                type="submit"
                                disabled={loading || noPaymentOptions}
                                className="w-full bg-black text-white py-4 rounded-xl text-sm font-semibold hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {loading
                                    ? "Processing..."
                                    : formData.paymentMethod === "RAZORPAY"
                                        ? `Pay ₹${total.toLocaleString("en-IN")}`
                                        : "Place order"}
                            </button>
                        </form>
                    </div>

                    {/* Order summary */}
                    <div className="lg:col-span-1 order-1 lg:order-2">
                        <div className="bg-gray-50 rounded-xl p-5 sm:p-8 lg:sticky lg:top-24">
                            <h2 className="text-lg font-bold text-gray-900 mb-5">Order summary</h2>
                            <div className="space-y-4 mb-6">
                                {items.map((item) => (
                                    <div key={item.id} className="flex gap-4">
                                        <div className="w-14 h-14 bg-white border border-gray-200 rounded-lg overflow-hidden flex items-center justify-center flex-shrink-0">
                                            {item.image?.startsWith("http") || item.image?.startsWith("/") ? (
                                                <img src={item.image} className="w-full h-full object-cover" alt={item.name} />
                                            ) : (
                                                <div className="text-2xl">{item.image}</div>
                                            )}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-gray-900 line-clamp-1">{item.name}</p>
                                            <p className="text-xs text-gray-600">Qty: {item.quantity}</p>
                                        </div>
                                        <p className="text-sm font-semibold text-gray-900">
                                            ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                                        </p>
                                    </div>
                                ))}
                            </div>
                            <div className="border-t border-gray-300 pt-4 flex justify-between text-lg font-bold text-gray-900">
                                <span>Total</span>
                                <span>₹{total.toLocaleString("en-IN")}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
