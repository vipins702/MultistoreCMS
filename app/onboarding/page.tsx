"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Check, ArrowRight, ArrowLeft, Loader2, Building2, MapPin, Palette, LayoutGrid, Rocket } from "lucide-react";

const steps = [
    { id: 1, name: "Business", icon: Building2 },
    { id: 2, name: "Localization", icon: MapPin },
    { id: 3, name: "Aesthetic", icon: Palette },
    { id: 4, name: "Structure", icon: LayoutGrid },
    { id: 5, name: "Deploy", icon: Rocket },
];

const themes = [
    { id: "luxe-beauty", name: "Luxe Beauty", description: "Premium cosmetics and high-end fashion.", colors: ["#000000", "#D4AF37"], industry: "Beauty", isPremium: true },
    { id: "healthcare", name: "MedEquip Pro", description: "Clean, trustworthy medical aesthetics.", colors: ["#0066B3", "#00A6A6"], industry: "Healthcare", isPremium: false },
    { id: "cake-scrollytelling", name: "Storyteller", description: "Immersive scroll-driven experience.", colors: ["#1C1917", "#E11D48"], industry: "Creative", isPremium: true },
    { id: "minimal-clean", name: "Minimal Core", description: "Stripped back, focus on the product.", colors: ["#FAFAFA", "#171717"], industry: "General", isPremium: false },
];

const countries = [
    { code: "US", name: "United States", currency: "USD", symbol: "$" },
    { code: "GB", name: "United Kingdom", currency: "GBP", symbol: "£" },
    { code: "IN", name: "India", currency: "INR", symbol: "₹" },
    { code: "CA", name: "Canada", currency: "CAD", symbol: "C$" },
    { code: "AU", name: "Australia", currency: "AUD", symbol: "A$" },
];

