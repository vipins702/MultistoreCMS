"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const steps = [
    { id: 1, name: "Business Info", icon: "🏢" },
    { id: 2, name: "Location", icon: "📍" },
    { id: 3, name: "Theme", icon: "🎨" },
    { id: 4, name: "Categories", icon: "📂" },
    { id: 5, name: "Launch", icon: "🚀" },
];

const themes = [
    { id: "grocery-fresh", name: "Grocery Fresh", colors: ["#61B482", "#4CAF50"], industry: "Food & Grocery", icon: "🛒" },
    { id: "fashion-boutique", name: "Fashion Boutique", colors: ["#E91E63", "#9C27B0"], industry: "Fashion", icon: "👗" },
    { id: "beauty-wellness", name: "Beauty & Wellness", colors: ["#FF6B9D", "#C44569"], industry: "Beauty", icon: "💄" },
    { id: "equinox-healthcare", name: "Equinox Healthcare", colors: ["#0066B3", "#00A6A6"], industry: "Healthcare", icon: "🏥" },
    { id: "cake-scrollytelling", name: "Premium Cake", colors: ["#D32F2F", "#4E342E"], industry: "F&B / Stories", icon: "🎂" },
    { id: "minimal-clean", name: "Minimal Clean", colors: ["#607D8B", "#9E9E9E"], industry: "General", icon: "✨" },
];

const countries = [
    { code: "US", name: "United States", currency: "USD", flag: "🇺🇸", timezone: "America/New_York" },
    { code: "GB", name: "United Kingdom", currency: "GBP", flag: "🇬🇧", timezone: "Europe/London" },
    { code: "IN", name: "India", currency: "INR", flag: "🇮🇳", timezone: "Asia/Kolkata" },
    { code: "CA", name: "Canada", currency: "CAD", flag: "🇨🇦", timezone: "America/Toronto" },
    { code: "AU", name: "Australia", currency: "AUD", flag: "🇦🇺", timezone: "Australia/Sydney" },
    { code: "AE", name: "United Arab Emirates", currency: "AED", flag: "🇦🇪", timezone: "Asia/Dubai" },
];

const languages = [
    { code: "en", name: "English", flag: "🇬🇧" },
    { code: "es", name: "Spanish", flag: "🇪🇸" },
    { code: "fr", name: "French", flag: "🇫🇷" },
    { code: "de", name: "German", flag: "🇩🇪" },
    { code: "hi", name: "Hindi", flag: "🇮🇳" },
    { code: "ar", name: "Arabic", flag: "🇸🇦" },
];

