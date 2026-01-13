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
        <div className="min-h-screen bg-gray-50">
            {/* Admin Header */}
            <header className="bg-white border-b sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-8">
                            <Link href="/admin" className="text-2xl font-bold text-[#253F4E]">
                                <span className="text-[#61B482]">Fresh</span>Mart Admin
                            </Link>
                            <nav className="hidden md:flex items-center gap-6">
                                <Link href="/admin" className="text-gray-600 hover:text-[#61B482]">Dashboard</Link>
                                <Link href="/admin/products" className="text-gray-600 hover:text-[#61B482]">Products</Link>
                                <Link href="/admin/orders" className="text-gray-600 hover:text-[#61B482]">Orders</Link>
                                <Link href="/admin/settings" className="text-[#61B482] font-semibold">Settings</Link>
                            </nav>
                        </div>
                        <Link href="/" className="text-sm text-gray-600 hover:text-[#61B482]">
                            View Store →
                        </Link>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex gap-8">
                    {/* Settings Sidebar */}
                    <div className="w-64 flex-shrink-0">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Settings</h3>
                            <nav className="space-y-1">
                                <Link
                                    href="/admin/settings/general"
                                    className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg"
                                >
                                    <span>⚙️</span> General
                                </Link>
                                <Link
                                    href="/admin/settings/countries"
                                    className="flex items-center gap-3 px-4 py-3 bg-[#61B482]/10 text-[#61B482] rounded-lg font-medium"
                                >
                                    <span>🌍</span> Countries
                                </Link>
                                <Link
                                    href="/admin/settings/languages"
                                    className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg"
                                >
                                    <span>🗣️</span> Languages
                                </Link>
                                <Link
                                    href="/admin/settings/tax"
                                    className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg"
                                >
                                    <span>💰</span> Tax Rates
                                </Link>
                                <Link
                                    href="/admin/settings/shipping"
                                    className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg"
                                >
                                    <span>🚚</span> Shipping
                                </Link>
                                <Link
                                    href="/admin/settings/payment"
                                    className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg"
                                >
                                    <span>💳</span> Payment
                                </Link>
                                <Link
                                    href="/admin/settings/theme"
                                    className="flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 rounded-lg"
                                >
                                    <span>🎨</span> Theme
                                </Link>
                            </nav>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="flex-1">
                        <div className="mb-8">
                            <h1 className="text-3xl font-bold text-gray-900">Countries & Regions</h1>
                            <p className="text-gray-600 mt-1">Manage which countries you ship to and accept orders from</p>
                        </div>

                        {/* Stats */}
                        <div className="grid md:grid-cols-3 gap-6 mb-8">
                            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-3xl font-bold text-gray-900">{enabledCountries.length}</div>
                                        <div className="text-sm text-gray-600">Enabled Countries</div>
                                    </div>
                                    <div className="text-4xl">🌍</div>
                                </div>
                            </div>
                            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-3xl font-bold text-gray-900">{countries.length - enabledCountries.length}</div>
                                        <div className="text-sm text-gray-600">Disabled Countries</div>
                                    </div>
                                    <div className="text-4xl">🚫</div>
                                </div>
                            </div>
                            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="text-3xl font-bold text-gray-900">{countries.length}</div>
                                        <div className="text-sm text-gray-600">Total Available</div>
                                    </div>
                                    <div className="text-4xl">📊</div>
                                </div>
                            </div>
                        </div>

                        {/* Countries List */}
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-6 border-b border-gray-100">
                                <h2 className="text-xl font-bold text-gray-900">Available Countries</h2>
                                <p className="text-sm text-gray-600 mt-1">Toggle countries to enable/disable shipping and sales</p>
                            </div>

                            <div className="divide-y divide-gray-100">
                                {countries.map((country) => (
                                    <div key={country.code} className="p-6 hover:bg-gray-50 transition-colors">
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-4">
                                                <div className="text-4xl">{country.flag}</div>
                                                <div>
                                                    <div className="font-semibold text-gray-900">{country.name}</div>
                                                    <div className="text-sm text-gray-500">
                                                        Code: {country.code} • Currency: {country.currency}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                {enabledCountries.includes(country.code) && (
                                                    <span className="px-3 py-1 bg-green-100 text-green-800 text-sm font-semibold rounded-full">
                                                        Active
                                                    </span>
                                                )}
                                                <label className="relative inline-flex items-center cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={enabledCountries.includes(country.code)}
                                                        onChange={() => toggleCountry(country.code)}
                                                        className="sr-only peer"
                                                    />
                                                    <div className="w-14 h-7 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#61B482]/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[4px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-[#61B482]"></div>
                                                </label>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Save Button */}
                        <div className="mt-8 flex gap-4">
                            <button className="px-8 py-3 bg-[#61B482] text-white font-bold rounded-lg hover:bg-[#4CAF50] transition-all">
                                Save Changes
                            </button>
                            <button className="px-8 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-all">
                                Reset
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