export default function PremiumOnboarding() {
    const router = useRouter();
    const [currentStep, setCurrentStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Form State
    const [formData, setFormData] = useState({
        storeName: "",
        storeSlug: "",
        email: "",
        password: "",
        businessType: "B2C",
        country: "US",
        currency: "USD",
        timezone: "UTC",
        language: "en",
        selectedTheme: "minimal-clean",
        categories: [] as string[],
        newCategory: ""
    });

    const updateForm = (key: string, value: any) => {
        setFormData(prev => ({ ...prev, [key]: value }));
        
        // Auto-generate slug from name if editing name
        if (key === 'storeName' && !formData.storeSlug) {
            setFormData(prev => ({
                ...prev,
                storeSlug: value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '')
            }));
        }
    };

    const handleNext = () => {
        if (currentStep === 1 && (!formData.storeName || !formData.storeSlug || !formData.email || !formData.password)) {
            setError("Business name, slug, email, and password are required.");
            return;
        }
        setError("");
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

            if (!res.ok) {
                throw new Error(data.error || "Failed to create tenant");
            }

            // Success - Route to admin
            setTimeout(() => {
                window.location.href = `/admin?tenantId=${data.tenant.id}`;
            }, 1500);

        } catch (err: any) {
            setError(err.message);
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

    // Render Steps
    const renderStep = () => {
        switch (currentStep) {
            case 1:
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                        <div className="text-center">
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-3">Initialize Workspace</h2>
                            <p className="text-slate-500 font-medium">What should we call your new empire?</p>
                        </div>
                        
                        <div className="space-y-6 max-w-md mx-auto">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Workspace Name</label>
                                <input
                                    type="text"
                                    value={formData.storeName}
                                    onChange={(e) => updateForm("storeName", e.target.value)}
                                    className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 focus:bg-white transition-all text-slate-900 font-semibold"
                                    placeholder="Acme Corp"
                                />
                            </div>
                            
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Workspace URL</label>
                                <div className="flex bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden focus-within:ring-4 focus-within:ring-violet-500/10 focus-within:border-violet-500 focus-within:bg-white transition-all">
                                    <div className="px-5 py-4 bg-slate-100 text-slate-400 font-medium border-r border-slate-200">
                                        store.com/
                                    </div>
                                    <input
                                        type="text"
                                        value={formData.storeSlug}
                                        onChange={(e) => updateForm("storeSlug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                                        className="flex-1 px-5 py-4 bg-transparent outline-none text-slate-900 font-semibold"
                                        placeholder="acme"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Admin Email</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => updateForm("email", e.target.value)}
                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 focus:bg-white transition-all text-slate-900 font-semibold"
                                        placeholder="founder@acme.com"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Admin Password</label>
                                    <input
                                        type="password"
                                        value={formData.password}
                                        onChange={(e) => updateForm("password", e.target.value)}
                                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-violet-500/10 focus:border-violet-500 focus:bg-white transition-all text-slate-900 font-semibold"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <button
                                    onClick={() => updateForm("businessType", "B2C")}
                                    className={`p-4 border-2 rounded-2xl text-center transition-all ${formData.businessType === "B2C" ? "border-violet-500 bg-violet-50 text-violet-700 font-bold" : "border-slate-100 bg-white text-slate-500 font-medium hover:border-slate-200"}`}
                                >
                                    B2C Retail
                                </button>
                                <button
                                    onClick={() => updateForm("businessType", "B2B")}
                                    className={`p-4 border-2 rounded-2xl text-center transition-all ${formData.businessType === "B2B" ? "border-violet-500 bg-violet-50 text-violet-700 font-bold" : "border-slate-100 bg-white text-slate-500 font-medium hover:border-slate-200"}`}
                                >
                                    B2B Wholesale
                                </button>
                            </div>
                        </div>
                    </motion.div>
                );
            case 2:
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                        <div className="text-center">
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-3">Regional Settings</h2>
                            <p className="text-slate-500 font-medium">Configure currency and localization.</p>
                        </div>
                        
                        <div className="space-y-6 max-w-md mx-auto">
                            <div>
                                <label className="block text-xs font-bold uppercase tracking-widest text-slate-500 mb-2">Operating Region</label>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {countries.map((c) => (
                                        <button
                                            key={c.code}
                                            onClick={() => {
                                                updateForm("country", c.code);
                                                updateForm("currency", c.currency);
                                            }}
                                            className={`p-4 border-2 rounded-2xl text-left transition-all flex items-center justify-between ${formData.country === c.code ? "border-violet-500 bg-violet-50 shadow-sm" : "border-slate-100 bg-white hover:border-slate-200"}`}
                                        >
                                            <span className={`font-semibold ${formData.country === c.code ? 'text-violet-900' : 'text-slate-700'}`}>{c.name}</span>
                                            <span className="font-mono text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded">{c.currency}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                );
            case 3:
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                        <div className="text-center">
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-3">Visual Aesthetic</h2>
                            <p className="text-slate-500 font-medium">Select a foundational design system. You can change this later.</p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                            {themes.map((theme) => (
                                <div
                                    key={theme.id}
                                    onClick={() => updateForm("selectedTheme", theme.id)}
                                    className={`relative cursor-pointer rounded-[2rem] border-2 transition-all overflow-hidden ${
                                        formData.selectedTheme === theme.id 
                                            ? "border-violet-500 shadow-xl shadow-violet-500/10 scale-[1.02]" 
                                            : "border-slate-100 hover:border-slate-300 hover:shadow-md"
                                    }`}
                                >
                                    <div className="h-32 p-6 flex items-start justify-between relative z-10" style={{ background: `linear-gradient(135deg, ${theme.colors[0]}15, ${theme.colors[1]}15)` }}>
                                        <div>
                                            {theme.isPremium && (
                                                <span className="px-3 py-1 bg-gradient-to-r from-amber-200 to-yellow-400 text-amber-900 text-[10px] font-black uppercase tracking-widest rounded-full mb-3 inline-block shadow-sm">Premium</span>
                                            )}
                                            <h3 className="text-xl font-bold text-slate-900 tracking-tight">{theme.name}</h3>
                                            <p className="text-sm font-medium text-slate-500 mt-1">{theme.industry}</p>
                                        </div>
                                        <div className="flex -space-x-2">
                                            {theme.colors.map(color => (
                                                <div key={color} className="w-8 h-8 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: color }} />
                                            ))}
                                        </div>
                                    </div>
                                    <div className="bg-white p-6 border-t border-slate-100">
                                        <p className="text-sm text-slate-600 font-medium">{theme.description}</p>
                                    </div>
                                    {formData.selectedTheme === theme.id && (
                                        <div className="absolute top-6 right-6 w-8 h-8 bg-violet-500 text-white rounded-full flex items-center justify-center shadow-lg">
                                            <Check className="w-4 h-4" />
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                );
            case 4:
                return (
                    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-8">
                        <div className="text-center">
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-3">Product Architecture</h2>
                            <p className="text-slate-500 font-medium">Define your core product categories.</p>
                        </div>
                        
                        <div className="max-w-md mx-auto bg-white p-8 rounded-3xl border border-slate-200 shadow-xl shadow-slate-200/50">
                            <div className="flex gap-3 mb-6">
                                <input
                                    type="text"
                                    value={formData.newCategory}
                                    onChange={(e) => updateForm("newCategory", e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && addCategory()}
                                    className="flex-1 px-5 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 transition-all font-medium"
                                    placeholder="e.g. Footwear, Electronics..."
                                />
                                <button
                                    onClick={addCategory}
                                    className="px-6 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-slate-800 transition-all"
                                >
                                    Add
                                </button>
                            </div>
                            
                            <div className="space-y-3">
                                {formData.categories.length === 0 ? (
                                    <div className="text-center py-8 bg-slate-50 border-2 border-dashed border-slate-200 rounded-xl">
                                        <p className="text-slate-400 font-medium text-sm">No categories added yet.</p>
                                    </div>
                                ) : (
                                    <AnimatePresence>
                                        {formData.categories.map((cat) => (
                                            <motion.div
                                                key={cat}
                                                initial={{ opacity: 0, scale: 0.95 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.95 }}
                                                className="flex items-center justify-between p-4 bg-white border border-slate-200 rounded-xl shadow-sm"
                                            >
                                                <span className="font-semibold text-slate-700">{cat}</span>
                                                <button onClick={() => removeCategory(cat)} className="text-slate-400 hover:text-rose-500 transition-colors">
                                                    ✕
                                                </button>
                                            </motion.div>
                                        ))}
                                    </AnimatePresence>
                                )}
                            </div>
                        </div>
                    </motion.div>
                );
            case 5:
                return (
                    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-8 text-center max-w-lg mx-auto">
                        <div className="w-24 h-24 bg-gradient-to-br from-violet-500 to-emerald-400 rounded-3xl mx-auto flex items-center justify-center text-white shadow-2xl shadow-violet-500/30 mb-8">
                            <Rocket className="w-12 h-12" />
                        </div>
                        
                        <h2 className="text-4xl font-black text-slate-900 tracking-tight">Ready for Liftoff</h2>
                        <p className="text-lg text-slate-500 font-medium">
                            Your workspace <span className="font-bold text-slate-900">{formData.storeName}</span> is configured and ready to deploy to the edge.
                        </p>
                        
                        <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 text-left space-y-4 my-8">
                            <div className="flex justify-between border-b border-slate-200 pb-4">
                                <span className="text-slate-500 font-semibold">URL</span>
                                <span className="font-bold text-slate-900">store.com/{formData.storeSlug}</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-200 pb-4">
                                <span className="text-slate-500 font-semibold">Region</span>
                                <span className="font-bold text-slate-900">{formData.country} ({formData.currency})</span>
                            </div>
                            <div className="flex justify-between border-b border-slate-200 pb-4">
                                <span className="text-slate-500 font-semibold">Admin Credentials</span>
                                <span className="font-bold text-slate-900">{formData.email}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-slate-500 font-semibold">Theme Engine</span>
                                <span className="font-bold text-slate-900">{themes.find(t => t.id === formData.selectedTheme)?.name}</span>
                            </div>
                        </div>

                        {error && (
                            <div className="bg-rose-50 text-rose-600 p-4 rounded-xl text-sm font-semibold mb-6">
                                {error}
                            </div>
                        )}
                    </motion.div>
                );
        }
    };

    return (
        <div className="min-h-screen bg-[#FAFAFA] flex flex-col font-sans selection:bg-violet-100 selection:text-violet-900">
            {/* Minimal Header */}
            <header className="h-20 bg-white border-b border-slate-200/60 flex items-center justify-between px-8 sticky top-0 z-50">
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center">
                        <span className="text-white font-black">S</span>
                    </div>
                    <span className="font-black tracking-tight text-slate-900 text-xl">Store<span className="text-violet-600">Fleet</span></span>
                </div>
                <Link href="/" className="text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors">
                    Cancel Setup
                </Link>
            </header>

            <main className="flex-1 flex flex-col relative">
                {/* Progress Indicators */}
                <div className="max-w-4xl mx-auto w-full px-8 pt-12 pb-8">
                    <div className="flex items-center justify-between relative">
                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-200 rounded-full z-0 overflow-hidden">
                            <motion.div 
                                className="h-full bg-violet-600 rounded-full"
                                initial={{ width: "0%" }}
                                animate={{ width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }}
                                transition={{ duration: 0.5, ease: "easeInOut" }}
                            />
                        </div>
                        
                        {steps.map((step, idx) => {
                            const Icon = step.icon;
                            const isActive = step.id === currentStep;
                            const isPast = step.id < currentStep;
                            
                            return (
                                <div key={step.id} className="relative z-10 flex flex-col items-center gap-3 bg-[#FAFAFA] px-2">
                                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500 ${
                                        isActive ? "bg-violet-600 text-white shadow-lg shadow-violet-500/30 scale-110" : 
                                        isPast ? "bg-slate-900 text-white" : "bg-white border-2 border-slate-200 text-slate-400"
                                    }`}>
                                        {isPast ? <Check className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                                    </div>
                                    <span className={`text-[10px] font-black uppercase tracking-widest absolute -bottom-8 whitespace-nowrap transition-colors ${
                                        isActive ? "text-violet-600" : isPast ? "text-slate-900" : "text-slate-400"
                                    }`}>
                                        {step.name}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Content Area */}
                <div className="flex-1 flex flex-col justify-center px-4 py-16 w-full max-w-5xl mx-auto">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            transition={{ duration: 0.3 }}
                        >
                            {renderStep()}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Navigation Footer */}
                <div className="bg-white border-t border-slate-200 py-6 px-8 sticky bottom-0 z-50">
                    <div className="max-w-5xl mx-auto flex items-center justify-between">
                        {currentStep > 1 ? (
                            <button
                                onClick={handleBack}
                                disabled={loading}
                                className="flex items-center gap-2 px-6 py-4 text-slate-500 hover:text-slate-900 font-bold transition-colors disabled:opacity-50"
                            >
                                <ArrowLeft className="w-4 h-4" /> Back
                            </button>
                        ) : <div />}

                        {currentStep < steps.length ? (
                            <button
                                onClick={handleNext}
                                className="flex items-center gap-2 px-8 py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20 active:scale-95"
                            >
                                Continue <ArrowRight className="w-4 h-4" />
                            </button>
                        ) : (
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="flex items-center gap-2 px-10 py-4 bg-violet-600 text-white rounded-xl font-bold hover:bg-violet-700 transition-all shadow-xl shadow-violet-600/30 active:scale-95 disabled:opacity-50 disabled:scale-100"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        Deploying Engine...
                                    </>
                                ) : (
                                    <>
                                        Deploy Workspace <Rocket className="w-5 h-5" />
                                    </>
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}