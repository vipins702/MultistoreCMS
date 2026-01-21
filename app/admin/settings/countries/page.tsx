"use client";

import { useState } from "react";
import Link from "next/link";

const countries = [
    { code: "US", name: "United States", flag: "🇺🇸", currency: "USD", enabled: true },
    { code: "GB", name: "United Kingdom", flag: "🇬🇧", currency: "GBP", enabled: true },
    { code: "CA", name: "Canada", flag: "🇨🇦", currency: "CAD", enabled: true },
    { code: "AU", name: "Australia", flag: "🇦🇺", currency: "AUD", enabled: false },
    { code: "IN", name: "India", flag: "🇮🇳", currency: "INR", enabled: true },
    { code: "DE", name: "Germany", flag: "🇩🇪", currency: "EUR", enabled: false },
    { code: "FR", name: "France", flag: "🇫🇷", currency: "EUR", enabled: false },
    { code: "AE", name: "United Arab Emirates", flag: "🇦🇪", currency: "AED", enabled: true },
    { code: "SG", name: "Singapore", flag: "🇸🇬", currency: "SGD", enabled: false },
    { code: "JP", name: "Japan", flag: "🇯🇵", currency: "JPY", enabled: false },
];

export default function CountriesSettings() {
    const [enabledCountries, setEnabledCountries] = useState(
        countries.filter(c => c.enabled).map(c => c.code)
    );

    const toggleCountry = (code: string) => {
        if (enabledCountries.includes(code)) {
            setEnabledCountries(enabledCountries.filter(c => c !== code));
        } else {
            setEnabledCountries([...enabledCountries, code]);
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-1000 pb-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div>
                    <h1 className="text-5xl font-black text-[var(--admin-text-primary)] mb-4 tracking-tighter uppercase italic leading-none">
                        Geospatial <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Reach</span>
                    </h1>
                    <div className="flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                        <p className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.3em] opacity-60">Global operational nodes active</p>
                    </div>
                </div>
                <div className="flex gap-4">
                    <button className="group relative px-10 py-5 bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] font-black rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-[11px] tracking-[0.3em] uppercase overflow-hidden italic shadow-indigo-500/10">
                        <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                        Save Vector Config
                    </button>
                    <button className="px-10 py-5 bg-[var(--admin-border)]/20 text-[var(--admin-text-primary)] font-black rounded-2xl hover:bg-[var(--admin-border)]/30 transition-all text-[11px] tracking-[0.3em] uppercase italic">
                        Reset Protocols
                    </button>
                </div>
            </div>

            {/* Stats Intelligence */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[
                    { label: "Enabled Vectors", value: enabledCountries.length, icon: "🌍", color: "indigo" },
                    { label: "Dormant Nodes", value: countries.length - enabledCountries.length, icon: "🚫", color: "rose" },
                    { label: "Total Matrix", value: countries.length, icon: "📊", color: "emerald" }
                ].map((stat, i) => (
                    <div key={i} className="bg-[var(--admin-bg-surface)] rounded-[3rem] p-10 border border-[var(--admin-border)] shadow-2xl relative overflow-hidden group">
                        <div className={`absolute top-0 right-0 w-32 h-32 bg-${stat.color}-500/5 -mr-16 -mt-16 rounded-full blur-3xl pointer-events-none group-hover:opacity-20 transition-opacity`} />
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <div className="text-5xl font-black text-[var(--admin-text-primary)] tracking-tighter mb-2 italic">{stat.value}</div>
                                <div className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] opacity-40 italic">{stat.label}</div>
                            </div>
                            <div className="text-5xl opacity-20 filter grayscale group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-110 transition-all duration-700">{stat.icon}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Countries List Terminal */}
            <div className="bg-[var(--admin-bg-surface)] rounded-[4rem] border border-[var(--admin-border)] shadow-2xl overflow-hidden relative group">
                <div className="absolute inset-0 pattern-bg opacity-5 pointer-events-none" />
                <div className="p-10 border-b border-[var(--admin-border)] relative z-10 flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-black text-[var(--admin-text-primary)] uppercase italic tracking-tighter">Regional Matrix</h2>
                        <p className="text-[10px] text-[var(--admin-text-muted)] font-black uppercase tracking-[0.2em] mt-2 opacity-40 italic leading-none">Toggle geopolitical nodes for shipping and sales authorization</p>
                    </div>
                </div>

                <div className="divide-y divide-[var(--admin-border)] relative z-10">
                    {countries.map((country) => (
                        <div key={country.code} className="p-10 hover:bg-[var(--admin-border)]/5 transition-all duration-500 group/row">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-8">
                                    <div className="text-6xl filter drop-shadow-2xl group-hover/row:scale-125 transition-transform duration-700 leading-none">{country.flag}</div>
                                    <div>
                                        <div className="text-lg font-black text-[var(--admin-text-primary)] uppercase tracking-widest italic mb-2 leading-none">{country.name}</div>
                                        <div className="text-[10px] font-black text-[var(--admin-text-muted)] uppercase tracking-[0.2em] opacity-40 italic">
                                            Code: {country.code} • Protocol Currency: {country.currency}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-10">
                                    {enabledCountries.includes(country.code) && (
                                        <span className="px-5 py-2 bg-emerald-500/10 text-emerald-400 text-[9px] font-black uppercase tracking-[0.3em] rounded-xl border border-emerald-500/20 italic animate-in fade-in zoom-in">
                                            Operational
                                        </span>
                                    )}
                                    <div
                                        onClick={() => toggleCountry(country.code)}
                                        className={`w-16 h-8 rounded-full relative p-1.5 transition-all duration-500 cursor-pointer shadow-inner ${enabledCountries.includes(country.code) ? 'bg-indigo-600' : 'bg-[var(--admin-border)]'}`}
                                    >
                                        <div className={`h-5 w-5 bg-white rounded-full shadow-2xl transition-all duration-500 transform ${enabledCountries.includes(country.code) ? 'translate-x-8' : 'translate-x-0'}`} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Regulatory Notice */}
            <div className="p-10 bg-indigo-500/5 rounded-[3rem] border border-indigo-500/10 flex flex-col md:flex-row items-center gap-10">
                <div className="w-20 h-20 bg-indigo-500/10 rounded-[2rem] flex items-center justify-center text-3xl">📡</div>
                <div className="flex-1">
                    <p className="text-indigo-400 font-black text-[10px] uppercase tracking-[0.3em] mb-2 italic">Global Signal Synchronization</p>
                    <p className="text-[11px] font-black text-[var(--admin-text-muted)] uppercase tracking-widest leading-relaxed opacity-60 italic">
                        Node activation propagates across the storefront CDN within 300ms. All currency conversions are handled via the neural pricing engine based on selected regional protocols.
                    </p>
                </div>
            </div>
        </div>
    );
}
