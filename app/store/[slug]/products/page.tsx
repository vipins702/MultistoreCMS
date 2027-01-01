"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useCart } from "@/contexts/CartContext";

interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    comparePrice?: number;
    stock: number;
    isActive: boolean;
    isFeatured: boolean;
    slug: string;
    brand?: string;
    shortDesc?: string;
    category?: { id: string; name: string };
    images: { url: string; alt?: string; isPrimary?: boolean }[];
}

interface Category {
    id: string;
    name: string;
    slug: string;
}

export default function StoreProductsPage() {
    const params = useParams();
    const slug = params.slug as string;

    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [tenant, setTenant] = useState<any>(null);
    const [theme, setTheme] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Filter State
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [priceRange, setPriceRange] = useState(10000);
    const [maxPrice, setMaxPrice] = useState(10000);
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("default");
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [inStockOnly, setInStockOnly] = useState(false);

    const { addToCart, itemCount } = useCart();

    useEffect(() => {
        loadData();
    }, [slug]);

    const loadData = async () => {
        try {
            // Fetch tenant
            const tenantRes = await fetch(`/api/tenants/by-slug/${slug}`);
            if (!tenantRes.ok) return;
            const tenantData = await tenantRes.json();
            const currentTenant = tenantData.tenant;
            setTenant(currentTenant);

            // Fetch active theme
            // NOTE: We're finding the theme from the tenant themes array or default
            const activeTheme = currentTenant.themes?.find((t: any) => t.isActive)?.theme || { slug: 'starter' };
            setTheme(activeTheme);

            // Fetch products
            const productsRes = await fetch(`/api/products?tenantId=${currentTenant.id}`);
            if (productsRes.ok) {
                const productsData = await productsRes.json();
                const allProducts = productsData.products || [];
                setProducts(allProducts);

                if (allProducts.length > 0) {
                    const maxP = Math.max(...allProducts.map((p: Product) => p.price), 1000);
                    setMaxPrice(Math.ceil(maxP / 100) * 100);
                    setPriceRange(Math.ceil(maxP / 100) * 100);
                }
            }

            // Fetch categories
            const categoriesRes = await fetch(`/api/categories?tenantId=${currentTenant.id}`);
            if (categoriesRes.ok) {
                const categoriesData = await categoriesRes.json();
                setCategories(categoriesData.categories || []);
            }
        } catch (err) {
            console.error("Error loading catalog data:", err);
        } finally {
            setLoading(false);
        }
    };

    const isHealthcare = Boolean(theme?.slug?.includes('healthcare'));

    // Theme Colors
    const colors = isHealthcare ? {
        primary: "#0066B3",
        teal: "#00A6A6",
        bg: "bg-gray-50",
        cardBg: "bg-white",
        text: "text-gray-900",
        subtext: "text-gray-500",
        border: "border-gray-200"
    } : {
        primary: "#6366f1",
        teal: "#8b5cf6",
        bg: "bg-[#0f0f23]",
        cardBg: "bg-white/5",
        text: "text-white",
        subtext: "text-gray-400",
        border: "border-white/10"
    };

    const filteredProducts = useMemo(() => {
        let result = [...products];
        if (selectedCategories.length > 0) {
            result = result.filter(p => p.category && selectedCategories.includes(p.category.id));
        }
        result = result.filter(p => p.price <= priceRange);
        if (inStockOnly) result = result.filter(p => p.stock > 0);
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(p =>
                p.name.toLowerCase().includes(query) ||
                p.description?.toLowerCase().includes(query) ||
                p.category?.name.toLowerCase().includes(query)
            );
        }
        switch (sortBy) {
            case "price-low": result.sort((a, b) => a.price - b.price); break;
            case "price-high": result.sort((a, b) => b.price - a.price); break;
            case "name": result.sort((a, b) => a.name.localeCompare(b.name)); break;
            case "newest": result.reverse(); break;
        }
        return result;
    }, [products, selectedCategories, priceRange, inStockOnly, searchQuery, sortBy]);

    const toggleCategory = (categoryId: string) => {
        setSelectedCategories(prev =>
            prev.includes(categoryId) ? prev.filter(c => c !== categoryId) : [...prev, categoryId]
        );
    };

    const formatCurrency = (amount: number) => {
        return `₹${amount.toLocaleString()}`;
    };

    if (loading) {
        return (
            <div className={`min-h-screen ${colors.bg} flex items-center justify-center`}>
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-t-transparent animate-spin rounded-full mx-auto mb-4" style={{ borderColor: `${colors.primary}33`, borderTopColor: colors.primary }}></div>
                    <p className={colors.subtext}>Loading Catalog...</p>
                </div>
            </div>
        );
    }

    return (
        <div className={`min-h-screen ${colors.bg} transition-colors duration-500`}>
            {/* Professional Header */}
            <header className={`${isHealthcare ? 'bg-white shadow-sm border-b' : 'bg-white/5 backdrop-blur-md border-b border-white/10'} sticky top-0 z-50`}>
                <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between">
                    <Link href={`/store/${slug}`} className="flex items-center gap-3 group">
                        <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-md group-hover:scale-110 transition-transform"
                            style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}
                        >
                            <i className="fas fa-plus-circle text-white"></i>
                        </div>
                        <div>
                            <h1 className={`text-lg font-bold ${isHealthcare ? 'text-gray-900' : 'text-white'}`}>
                                {tenant?.name}
                            </h1>
                            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider">{isHealthcare ? 'Medical Catalog' : 'Catalog'}</p>
                        </div>
                    </Link>

                    <div className="flex items-center gap-6">
                        <Link href={`/store/${slug}/cart`} className="relative p-2 group">
                            <i className={`fas fa-shopping-cart text-xl ${isHealthcare ? 'text-gray-700 hover:text-[#0066B3]' : 'text-white/70 hover:text-indigo-400'}`}></i>
                            {itemCount > 0 && (
                                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#00A6A6] text-white text-[10px] rounded-full flex items-center justify-center font-bold shadow-sm">
                                    {itemCount}
                                </span>
                            )}
                        </Link>
                    </div>
                </div>
            </header>

            {/* Breadcrumbs */}
            <div className={`${isHealthcare ? 'bg-white' : 'bg-transparent'} border-b ${colors.border}`}>
                <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-2 text-xs font-medium text-gray-500">
                    <Link href={`/store/${slug}`} className="hover:text-[#0066B3]">Home</Link>
                    <i className="fas fa-chevron-right text-[8px] opacity-30"></i>
                    <span className={isHealthcare ? 'text-gray-900' : 'text-white'}>Products Catalog</span>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-4 py-8 lg:py-12">
                <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">

                    {/* Filter Sidebar */}
                    <aside className="w-full lg:w-72 flex-shrink-0 space-y-8">
                        <div className={`${isHealthcare ? 'bg-white border text-gray-900' : 'bg-white/5 border border-white/10 text-white'} rounded-3xl p-6 shadow-sm`}>
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="font-bold flex items-center gap-2">
                                    <i className="fas fa-filter text-sm opacity-50"></i> Filters
                                </h2>
                                <button
                                    onClick={() => { setSelectedCategories([]); setPriceRange(maxPrice); setSearchQuery(""); }}
                                    className="text-[10px] font-bold uppercase tracking-widest text-[#0066B3] hover:underline"
                                >
                                    Reset
                                </button>
                            </div>

                            {/* Categories */}
                            <div className="mb-8">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Categories</h3>
                                <div className="space-y-2">
                                    {categories.map(cat => (
                                        <button
                                            key={cat.id}
                                            onClick={() => toggleCategory(cat.id)}
                                            className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${selectedCategories.includes(cat.id)
                                                    ? 'bg-blue-50 text-[#0066B3] border border-blue-100'
                                                    : isHealthcare ? 'hover:bg-gray-50 text-gray-600' : 'hover:bg-white/10 text-white/70'
                                                }`}
                                        >
                                            {cat.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Price Range */}
                            <div className="mb-8">
                                <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-4">Price Limit</h3>
                                <input
                                    type="range"
                                    min="0"
                                    max={maxPrice}
                                    value={priceRange}
                                    onChange={(e) => setPriceRange(Number(e.target.value))}
                                    className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-[#0066B3]"
                                />
                                <div className="flex justify-between mt-3">
                                    <span className="text-xs font-bold text-gray-400">₹0</span>
                                    <span className="text-sm font-bold text-[#0066B3]">{formatCurrency(priceRange)}</span>
                                </div>
                            </div>

                            <button className="w-full py-4 rounded-xl text-white font-bold text-xs uppercase tracking-widest shadow-lg transition-transform hover:-translate-y-0.5"
                                style={{ background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` }}>
                                Apply Filters
                            </button>
                        </div>
                    </aside>

                    {/* Product Listing */}
                    <div className="flex-1">
                        {/* Search & Sort Bar */}
                        <div className={`${isHealthcare ? 'bg-white border' : 'bg-white/5 border border-white/10'} rounded-3xl p-4 mb-8 flex flex-col md:flex-row gap-4 items-center`}>
                            <div className="relative flex-1 group w-full">
                                <i className="fas fa-search absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#0066B3] transition-colors"></i>
                                <input
                                    type="text"
                                    placeholder="Search by name, category, or brand..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className={`w-full pl-12 pr-4 py-3 rounded-2xl outline-none transition-all ${isHealthcare ? 'bg-gray-50 focus:bg-white focus:ring-2 focus:ring-blue-100' : 'bg-white/5 focus:bg-white/10 text-white'
                                        }`}
                                />
                            </div>
                            <div className="flex gap-2 w-full md:w-auto">
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className={`flex-1 md:w-48 px-4 py-3 rounded-2xl outline-none font-medium text-sm ${isHealthcare ? 'bg-gray-50 border text-gray-700' : 'bg-white/5 border border-white/10 text-white'
                                        }`}
                                >
                                    <option value="default">Sort: Default</option>
                                    <option value="price-low">Price: Low to High</option>
                                    <option value="price-high">Price: High to Low</option>
                                    <option value="name">Name: A-Z</option>
                                    <option value="newest">Newest First</option>
                                </select>
                                <div className="flex bg-gray-50 p-1 rounded-2xl border">
                                    <button onClick={() => setViewMode("grid")} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${viewMode === "grid" ? "bg-white shadow-sm text-[#0066B3]" : "text-gray-400 hover:text-gray-600"}`}><i className="fas fa-th-large"></i></button>
                                    <button onClick={() => setViewMode("list")} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${viewMode === "list" ? "bg-white shadow-sm text-[#0066B3]" : "text-gray-400 hover:text-gray-600"}`}><i className="fas fa-list"></i></button>
                                </div>
                            </div>
                        </div>

                        {filteredProducts.length === 0 ? (
                            <div className="py-20 text-center">
                                <div className="w-24 h-24 bg-blue-50 text-[#00A6A6] rounded-3xl flex items-center justify-center mx-auto mb-6 text-4xl shadow-sm">
                                    <i className="fas fa-box-open opacity-30"></i>
                                </div>
                                <h3 className={`text-xl font-bold mb-2 ${isHealthcare ? 'text-gray-900' : 'text-white'}`}>No matching supplies found</h3>
                                <p className="text-gray-500 max-w-xs mx-auto text-sm">Adjust your filters or try a different search term to find what you're looking for.</p>
                                <button onClick={() => { setSelectedCategories([]); setPriceRange(maxPrice); setSearchQuery(""); }} className="mt-8 text-[#0066B3] font-bold text-xs uppercase tracking-widest hover:underline">Clear all filters</button>
                            </div>
                        ) : (
                            <div className={viewMode === "grid" ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" : "flex flex-col gap-4"}>
                                {filteredProducts.map((product) => (
                                    <div
                                        key={product.id}
                                        className={`group rounded-3xl overflow-hidden transition-all duration-400 border hover:shadow-xl ${isHealthcare ? 'bg-white border-gray-100' : 'bg-white/5 border-white/10 shadow-2xl shadow-indigo-500/10'
                                            } ${viewMode === "list" ? "flex flex-row items-center p-4 gap-6" : ""}`}
                                    >
                                        <Link
                                            href={`/store/${slug}/product/${product.slug}`}
                                            className={`relative overflow-hidden block bg-gray-50 ${viewMode === "list" ? "w-40 h-40 rounded-2xl shrink-0" : "h-72"}`}
                                        >
                                            {product.images?.[0]?.url ? (
                                                <img
                                                    src={product.images[0].url}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-5xl opacity-20">📦</div>
                                            )}
                                            {product.isFeatured && (
                                                <div className="absolute top-4 left-4 bg-[#0066B3] text-white text-[10px] font-black tracking-widest px-3 py-1 rounded-lg shadow-lg">
                                                    FEATURED
                                                </div>
                                            )}
                                            {product.stock <= 0 && (
                                                <div className="absolute inset-0 bg-white/60 backdrop-blur-[2px] flex items-center justify-center">
                                                    <span className="bg-red-500 text-white text-[10px] font-black uppercase tracking-wider px-4 py-2 rounded-xl shadow-lg">Out of Stock</span>
                                                </div>
                                            )}
                                        </Link>

                                        <div className={`p-6 ${viewMode === "list" ? "flex-1" : ""}`}>
                                            <div className="flex items-center justify-between mb-4">
                                                <span className="text-[10px] font-black uppercase tracking-widest text-[#00A6A6]">
                                                    {product.brand || "EQUINOX MEDICAL"}
                                                </span>
                                                <div className="flex gap-1 text-teal-400 text-[10px]">
                                                    <i className="fas fa-star"></i>
                                                    <i className="fas fa-star"></i>
                                                    <i className="fas fa-star"></i>
                                                    <i className="fas fa-star"></i>
                                                    <i className="fas fa-star-half-alt"></i>
                                                </div>
                                            </div>
                                            <Link href={`/store/${slug}/product/${product.slug}`}>
                                                <h3 className={`font-bold text-lg mb-2 transition-colors ${isHealthcare ? 'text-gray-900 hover:text-[#0066B3]' : 'text-white hover:text-indigo-400'}`}>
                                                    {product.name}
                                                </h3>
                                            </Link>
                                            <p className={`text-sm mb-6 line-clamp-2 ${isHealthcare ? 'text-gray-500 font-medium' : 'text-gray-400'}`}>
                                                {product.shortDesc || product.description}
                                            </p>
                                            <div className="flex items-center justify-between pt-2">
                                                <span className={`text-2xl font-black ${isHealthcare ? 'text-gray-900' : 'text-white'}`}>
                                                    {formatCurrency(product.price)}
                                                </span>
                                                <button
                                                    onClick={() => addToCart(product.id as any)}
                                                    disabled={product.stock <= 0}
                                                    className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all shadow-lg ${product.stock <= 0 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'text-white hover:scale-110 active:scale-95'
                                                        }`}
                                                    style={product.stock > 0 ? { background: `linear-gradient(135deg, ${colors.primary} 0%, ${colors.teal} 100%)` } : {}}
                                                >
                                                    <i className="fas fa-cart-plus"></i>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </main>

            {/* Notification Toast */}
            <div className="fixed bottom-8 right-8 z-[100] flex flex-col gap-3 pointer-events-none">
                {/* To be implemented with real toast system if needed, but styled for now */}
            </div>

            <style jsx global>{`
                .no-scrollbar::-webkit-scrollbar { display: none; }
                .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                .animate-fade-in { animation: fade-in 0.4s ease-out forwards; }
            `}</style>
        </div>
    );
}
