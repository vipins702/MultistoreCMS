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
        <div className="max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700 pb-16">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
                <div className="animate-in fade-in slide-in-from-left duration-700">
                    <h1 className="text-4xl font-800 text-slate-900 mb-2 tracking-tight">
                        Countries & Markets
                    </h1>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-indigo-500" />
                        <p className="text-[10px] font-700 text-slate-400 uppercase tracking-widest leading-none">Global shipping and billing availability</p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button className="px-8 py-3.5 bg-indigo-600 text-white font-800 rounded-xl shadow-lg shadow-indigo-100 hover:bg-indigo-700 active:scale-95 transition-all text-[10px] uppercase tracking-widest">
                        Save Changes
                    </button>
                    <button className="px-8 py-3.5 bg-white border border-slate-200 text-slate-400 font-800 rounded-xl hover:bg-slate-50 transition-all text-[10px] uppercase tracking-widest shadow-sm">
                        Discard
                    </button>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[
                    { label: "Active Countries", value: enabledCountries.length, icon: "🌍", color: "text-indigo-600 bg-indigo-50" },
                    { label: "Inactive Regions", value: countries.length - enabledCountries.length, icon: "🚫", color: "text-slate-400 bg-slate-50" },
                    { label: "Total Supported", value: countries.length, icon: "📊", color: "text-emerald-600 bg-emerald-50" }
                ].map((stat, i) => (
                    <div key={i} className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm relative overflow-hidden group">
                        <div className="flex items-center justify-between relative z-10">
                            <div>
                                <div className="text-4xl font-800 text-slate-900 tracking-tight mb-1">{stat.value}</div>
                                <div className="text-[10px] font-800 text-slate-400 uppercase tracking-widest">{stat.label}</div>
                            </div>
                            <div className={`w-14 h-14 rounded-xl ${stat.color} flex items-center justify-center text-2xl shadow-inner group-hover:scale-110 transition-transform duration-300`}>{stat.icon}</div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Countries List */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden group">
                <div className="p-8 border-b border-slate-100 bg-slate-50/50">
                    <h2 className="text-xs font-800 text-slate-900 uppercase tracking-wider">Supported Countries</h2>
                    <p className="text-[10px] text-slate-400 font-700 uppercase tracking-widest mt-2 leading-none">Enable or disable locations for distribution and transactions</p>
                </div>

                <div className="divide-y divide-slate-50">
                    {countries.map((country) => (
                        <div key={country.code} className="p-8 hover:bg-slate-50/50 transition-all duration-300 group/row">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-6">
                                    <div className="text-5xl group-hover/row:scale-110 transition-transform duration-500 leading-none">{country.flag}</div>
                                    <div>
                                        <div className="text-base font-800 text-slate-700 uppercase tracking-tight mb-1 leading-none">{country.name}</div>
                                        <div className="text-[10px] font-700 text-slate-400 uppercase tracking-widest">
                                            Code: {country.code} • Currency: {country.currency}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-8">
                                    {enabledCountries.includes(country.code) && (
                                        <span className="px-3 py-1 bg-emerald-50 text-emerald-600 text-[10px] font-800 uppercase tracking-widest rounded-lg border border-emerald-100 animate-in fade-in zoom-in-95">
                                            Active
                                        </span>
                                    )}
                                    <div
                                        onClick={() => toggleCountry(country.code)}
                                        className={`w-12 h-6 rounded-full relative p-1 transition-all duration-300 cursor-pointer ${enabledCountries.includes(country.code) ? 'bg-indigo-600' : 'bg-slate-200'}`}
                                    >
                                        <div className={`h-4 w-4 bg-white rounded-full shadow-md transition-all duration-300 transform ${enabledCountries.includes(country.code) ? 'translate-x-6' : 'translate-x-0'}`} />
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Regulatory Notice */}
            <div className="p-8 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col md:flex-row items-center gap-8">
                <div className="w-16 h-16 bg-white border border-slate-100 rounded-xl flex items-center justify-center text-2xl shadow-sm">📡</div>
                <div className="flex-1">
                    <p className="text-indigo-600 font-800 text-[10px] uppercase tracking-widest mb-1">Propagation Notice</p>
                    <p className="text-xs text-slate-500 font-500 tracking-tight leading-relaxed uppercase">
                        Changes to country availability propagate across the global CDN within minutes. Currency settings affect store pricing and regional payment processing protocols.
                    </p>
                </div>
            </div>
        </div>
    );
}
