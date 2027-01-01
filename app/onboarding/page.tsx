"use client";

import { useState, useEffect } from "react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ArrowRight, ArrowLeft, Loader2, Building2, MapPin, Palette, LayoutGrid, Rocket } from "lucide-react";
import { themeHero } from "@/lib/storefront-media";

/** Suggest a theme from the store name, e.g. "Sweet Crumbs Bakery" -> bakery. */
function suggestTheme(name: string): string | null {
    const n = name.toLowerCase();
    if (/(bake|cake|brownie|cookie|dessert|pastry|patisserie|sweet|choco)/.test(n)) return "bakery";
    if (/(jewel|jewe?lry|jhumka|earring|necklace|gold|silver|kundan|ring|bangle|accessor)/.test(n)) return "jewellery";
    return null;
}

const steps = [
    { id: 1, name: "Store", icon: Building2 },
    { id: 2, name: "Region", icon: MapPin },
    { id: 3, name: "Look", icon: Palette },
    { id: 4, name: "Categories", icon: LayoutGrid },
    { id: 5, name: "Launch", icon: Rocket },
];

const themes = [
    { id: "bakery", name: "Bakery", description: "Warm boutique look for home bakers and cake shops.", colors: ["#2E1C14", "#B0603F"], industry: "Cakes & bakes", isPremium: false, photo: themeHero("bakery", 800) },
    { id: "jewellery", name: "Jewellery", description: "Editorial look for jewellery and accessories.", colors: ["#181614", "#A88453"], industry: "Jewellery", isPremium: false, photo: themeHero("jewellery", 800) },
    { id: "starter", name: "Starter", description: "Clean and simple. Works for any product.", colors: ["#111111", "#F5F5F5"], industry: "Any shop", isPremium: false },
    { id: "cake-scrollytelling", name: "Storyteller", description: "Scroll-driven showcase made for cake shops.", colors: ["#E11D48", "#1C1917"], industry: "Bakery", isPremium: false },
];

const countries = [
    { code: "IN", name: "India", currency: "INR", flag: "🇮🇳" },
    { code: "AE", name: "United Arab Emirates", currency: "AED", flag: "🇦🇪" },
    { code: "US", name: "United States", currency: "USD", flag: "🇺🇸" },
    { code: "GB", name: "United Kingdom", currency: "GBP", flag: "🇬🇧" },
    { code: "CA", name: "Canada", currency: "CAD", flag: "🇨🇦" },
    { code: "AU", name: "Australia", currency: "AUD", flag: "🇦🇺" },
];

