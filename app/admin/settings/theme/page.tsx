import { headers } from "next/headers";
import Link from "next/link";
import { getTenantByHost } from "@/lib/tenant-server";

export default async function ThemeSettings() {
    const headersList = await headers();
    const host = headersList.get("host");
    const tenant = await getTenantByHost(host);

    if (!tenant) {
        return <div>Tenant not found</div>;
    }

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
                                <Link href="/admin/categories" className="text-gray-600 hover:text-[#61B482]">Categories</Link>
                                <Link href="/admin/settings" className="text-[#61B482] font-semibold">Settings</Link>
                            </nav>
                        </div>
                        <Link href="/" className="text-sm text-gray-600 hover:text-[#61B482]">
                            View Store →
                        </Link>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900">Theme Customization</h1>
                    <p className="text-gray-600 mt-1">Customize your store's appearance and branding</p>
                </div>

                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Settings Panel */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Color Scheme */}
                        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Color Scheme</h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Primary Color
                                    </label>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="color"
                                            defaultValue="#61B482"
                                            className="w-20 h-12 rounded-lg border-2 border-gray-300 cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            defaultValue="#61B482"
                                            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#61B482]"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">Used for buttons, links, and accents</p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Secondary Color
                                    </label>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="color"
                                            defaultValue="#FF9800"
                                            className="w-20 h-12 rounded-lg border-2 border-gray-300 cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            defaultValue="#FF9800"
                                            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#61B482]"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Dark Color
                                    </label>
                                    <div className="flex items-center gap-4">
                                        <input
                                            type="color"
                                            defaultValue="#253F4E"
                                            className="w-20 h-12 rounded-lg border-2 border-gray-300 cursor-pointer"
                                        />
                                        <input
                                            type="text"
                                            defaultValue="#253F4E"
                                            className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#61B482]"
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">Used for text and headers</p>
                                </div>
                            </div>
                        </div>

                        {/* Typography */}
                        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Typography</h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Heading Font
                                    </label>
                                    <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#61B482]">
                                        <option value="albert-sans">Albert Sans (Current)</option>
                                        <option value="inter">Inter</option>
                                        <option value="roboto">Roboto</option>
                                        <option value="poppins">Poppins</option>
                                        <option value="montserrat">Montserrat</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Body Font
                                    </label>
                                    <select className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#61B482]">
                                        <option value="albert-sans">Albert Sans (Current)</option>
                                        <option value="inter">Inter</option>
                                        <option value="roboto">Roboto</option>
                                        <option value="open-sans">Open Sans</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Font Size Scale
                                    </label>
                                    <input
                                        type="range"
                                        min="90"
                                        max="110"
                                        defaultValue="100"
                                        className="w-full"
                                    />
                                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                                        <span>Small</span>
                                        <span>Normal (100%)</span>
                                        <span>Large</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Logo & Branding */}
                        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Logo & Branding</h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Store Logo
                                    </label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-[#61B482] transition-colors cursor-pointer">
                                        <div className="text-4xl mb-2">📤</div>
                                        <p className="text-sm text-gray-600 mb-1">Click to upload or drag and drop</p>
                                        <p className="text-xs text-gray-500">PNG, JPG or SVG (max. 2MB)</p>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Store Name
                                    </label>
                                    <input
                                        type="text"
                                        defaultValue={tenant.name}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#61B482]"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Tagline
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Your one-stop shop for fresh groceries"
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#61B482]"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Layout Options */}
                        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
                            <h2 className="text-xl font-bold text-gray-900 mb-6">Layout Options</h2>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                        Header Style
                                    </label>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="border-2 border-[#61B482] rounded-lg p-4 cursor-pointer bg-[#61B482]/5">
                                            <div className="text-center">
                                                <div className="text-2xl mb-2">📊</div>
                                                <div className="text-sm font-medium">Three-Tier</div>
                                                <div className="text-xs text-gray-500">Current</div>
                                            </div>
                                        </div>
                                        <div className="border-2 border-gray-300 rounded-lg p-4 cursor-pointer hover:border-[#61B482]">
                                            <div className="text-center">
                                                <div className="text-2xl mb-2">📋</div>
                                                <div className="text-sm font-medium">Simple</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="checkbox" defaultChecked className="w-5 h-5 text-[#61B482] rounded" />
                                        <div>
                                            <div className="font-medium text-sm">Sticky Header</div>
                                            <div className="text-xs text-gray-500">Header stays visible when scrolling</div>
                                        </div>
                                    </label>
                                </div>

                                <div>
                                    <label className="flex items-center gap-3 cursor-pointer">
                                        <input type="checkbox" defaultChecked className="w-5 h-5 text-[#61B482] rounded" />
                                        <div>
                                            <div className="font-medium text-sm">Show Category Dropdown</div>
                                            <div className="text-xs text-gray-500">Display "Browse All Categories" button</div>
                                        </div>
                                    </label>
                                </div>
                            </div>
                        </div>

                        {/* Save Button */}
                        <div className="flex gap-4">
                            <button className="flex-1 py-3 bg-[#61B482] text-white font-bold rounded-lg hover:bg-[#4CAF50] transition-all">
                                Save Changes
                            </button>
                            <button className="px-6 py-3 border-2 border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-all">
                                Reset to Default
                            </button>
                        </div>
                    </div>

                    {/* Live Preview */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 sticky top-24">
                            <h3 className="text-lg font-bold text-gray-900 mb-4">Live Preview</h3>

                            <div className="border-2 border-gray-200 rounded-lg overflow-hidden">
                                {/* Mini Header Preview */}
                                <div className="bg-white border-b p-3">
                                    <div className="flex items-center justify-between">
                                        <div className="text-sm font-bold text-[#253F4E]">
                                            <span className="text-[#61B482]">Fresh</span>Mart
                                        </div>
                                        <div className="flex gap-2">
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                            <div className="w-4 h-4 bg-gray-200 rounded"></div>
                                        </div>
                                    </div>
                                </div>

                                {/* Mini Content Preview */}
                                <div className="p-4 bg-gray-50">
                                    <div className="bg-gradient-to-br from-[#61B482]/10 to-white rounded-lg p-4 mb-3">
                                        <div className="text-xs font-bold text-[#253F4E] mb-1">
                                            Don't miss amazing deals
                                        </div>
                                        <div className="w-16 h-4 bg-[#61B482] rounded"></div>
                                    </div>

                                    <div className="grid grid-cols-3 gap-2">
                                        {[1, 2, 3].map((i) => (
                                            <div key={i} className="bg-gray-200 rounded-lg aspect-square"></div>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <p className="text-xs text-gray-500 mt-4 text-center">
                                Preview updates in real-time as you make changes
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