export default function OnboardingPage() {
    const [currentStep, setCurrentStep] = useState(1);
    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [emailVerified, setEmailVerified] = useState(false);
    const [verificationCode, setVerificationCode] = useState("");
    const [sentCode, setSentCode] = useState("");
    const [formData, setFormData] = useState({
        // Business Info
        storeName: "",
        storeSlug: "",
        businessType: "",
        taxId: "",
        industry: "",
        logo: "",
        password: "",

        // Location & Regional
        country: "United States",
        currency: "USD",
        language: "en",
        timezone: "America/New_York",

        // Address
        addressLine1: "",
        addressLine2: "",
        city: "",
        state: "",
        zipCode: "",

        // Contact
        email: "",
        phone: "",
        website: "",

        // Business Hours
        businessHours: {
            monday: { open: "09:00", close: "18:00", closed: false },
            tuesday: { open: "09:00", close: "18:00", closed: false },
            wednesday: { open: "09:00", close: "18:00", closed: false },
            thursday: { open: "09:00", close: "18:00", closed: false },
            friday: { open: "09:00", close: "18:00", closed: false },
            saturday: { open: "10:00", close: "16:00", closed: false },
            sunday: { open: "10:00", close: "16:00", closed: true },
        },

        // Custom Domain
        customDomain: "",
        useCustomDomain: false,

        // Theme & Categories
        selectedTheme: "",
        categories: [] as string[],
    });

    const handleNext = () => {
        if (currentStep < steps.length) {
            setCurrentStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            setCurrentStep(currentStep - 1);
        }
    };

    const handleSubmit = async () => {
        // Email verification is optional for now (can be enabled in production)
        // if (!emailVerified) {
        //     alert("Please verify your email before launching your store.");
        //     return;
        // }

        // Validate required fields
        if (!formData.storeName || !formData.storeSlug || !formData.email || !formData.password) {
            alert("Please fill in all mandatory fields (Name, Slug, Email, Password)");
            return;
        }

        try {
            const payload = {
                ...formData,
                businessHours: JSON.stringify(formData.businessHours),
            };

            console.log("Submitting onboarding data:", payload);

            const response = await fetch("/api/onboarding", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            const data = await response.json();
            console.log("API response:", data);

            if (response.ok) {
                alert("🎉 Store created successfully! Redirecting to dashboard...");
                // Redirect to the new tenant's admin dashboard
                window.location.href = `/admin`;
            } else {
                console.error("Error creating store:", data);
                alert(`❌ Error: ${data.error || "Failed to create store"}\n\nPlease check the console for more details.`);
            }
        } catch (error) {
            console.error("Error creating store:", error);
            alert(`❌ Failed to create store. Error: ${error}\n\nPlease check the console for more details.`);
        }
    };

    const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            // Validate file size (max 2MB)
            if (file.size > 2 * 1024 * 1024) {
                alert("Logo file size should be less than 2MB");
                return;
            }

            // Validate file type
            if (!file.type.startsWith("image/")) {
                alert("Please upload an image file");
                return;
            }

            const reader = new FileReader();
            reader.onloadend = () => {
                const base64 = reader.result as string;
                setLogoPreview(base64);
                setFormData({ ...formData, logo: base64 });
            };
            reader.readAsDataURL(file);
        }
    };

    const sendVerificationEmail = async () => {
        if (!formData.email) {
            alert("Please enter your email address");
            return;
        }

        // Generate a random 6-digit code
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        setSentCode(code);

        // In production, send this via email API
        console.log("Verification code:", code);
        alert(`Verification code sent to ${formData.email}!\n\nFor demo purposes, your code is: ${code}`);
    };

    const verifyEmail = () => {
        if (verificationCode === sentCode) {
            setEmailVerified(true);
            alert("Email verified successfully! ✅");
        } else {
            alert("Invalid verification code. Please try again.");
        }
    };

    // Google Maps integration
    useEffect(() => {
        if (formData.city && formData.state && formData.country) {
            // Check if Google Maps script is already loaded
            const existingScript = document.querySelector('script[src*="maps.googleapis.com"]');

            if (!existingScript) {
                // Load Google Maps script only if not already loaded
                const script = document.createElement("script");
                script.src = `https://maps.googleapis.com/maps/api/js?key=YOUR_GOOGLE_MAPS_API_KEY&libraries=places`;
                script.async = true;
                script.id = "google-maps-script";
                document.head.appendChild(script);
            }
        }
    }, [formData.city, formData.state, formData.country]);

    const selectedCountry = countries.find(c => c.name === formData.country);

    return (
        <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-2">
                            <div className="text-3xl">🚀</div>
                            <span className="text-2xl font-bold text-gray-900">
                                Meta<span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">Store</span>
                            </span>
                        </div>
                        <Link href="/" className="text-sm text-gray-600 hover:text-purple-600">
                            ← Back to Home
                        </Link>
                    </div>
                </div>
            </header>

            <div className="max-w-5xl mx-auto px-4 py-12">
                {/* Progress Steps */}
                <div className="mb-12">
                    <div className="flex items-center justify-between">
                        {steps.map((step, index) => (
                            <div key={step.id} className="flex-1 flex items-center">
                                <div className="flex flex-col items-center flex-1">
                                    <div
                                        className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl transition-all ${currentStep >= step.id
                                            ? "bg-gradient-to-r from-purple-600 to-pink-600 text-white scale-110 shadow-lg"
                                            : "bg-gray-200 text-gray-500"
                                            }`}
                                    >
                                        {step.icon}
                                    </div>
                                    <div className={`mt-2 text-sm font-medium ${currentStep >= step.id ? "text-purple-600" : "text-gray-500"
                                        }`}>
                                        {step.name}
                                    </div>
                                </div>
                                {index < steps.length - 1 && (
                                    <div className={`h-1 flex-1 mx-2 rounded-full transition-all ${currentStep > step.id
                                        ? "bg-gradient-to-r from-purple-600 to-pink-600"
                                        : "bg-gray-200"
                                        }`} />
                                )}
                            </div>
                        ))}
                    </div>
                </div>

                {/* Form Card */}
                <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 p-8">
                    {/* Step 1: Business Info */}
                    {currentStep === 1 && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 mb-2">Tell us about your business</h2>
                                <p className="text-gray-600">Let's start with the basics</p>
                            </div>

                            <div className="grid md:grid-cols-2 gap-6">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Store Name *
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.storeName}
                                        onChange={(e) => {
                                            const name = e.target.value;
                                            const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                                            setFormData({ ...formData, storeName: name, storeSlug: slug });
                                        }}
                                        placeholder="Fresh Mart"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Store URL *
                                    </label>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            value={formData.storeSlug}
                                            onChange={(e) =>
                                                setFormData({ ...formData, storeSlug: e.target.value })
                                            }
                                            placeholder="fresh-mart"
                                            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                        />
                                        <span className="text-gray-500 font-medium">.metastore.com</span>
                                    </div>
                                </div>
                                <div className="md:col-span-1">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Admin Email *
                                    </label>
                                    <input
                                        type="email"
                                        required
                                        value={formData.email}
                                        onChange={(e) =>
                                            setFormData({ ...formData, email: e.target.value })
                                        }
                                        placeholder="admin@example.com"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">This will be your login identifier</p>
                                </div>

                                <div className="md:col-span-1">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Admin Password *
                                    </label>
                                    <input
                                        type="password"
                                        required
                                        value={formData.password}
                                        onChange={(e) =>
                                            setFormData({ ...formData, password: e.target.value })
                                        }
                                        placeholder="••••••••"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">Used for accessing the CMS</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Business Type *
                                    </label>
                                    <select
                                        value={formData.businessType}
                                        onChange={(e) =>
                                            setFormData({ ...formData, businessType: e.target.value })
                                        }
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                    >
                                        <option value="">Select type</option>
                                        <option value="retail">🏪 Retail Store</option>
                                        <option value="wholesale">📦 Wholesale</option>
                                        <option value="services">🛠️ Services</option>
                                        <option value="marketplace">🌐 Marketplace</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Industry *
                                    </label>
                                    <select
                                        value={formData.industry}
                                        onChange={(e) =>
                                            setFormData({ ...formData, industry: e.target.value })
                                        }
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                    >
                                        <option value="">Select industry</option>
                                        <option value="food">🍔 Food & Grocery</option>
                                        <option value="fashion">👗 Fashion & Apparel</option>
                                        <option value="electronics">💻 Electronics & Gadgets</option>
                                        <option value="furniture">🛋️ Furniture & Home Decor</option>
                                        <option value="healthcare">💊 Healthcare & Wellness</option>
                                        <option value="services">🛠️ Professional Services</option>
                                        <option value="other">📦 Other</option>
                                    </select>
                                </div>

                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Tax ID / VAT / GST Number (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={formData.taxId}
                                        onChange={(e) =>
                                            setFormData({ ...formData, taxId: e.target.value })
                                        }
                                        placeholder="e.g., 12-3456789 or GST123456789"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                    />
                                    <p className="text-xs text-gray-500 mt-1">
                                        Required for invoicing and tax compliance
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 2: Location & Regional Settings */}
                    {currentStep === 2 && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 mb-2">Location & Regional Settings</h2>
                                <p className="text-gray-600">Where is your business located?</p>
                            </div>

                            {/* Country Selection with Flags */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-3">
                                    Country *
                                </label>
                                <div className="grid md:grid-cols-3 gap-3">
                                    {countries.map((country) => (
                                        <button
                                            key={country.code}
                                            onClick={() =>
                                                setFormData({
                                                    ...formData,
                                                    country: country.name,
                                                    currency: country.currency,
                                                    timezone: country.timezone,
                                                })
                                            }
                                            className={`p-4 rounded-xl border-2 transition-all ${formData.country === country.name
                                                ? "border-purple-600 bg-purple-50"
                                                : "border-gray-200 hover:border-purple-300"
                                                }`}
                                        >
                                            <div className="text-4xl mb-2">{country.flag}</div>
                                            <div className="font-semibold text-gray-900">{country.name}</div>
                                            <div className="text-sm text-gray-600">{country.currency}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Currency & Language */}
                            <div className="grid md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Currency *
                                    </label>
                                    <div className="px-4 py-3 bg-gray-50 border border-gray-300 rounded-lg">
                                        <div className="flex items-center gap-2">
                                            <span className="text-2xl">{selectedCountry?.flag}</span>
                                            <span className="font-semibold">{formData.currency}</span>
                                            <span className="text-gray-500 text-sm">({selectedCountry?.name})</span>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Language *
                                    </label>
                                    <select
                                        value={formData.language}
                                        onChange={(e) =>
                                            setFormData({ ...formData, language: e.target.value })
                                        }
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                    >
                                        {languages.map((lang) => (
                                            <option key={lang.code} value={lang.code}>
                                                {lang.flag} {lang.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* Business Address */}
                            <div className="border-t pt-6">
                                <h3 className="text-xl font-bold text-gray-900 mb-4">Business Address</h3>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Address Line 1 *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.addressLine1}
                                            onChange={(e) =>
                                                setFormData({ ...formData, addressLine1: e.target.value })
                                            }
                                            placeholder="123 Main Street"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Address Line 2 (Optional)
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.addressLine2}
                                            onChange={(e) =>
                                                setFormData({ ...formData, addressLine2: e.target.value })
                                            }
                                            placeholder="Suite, Floor, Building"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            City *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.city}
                                            onChange={(e) =>
                                                setFormData({ ...formData, city: e.target.value })
                                            }
                                            placeholder="New York"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            State / Province *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.state}
                                            onChange={(e) =>
                                                setFormData({ ...formData, state: e.target.value })
                                            }
                                            placeholder="NY"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            {formData.country === "India" ? "PIN Code" : "ZIP / Postal Code"} *
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.zipCode}
                                            onChange={(e) =>
                                                setFormData({ ...formData, zipCode: e.target.value })
                                            }
                                            placeholder={formData.country === "India" ? "400001" : "10001"}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                        />
                                    </div>
                                </div>

                                {/* Map Preview Placeholder */}
                                <div className="mt-6 p-8 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border-2 border-dashed border-purple-300">
                                    <div className="text-center">
                                        <div className="text-6xl mb-4">🗺️</div>
                                        <div className="text-lg font-semibold text-gray-900">Location Map Preview</div>
                                        <div className="text-sm text-gray-600 mt-2">
                                            {formData.city && formData.state
                                                ? `${formData.city}, ${formData.state}, ${formData.country}`
                                                : "Enter your address to see location preview"}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Contact Information */}
                            <div className="border-t pt-6">
                                <h3 className="text-xl font-bold text-gray-900 mb-4">Contact Information</h3>
                                <div className="grid md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Email *
                                        </label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            readOnly
                                            className="w-full px-4 py-3 border border-gray-200 bg-gray-50 rounded-lg text-gray-500"
                                        />
                                        <p className="text-[10px] text-gray-400 mt-1">Email is set in Business Info (Step 1)</p>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Phone *
                                        </label>
                                        <input
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) =>
                                                setFormData({ ...formData, phone: e.target.value })
                                            }
                                            placeholder={formData.country === "India" ? "+91 98765 43210" : "+1 (555) 000-0000"}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                            Website (Optional)
                                        </label>
                                        <input
                                            type="url"
                                            value={formData.website}
                                            onChange={(e) =>
                                                setFormData({ ...formData, website: e.target.value })
                                            }
                                            placeholder="https://www.yourstore.com"
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Step 3: Choose Theme (existing) */}
                    {currentStep === 3 && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 mb-2">Choose Your Theme</h2>
                                <p className="text-gray-600">Select a design that matches your industry</p>
                            </div>

                            <div className="grid md:grid-cols-3 gap-6">
                                {themes.map((theme) => (
                                    <button
                                        key={theme.id}
                                        onClick={() => setFormData({ ...formData, selectedTheme: theme.id })}
                                        className={`p-6 rounded-xl border-2 transition-all text-left ${formData.selectedTheme === theme.id
                                            ? "border-purple-600 bg-purple-50 scale-105 shadow-xl"
                                            : "border-gray-200 hover:border-purple-300 hover:shadow-lg"
                                            }`}
                                    >
                                        <div className="text-5xl mb-4">{theme.icon}</div>
                                        <div className="font-bold text-lg text-gray-900 mb-2">{theme.name}</div>
                                        <div className="text-sm text-gray-600 mb-4">{theme.industry}</div>
                                        <div className="flex gap-2">
                                            {theme.colors.map((color, idx) => (
                                                <div
                                                    key={idx}
                                                    className="w-8 h-8 rounded-full border-2 border-white shadow-md"
                                                    style={{ backgroundColor: color }}
                                                />
                                            ))}
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Step 4: Categories (existing) */}
                    {currentStep === 4 && (
                        <div className="space-y-6">
                            <div>
                                <h2 className="text-3xl font-bold text-gray-900 mb-2">Select Categories</h2>
                                <p className="text-gray-600">What will you be selling?</p>
                            </div>

                            <div className="grid md:grid-cols-3 gap-4">
                                {["Electronics", "Fashion", "Food", "Furniture", "Health", "Books", "Toys", "Sports", "Beauty"].map((category) => (
                                    <button
                                        key={category}
                                        onClick={() => {
                                            const cats = formData.categories.includes(category)
                                                ? formData.categories.filter(c => c !== category)
                                                : [...formData.categories, category];
                                            setFormData({ ...formData, categories: cats });
                                        }}
                                        className={`p-4 rounded-lg border-2 transition-all ${formData.categories.includes(category)
                                            ? "border-purple-600 bg-purple-50"
                                            : "border-gray-200 hover:border-purple-300"
                                            }`}
                                    >
                                        <div className="font-semibold">{category}</div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Step 5: Launch (existing) */}
                    {currentStep === 5 && (
                        <div className="space-y-6 text-center">
                            <div className="text-8xl mb-6 animate-bounce">🎉</div>
                            <h2 className="text-4xl font-bold text-gray-900 mb-2">Ready to Launch!</h2>
                            <p className="text-xl text-gray-600 mb-8">
                                Your store is configured and ready to go live
                            </p>

                            <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-8 text-left">
                                <h3 className="text-xl font-bold text-gray-900 mb-4">Summary</h3>
                                <div className="grid md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-600">Store Name:</span>
                                        <div className="font-semibold">{formData.storeName || "Not set"}</div>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">URL:</span>
                                        <div className="font-semibold">{formData.storeSlug}.metastore.com</div>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Admin Email:</span>
                                        <div className="font-semibold text-purple-600">{formData.email}</div>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Country:</span>
                                        <div className="font-semibold">{formData.country}</div>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Currency:</span>
                                        <div className="font-semibold">{formData.currency}</div>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Theme:</span>
                                        <div className="font-semibold">{themes.find(t => t.id === formData.selectedTheme)?.name || "Not selected"}</div>
                                    </div>
                                    <div>
                                        <span className="text-gray-600">Categories:</span>
                                        <div className="font-semibold">{formData.categories.length} selected</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="flex justify-between mt-8 pt-6 border-t">
                        <button
                            onClick={handleBack}
                            disabled={currentStep === 1}
                            className="px-8 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                        >
                            ← Back
                        </button>
                        {currentStep < steps.length ? (
                            <button
                                onClick={handleNext}
                                className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold rounded-xl hover:shadow-lg hover:scale-105 transition-all"
                            >
                                Continue →
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                className="px-12 py-4 bg-gradient-to-r from-green-600 to-blue-600 text-white font-bold text-lg rounded-xl hover:shadow-2xl hover:scale-105 transition-all"
                            >
                                🚀 Launch My Store
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