export default function PremiumOnboarding() {
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [origin, setOrigin] = useState("");
    const [themeTouched, setThemeTouched] = useState(false);

    useEffect(() => {
        setOrigin(window.location.host);
    }, []);

    const [formData, setFormData] = useState({
        storeName: "",
        storeSlug: "",
        email: "",
        password: "",
        phone: "",
        businessType: "B2C",
        country: "IN",
        currency: "INR",
        language: "en",
        selectedTheme: "bakery",
        instagram: "",
        addSampleProducts: true,
        categories: [] as string[],
        newCategory: ""
    });

    const updateForm = (key: string, value: string | string[] | boolean) => {
        setFormData(prev => ({ ...prev, [key]: value }));
        if (key === 'storeName' && !formData.storeSlug) {
            setFormData(prev => ({
                ...prev,
                storeSlug: (value as string).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
            }));
        }
    };

    const handleNext = () => {
        if (currentStep === 1) {
            if (!formData.storeName || !formData.storeSlug || !formData.email || !formData.password) {
                setError("Store name, store link, email and password are required.");
                return;
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
                setError("Please enter a valid email address.");
                return;
            }
            if (formData.password.length < 8) {
                setError("Password must be at least 8 characters.");
                return;
            }
        }
        setError("");
        if (currentStep === 2 && !themeTouched) {
            const suggested = suggestTheme(formData.storeName);
            if (suggested) setFormData(prev => ({ ...prev, selectedTheme: suggested }));
        }
        setCurrentStep(prev => Math.min(prev + 1, steps.length));
    };

    const handleBack = () => setCurrentStep(prev => Math.max(prev - 1, 1));

    const handleSubmit = async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetch("/api/onboarding", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Failed to create your store");

            // Sign the new owner in so they land on their dashboard, not the login page.
            const login = await signIn("credentials", {
                email: formData.email.toLowerCase().trim(),
                password: formData.password,
                redirect: false,
            });
            window.location.href = login?.ok ? "/admin" : "/login?callbackUrl=/admin";
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to create tenant");
            setLoading(false);
        }
    };

    const addCategory = () => {
        if (formData.newCategory && !formData.categories.includes(formData.newCategory)) {
            setFormData(prev => ({
                ...prev,
                categories: [...prev.categories, prev.newCategory],
                newCategory: ""
            }));
        }
    };

    const removeCategory = (cat: string) => {
        setFormData(prev => ({
            ...prev,
            categories: prev.categories.filter(c => c !== cat)
        }));
    };

    const inputClasses = "w-full px-4 py-3.5 bg-white/[0.03] border border-white/[0.08] rounded-xl text-white font-medium placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/50 transition-all text-sm";
    const labelClasses = "block text-xs font-medium text-slate-400 mb-2";

    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return (
                    <div className="space-y-8 max-w-md mx-auto">
                        <div>
                            <h2 className="text-2xl font-bold text-white tracking-tight mb-2" style={{ fontFamily: "'Outfit', sans-serif" }}>Create your store</h2>
                            <p className="text-sm text-slate-500">Takes about a minute. You can change everything later.</p>
                        </div>
                        
                        <div className="space-y-5">
                            <div>
                                <label className={labelClasses}>Store Name</label>
                                <input type="text" value={formData.storeName} onChange={(e) => updateForm("storeName", e.target.value)} className={inputClasses} placeholder="Sweet Crumbs Bakery" />
                            </div>
                            
                            <div>
                                <label className={labelClasses}>Store URL</label>
                                <div className="flex bg-white/[0.03] border border-white/[0.08] rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:border-indigo-500/50 transition-all">
                                    <div className="px-4 py-3.5 bg-white/[0.03] text-slate-500 font-medium border-r border-white/[0.06] select-none text-sm">
                                        <span className="hidden sm:inline">{origin.replace(/^https?:\/\//, "")}</span>/store/
                                    </div>
                                    <input type="text" value={formData.storeSlug} onChange={(e) => updateForm("storeSlug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} className="flex-1 px-4 py-3.5 bg-transparent outline-none text-white font-medium placeholder-slate-600 text-sm" placeholder="acme" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className={labelClasses}>Email</label>
                                    <input type="email" value={formData.email} onChange={(e) => updateForm("email", e.target.value)} className={inputClasses} placeholder="you@example.com" />
                                </div>
                                <div>
                                    <label className={labelClasses}>Password</label>
                                    <input type="password" value={formData.password} onChange={(e) => updateForm("password", e.target.value)} className={inputClasses} placeholder="At least 8 characters" />
                                </div>
                            </div>
                            <div>
                                <label className={labelClasses}>WhatsApp number (for orders)</label>
                                <input type="tel" inputMode="tel" value={formData.phone} onChange={(e) => updateForm("phone", e.target.value)} className={inputClasses} placeholder="+91 98765 43210" />
                            </div>
                            
                            <div>
                                <label className={labelClasses}>Instagram handle (optional)</label>
                                <div className="flex bg-white/[0.03] border border-white/[0.08] rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-indigo-500/30 focus-within:border-indigo-500/50 transition-all">
                                    <div className="px-4 py-3.5 bg-white/[0.03] text-slate-500 font-medium border-r border-white/[0.06] select-none text-sm">@</div>
                                    <input type="text" value={formData.instagram} onChange={(e) => updateForm("instagram", e.target.value.replace(/^@/, "").replace(/\s/g, ""))} className="flex-1 px-4 py-3.5 bg-transparent outline-none text-white font-medium placeholder-slate-600 text-sm" placeholder="sweetcrumbs.bakes" />
                                </div>
                                <p className="text-xs text-slate-500 mt-2">Shown on your store so buyers can follow you. You can import your posts as products after signup.</p>
                            </div>
                        </div>
                    </div>
                );
            case 2:
                return (
                    <div className="space-y-8 max-w-md mx-auto">
                        <div>
                            <h2 className="text-2xl font-bold text-white tracking-tight mb-2" style={{ fontFamily: "'Outfit', sans-serif" }}>Where do you sell?</h2>
                            <p className="text-sm text-slate-500">We&apos;ll set your currency and time zone.</p>
                        </div>
                        
                        <div className="space-y-3">
                            {countries.map((c) => (
                                <button
                                    key={c.code}
                                    onClick={() => { updateForm("country", c.code); updateForm("currency", c.currency); }}
                                    className={`w-full p-4 border rounded-xl text-left transition-all duration-300 flex items-center justify-between group ${formData.country === c.code 
                                        ? "border-indigo-500/50 bg-indigo-500/10 shadow-[0_0_20px_rgba(99,102,241,0.1)]" 
                                        : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.12]"}`}
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="text-xl">{c.flag}</span>
                                        <span className={`font-medium text-sm ${formData.country === c.code ? 'text-white' : 'text-slate-300'}`}>{c.name}</span>
                                    </div>
                                    <span className={`font-mono text-xs font-medium px-2.5 py-1 rounded-lg transition-colors ${formData.country === c.code ? 'bg-indigo-500/20 text-indigo-300' : 'bg-white/[0.03] text-slate-500'}`}>{c.currency}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                );
            case 3:
                return (
                    <div className="space-y-8 max-w-2xl mx-auto">
                        <div className="text-center">
                            <h2 className="text-2xl font-bold text-white tracking-tight mb-2" style={{ fontFamily: "'Outfit', sans-serif" }}>What do you sell?</h2>
                            <p className="text-sm text-slate-500">Pick the look that fits your products. You can change it any time.</p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {themes.map((theme) => (
                                <div
                                    key={theme.id}
                                    onClick={() => { setThemeTouched(true); updateForm("selectedTheme", theme.id); }}
                                    className={`relative cursor-pointer rounded-2xl border transition-all duration-500 overflow-hidden group hover:-translate-y-1 ${
                                        formData.selectedTheme === theme.id 
                                            ? "border-indigo-500/50 shadow-[0_0_30px_rgba(99,102,241,0.12)]" 
                                            : "border-white/[0.06] hover:border-white/[0.12]"
                                    }`}
                                >
                                    {"photo" in theme && theme.photo && (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={theme.photo as string} alt="" className="absolute inset-0 w-full h-28 object-cover opacity-60 group-hover:opacity-75 transition-opacity" />
                                    )}
                                    <div className="h-28 p-5 flex items-start justify-between relative" style={{ background: "photo" in theme && theme.photo ? "linear-gradient(to top, rgba(6,6,10,0.85), rgba(6,6,10,0.15))" : `linear-gradient(135deg, ${theme.colors[0]}20, ${theme.colors[1]}20)` }}>
                                        <div>
                                            {theme.isPremium && (
                                                <span className="px-2.5 py-0.5 bg-gradient-to-r from-amber-400 to-yellow-500 text-slate-950 text-[10px] font-bold uppercase tracking-wider rounded-full mb-2 inline-block">Premium</span>
                                            )}
                                            <h3 className="text-base font-semibold text-white tracking-tight">{theme.name}</h3>
                                            <p className="text-[11px] font-medium text-indigo-400 mt-0.5 uppercase tracking-wide">{theme.industry}</p>
                                        </div>
                                        <div className="flex -space-x-1.5">
                                            {theme.colors.map(color => (
                                                <div key={color} className="w-7 h-7 rounded-full border-2 border-[#06060a] shadow-md" style={{ backgroundColor: color }} />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="px-5 py-4 border-t border-white/[0.04] bg-[#06060a]/80">
                                        <p className="text-xs text-slate-500 leading-relaxed">{theme.description}</p>
                                    </div>
                                    {formData.selectedTheme === theme.id && (
                                        <div className="absolute top-4 right-4 w-7 h-7 bg-indigo-500 text-white rounded-full flex items-center justify-center shadow-lg shadow-indigo-500/30">
                                            <Check className="w-3.5 h-3.5" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                        {(formData.selectedTheme === "bakery" || formData.selectedTheme === "jewellery") && (
                            <label className="flex items-start gap-3 p-4 border border-white/[0.06] rounded-xl bg-white/[0.02] cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={formData.addSampleProducts}
                                    onChange={(e) => updateForm("addSampleProducts", e.target.checked)}
                                    className="mt-0.5 w-4 h-4 accent-indigo-500"
                                />
                                <span className="text-sm text-slate-300">
                                    Add 4 sample products so my store doesn&apos;t look empty
                                    <span className="block text-xs text-slate-500 mt-1">You can edit or delete them any time.</span>
                                </span>
                            </label>
                        )}
                    </div>
                );
            case 4:
                return (
                    <div className="space-y-8 max-w-md mx-auto">
                        <div>
                            <h2 className="text-2xl font-bold text-white tracking-tight mb-2" style={{ fontFamily: "'Outfit', sans-serif" }}>Your categories</h2>
                            <p className="text-sm text-slate-500">Optional. They become the round highlights at the top of your store.</p>
                        </div>
                        
                        <div className="space-y-4">
                            <div className="flex gap-3">
                                <input
                                    type="text"
                                    value={formData.newCategory}
                                    onChange={(e) => updateForm("newCategory", e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && addCategory()}
                                    className={inputClasses}
                                    placeholder="e.g. Cakes, Cookies, Earrings..."
                                />
                                <button
                                    onClick={addCategory}
                                    className="px-5 py-3.5 bg-gradient-to-r from-indigo-500 to-violet-500 text-white font-semibold rounded-xl hover:from-indigo-400 hover:to-violet-400 transition-all duration-300 shadow-lg shadow-indigo-500/15 active:scale-95 text-sm whitespace-nowrap"
                                >
                                    Add
                                </button>
                            </div>
                            
                            <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                                {formData.categories.length === 0 ? (
                                    <div className="text-center py-12 bg-white/[0.02] border border-dashed border-white/[0.06] rounded-xl">
                                        <p className="text-slate-600 text-sm">No categories yet. Add some above.</p>
                                    </div>
                                ) : (
                                    <AnimatePresence>
                                        {formData.categories.map((cat) => (
                                            <motion.div
                                                key={cat}
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className="flex items-center justify-between p-3.5 bg-white/[0.02] border border-white/[0.06] rounded-xl"
                                            >
                                                <span className="font-medium text-slate-200 text-sm">{cat}</span>
                                                <button onClick={() => removeCategory(cat)} className="text-slate-600 hover:text-rose-400 transition-colors font-medium px-2 text-xs">
                                                    ✕
                                                </button>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                )}
                            </div>
                        </div>
                    </div>
                );
            case 5:
                return (
                    <div className="space-y-8 text-center max-w-md mx-auto">
                        <div className="relative w-20 h-20 mx-auto">
                            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-2xl blur-xl opacity-40" />
                            <div className="relative w-20 h-20 bg-gradient-to-br from-indigo-500 to-violet-500 rounded-2xl flex items-center justify-center text-white shadow-xl">
                                <Rocket className="w-10 h-10" />
                            </div>
                        </div>
                        
                        <div>
                            <h2 className="text-2xl font-bold text-white tracking-tight mb-2" style={{ fontFamily: "'Outfit', sans-serif" }}>Ready to launch</h2>
                            <p className="text-sm text-slate-500">
                                Your workspace <span className="font-semibold text-white">{formData.storeName}</span> is ready to deploy.
                            </p>
                        </div>
                        
                        <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 text-left space-y-4">
                            {[
                                { label: "Store link", value: `${origin}/store/${formData.storeSlug}`, highlight: true },
                                { label: "Region", value: `${formData.country} (${formData.currency})` },
                                { label: "Admin", value: formData.email },
                                { label: "Theme", value: themes.find(t => t.id === formData.selectedTheme)?.name || "", highlight: true },
                            ].map((item, idx) => (
                                <div key={idx} className={`flex justify-between items-center ${idx < 3 ? 'pb-4 border-b border-white/[0.04]' : ''}`}>
                                    <span className="text-slate-500 font-medium text-sm">{item.label}</span>
                                    <span className={`font-medium text-sm ${item.highlight ? 'text-indigo-400' : 'text-slate-200'}`}>{item.value}</span>
                                </div>
                            ))}
                        </div>

                        {error && (
                            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-sm font-medium">
                                {error}
                            </div>
                        )}
                    </div>
                );
        }
    };

    return (
        <div className="min-h-screen bg-[#06060a] text-slate-100 flex" style={{ fontFamily: "'Inter', sans-serif" }}>
            
            {/* ─── Left Visual Panel ─── */}
            <div className="hidden lg:flex flex-col w-[45%] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/8 via-transparent to-violet-600/8" />
                <div className="absolute top-[-15%] left-[-15%] w-[60%] h-[50%] rounded-full bg-indigo-600/10 blur-[160px] pointer-events-none" />
                <div className="absolute bottom-[-15%] right-[-15%] w-[50%] h-[50%] rounded-full bg-violet-600/8 blur-[140px] pointer-events-none" />
                
                <div className="relative z-10 p-12 flex flex-col h-full">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25">
                            <span className="text-xl text-white font-black" style={{ fontFamily: "'Outfit', sans-serif" }}>S</span>
                        </div>
                        <span className="text-2xl font-bold tracking-tight text-white" style={{ fontFamily: "'Outfit', sans-serif" }}>
                            Store<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Fleet</span>
                        </span>
                    </Link>

                    {/* Visual */}
                    <div className="flex-1 flex items-center justify-center">
                        <div className="relative w-full max-w-md">
                            <div className="absolute -inset-6 bg-gradient-to-r from-indigo-500/10 via-violet-500/10 to-pink-500/10 rounded-3xl blur-3xl" />
                            <div className="relative rounded-2xl overflow-hidden border border-white/[0.06]">
                                <Image
                                    src="/images/onboarding-illustration.png"
                                    alt="Launch your store"
                                    width={600}
                                    height={450}
                                    className="w-full h-auto"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Bottom text */}
                    <div>
                        <h3 className="text-xl font-bold text-white mb-2" style={{ fontFamily: "'Outfit', sans-serif" }}>
                            Launch in 5 minutes
                        </h3>
                        <p className="text-sm text-slate-500 max-w-sm">
                            Set up your multi-tenant store, pick a theme, and deploy — all without writing a single line of code.
                        </p>
                    </div>
                </div>
            </div>

            {/* ─── Right Form Panel ─── */}
            <div className="flex-1 flex flex-col min-h-screen relative">
                <div className="absolute inset-0 bg-[#08080e] lg:bg-transparent" />
                <div className="absolute inset-y-0 left-0 w-px bg-white/[0.04] hidden lg:block" />

                {/* Mobile Header */}
                <header className="lg:hidden h-16 flex items-center justify-between px-6 border-b border-white/[0.04] relative z-10">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 via-violet-500 to-pink-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                            <span className="text-white font-bold text-xs" style={{ fontFamily: "'Outfit', sans-serif" }}>S</span>
                        </div>
                        <span className="font-bold text-white" style={{ fontFamily: "'Outfit', sans-serif" }}>
                            Store<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-violet-400">Fleet</span>
                        </span>
                    </Link>
                    <Link href="/" className="text-xs text-slate-500 hover:text-white font-medium transition-colors">
                        Cancel
                    </Link>
                </header>

                {/* Step Indicators */}
                <div className="px-6 lg:px-12 pt-8 lg:pt-12 relative z-10">
                    <div className="max-w-2xl mx-auto">
                        <div className="flex items-center gap-2">
                            {steps.map((step, idx) => {
                                const isActive = step.id === currentStep;
                                const isPast = step.id < currentStep;
                                return (
                                    <div key={step.id} className="flex items-center gap-2 flex-1">
                                        <div className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${
                                            isPast ? "bg-indigo-500" : isActive ? "bg-indigo-500/50" : "bg-white/[0.06]"
                                        }`} />
                                        {idx === steps.length - 1 && null}
                                    </div>
                                );
                            })}
                        </div>
                        <div className="flex items-center justify-between mt-3">
                            <span className="text-xs text-slate-500 font-medium">Step {currentStep} of {steps.length}</span>
                            <span className="text-xs text-indigo-400 font-medium">{steps[currentStep - 1].name}</span>
                        </div>
                    </div>
                </div>

                {/* Form Content */}
                <div className="flex-1 flex flex-col justify-center px-6 lg:px-12 py-8 relative z-10">
                    <div className="max-w-2xl mx-auto w-full">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={currentStep}
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                transition={{ duration: 0.25 }}
                            >
                                {renderStep()}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>

                {/* Error Toast */}
                {error && currentStep !== 5 && (
                    <div className="px-6 lg:px-12 pb-2 relative z-10">
                        <div className="max-w-2xl mx-auto">
                            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3 rounded-xl text-sm font-medium text-center">
                                {error}
                            </div>
                        </div>
                    </div>
                )}

                {/* Navigation Footer */}
                <div className="px-6 lg:px-12 py-6 border-t border-white/[0.04] relative z-10">
                    <div className="max-w-2xl mx-auto flex items-center justify-between">
                        {currentStep > 1 ? (
                            <button
                                onClick={handleBack}
                                disabled={loading}
                                className="flex items-center gap-2 px-4 py-2.5 text-slate-500 hover:text-white font-medium transition-colors disabled:opacity-50 text-sm rounded-lg hover:bg-white/[0.03]"
                            >
                                <ArrowLeft className="w-4 h-4" /> Back
                            </button>
                        ) : <div />}

                        {currentStep < steps.length ? (
                            <button
                                onClick={handleNext}
                                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl font-semibold hover:from-indigo-400 hover:to-violet-400 transition-all shadow-lg shadow-indigo-500/15 active:scale-95 text-sm"
                            >
                                Continue <ArrowRight className="w-4 h-4" />
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-indigo-500 to-violet-500 text-white rounded-xl font-semibold hover:from-indigo-400 hover:to-violet-400 transition-all shadow-xl shadow-indigo-500/20 active:scale-95 disabled:opacity-50 text-sm"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        Creating your store...
                                    </>
                                ) : (
                                    <>
                                        Create my store <Rocket className="w-4 h-4" />
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}