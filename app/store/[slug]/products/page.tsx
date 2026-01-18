"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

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
    category?: { id: string; name: string };
    images: { url: string; alt?: string; isPrimary?: boolean }[];
}

interface Category {
    id: string;
    name: string;
}

export default function StoreProductsPage() {
    const params = useParams();
    const slug = params.slug as string;

    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [tenant, setTenant] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Filter State
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [maxPrice, setMaxPrice] = useState(10000);
    const [priceRange, setPriceRange] = useState(10000);
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("default");
    const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
    const [inStockOnly, setInStockOnly] = useState(false);

    // Cart State
    const [cart, setCart] = useState<string[]>([]);
    const [wishlist, setWishlist] = useState<string[]>([]);
    const [toast, setToast] = useState<{ message: string; type: string } | null>(null);

    useEffect(() => {
        loadData();
    }, [slug]);

    const loadData = async () => {
        try {
            console.log("🔍 Loading data for store:", slug);

            // Fetch tenant
            const tenantRes = await fetch(`/api/tenants/by-slug/${slug}`);
            console.log("📦 Tenant response status:", tenantRes.status);

            if (!tenantRes.ok) {
                console.error("❌ Failed to fetch tenant");
                return;
            }
            const tenantData = await tenantRes.json();
            console.log("✅ Tenant loaded:", tenantData.tenant?.name, tenantData.tenant?.id);
            setTenant(tenantData.tenant);

            // Fetch products
            const productsUrl = `/api/products?tenantId=${tenantData.tenant.id}`;
            console.log("🛒 Fetching products from:", productsUrl);
            const productsRes = await fetch(productsUrl);
            console.log("📦 Products response status:", productsRes.status);

            if (productsRes.ok) {
                const productsData = await productsRes.json();
                console.log("✅ Products loaded:", productsData.products?.length || 0, "products");
                // API already filters for isActive, no need to filter again
                const allProducts = productsData.products || [];
                setProducts(allProducts);

                // Calculate max price
                if (allProducts.length > 0) {
                    const maxP = Math.max(...allProducts.map((p: Product) => p.price), 1000);
                    setMaxPrice(Math.ceil(maxP / 100) * 100);
                    setPriceRange(Math.ceil(maxP / 100) * 100);
                }
            } else {
                console.error("❌ Failed to fetch products");
            }

            // Fetch categories
            const categoriesRes = await fetch(`/api/categories?tenantId=${tenantData.tenant.id}`);
            if (categoriesRes.ok) {
                const categoriesData = await categoriesRes.json();
                setCategories(categoriesData.categories || []);
            }
        } catch (err) {
            console.error("Error loading store data:", err);
        } finally {
            setLoading(false);
        }
    };

    // Filtered and sorted products
    const filteredProducts = useMemo(() => {
        let result = [...products];

        // Category filter
        if (selectedCategories.length > 0) {
            result = result.filter(p => p.category && selectedCategories.includes(p.category.id));
        }

        // Price filter
        result = result.filter(p => p.price <= priceRange);

        // Stock filter
        if (inStockOnly) {
            result = result.filter(p => p.stock > 0);
        }

        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(p =>
                p.name.toLowerCase().includes(query) ||
                p.description?.toLowerCase().includes(query) ||
                p.category?.name.toLowerCase().includes(query)
            );
        }

        // Sort
        switch (sortBy) {
            case "price-low":
                result.sort((a, b) => a.price - b.price);
                break;
            case "price-high":
                result.sort((a, b) => b.price - a.price);
                break;
            case "name":
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case "newest":
                result.reverse();
                break;
        }

        return result;
    }, [products, selectedCategories, priceRange, inStockOnly, searchQuery, sortBy]);

    const toggleCategory = (categoryId: string) => {
        setSelectedCategories(prev =>
            prev.includes(categoryId)
                ? prev.filter(c => c !== categoryId)
                : [...prev, categoryId]
        );
    };

    const clearFilters = () => {
        setSelectedCategories([]);
        setPriceRange(maxPrice);
        setInStockOnly(false);
        setSearchQuery("");
        setSortBy("default");
    };

    const addToCart = (productId: string) => {
        if (cart.includes(productId)) return;
        setCart([...cart, productId]);
        showToast("Added to cart!", "success");
    };

    const toggleWishlist = (productId: string) => {
        if (wishlist.includes(productId)) {
            setWishlist(wishlist.filter(id => id !== productId));
            showToast("Removed from wishlist", "info");
        } else {
            setWishlist([...wishlist, productId]);
            showToast("Added to wishlist!", "success");
        }
    };

    const showToast = (message: string, type: string) => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3000);
    };

    const getProductImage = (product: Product) => {
        const primary = product.images?.find(img => img.isPrimary) || product.images?.[0];
        return primary?.url || "";
    };

    const formatCurrency = (amount: number) => {
        const symbol = tenant?.currency === "INR" ? "₹" : "$";
        return `${symbol}${amount.toFixed(2)}`;
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] via-[#1a1a2e] to-[#16213e] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-400">Loading products...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#0f0f23] via-[#1a1a2e] to-[#16213e] p-4 md:p-8">
            {/* Header */}
            <header className="max-w-7xl mx-auto mb-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                    <div>
                        <Link href={`/store/${slug}`} className="inline-flex items-center gap-2 text-indigo-400 hover:text-indigo-300 mb-2 text-sm">
                            ← Back to Store
                        </Link>
                        <h1 className="text-3xl md:text-4xl font-bold text-white mb-1">
                            <span className="mr-3">🛍️</span>
                            <span className="bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
                                {tenant?.name || "Store"} Products
                            </span>
                        </h1>
                        <p className="text-gray-400">Discover our premium collection</p>
                    </div>
                    <div className="flex items-center gap-3">
                        <Link
                            href={`/store/${slug}/cart`}
                            className="glass-card rounded-xl px-4 py-2 text-white hover:bg-white/10 transition-colors relative"
                            style={{ background: "rgba(255,255,255,0.05)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.1)" }}
                        >
                            🛒
                            {cart.length > 0 && (
                                <span className="absolute -top-2 -right-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold">
                                    {cart.length}
                                </span>
                            )}
                        </Link>
                        <button className="glass-card rounded-xl px-4 py-2 text-white hover:bg-white/10 transition-colors"
                            style={{ background: "rgba(255,255,255,0.05)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.1)" }}>
                            ❤️
                            {wishlist.length > 0 && (
                                <span className="ml-2 text-sm">{wishlist.length}</span>
                            )}
                        </button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-6">
                {/* Filter Sidebar */}
                <aside
                    className="rounded-2xl p-6 w-full lg:w-72 flex-shrink-0"
                    style={{ background: "rgba(255,255,255,0.03)", backdropFilter: "blur(5px)", border: "1px solid rgba(255,255,255,0.08)" }}
                >
                    <div className="flex items-center justify-between mb-6">
                        <h2 className="text-white font-semibold text-lg">
                            <span className="mr-2 text-indigo-400">🔍</span>Filters
                        </h2>
                        <button onClick={clearFilters} className="text-indigo-400 hover:text-indigo-300 text-sm font-medium">
                            Clear All
                        </button>
                    </div>

                    {/* Categories */}
                    <div className="mb-6">
                        <h3 className="text-gray-300 font-medium mb-3">Categories</h3>
                        <div className="space-y-2">
                            {categories.map(cat => (
                                <button
                                    key={cat.id}
                                    onClick={() => toggleCategory(cat.id)}
                                    className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-all ${selectedCategories.includes(cat.id)
                                        ? "bg-gradient-to-r from-indigo-500 to-purple-600 text-white border-transparent"
                                        : "border-gray-700 text-gray-300 hover:border-indigo-500"
                                        }`}
                                >
                                    {cat.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Price Range */}
                    <div className="mb-6">
                        <h3 className="text-gray-300 font-medium mb-3">Price Range</h3>
                        <input
                            type="range"
                            min="0"
                            max={maxPrice}
                            value={priceRange}
                            onChange={(e) => setPriceRange(Number(e.target.value))}
                            className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                        />
                        <div className="flex justify-between text-sm text-gray-400 mt-2">
                            <span>{formatCurrency(0)}</span>
                            <span className="text-white font-semibold">{formatCurrency(priceRange)}</span>
                        </div>
                    </div>

                    {/* Availability */}
                    <div className="mb-6">
                        <h3 className="text-gray-300 font-medium mb-3">Availability</h3>
                        <button
                            onClick={() => setInStockOnly(!inStockOnly)}
                            className={`w-full text-left px-3 py-2 rounded-lg border text-sm transition-all ${inStockOnly
                                ? "bg-gradient-to-r from-emerald-500 to-green-600 text-white border-transparent"
                                : "border-gray-700 text-gray-300 hover:border-emerald-500"
                                }`}
                        >
                            ✓ In Stock Only
                        </button>
                    </div>

                    {/* Apply Button */}
                    <button
                        onClick={() => showToast("Filters applied!", "success")}
                        className="w-full py-3 rounded-xl text-white font-semibold transition-all hover:translate-y-[-2px] hover:shadow-lg"
                        style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" }}
                    >
                        ✓ Apply Filters
                    </button>
                </aside>

                {/* Products Section */}
                <section className="flex-1">
                    {/* Toolbar */}
                    <div
                        className="rounded-2xl p-4 mb-6"
                        style={{ background: "rgba(255,255,255,0.05)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.1)" }}
                    >
                        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                            {/* Search & Sort */}
                            <div className="flex flex-col sm:flex-row gap-3 flex-1">
                                <div className="relative flex-1">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
                                    <input
                                        type="text"
                                        placeholder="Search products..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="w-full pl-10 pr-4 py-2.5 rounded-xl text-white placeholder-gray-500 outline-none bg-white/5 border border-white/10 focus:border-indigo-500 transition-colors"
                                    />
                                </div>
                                <select
                                    value={sortBy}
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="px-4 py-2.5 rounded-xl text-white outline-none cursor-pointer bg-gray-800 border border-white/10"
                                >
                                    <option value="default">Sort by</option>
                                    <option value="price-low">Price: Low to High</option>
                                    <option value="price-high">Price: High to Low</option>
                                    <option value="name">Name A-Z</option>
                                    <option value="newest">Newest First</option>
                                </select>
                            </div>

                            {/* View Toggle & Results */}
                            <div className="flex items-center gap-3">
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => setViewMode("grid")}
                                        className={`px-3 py-2 rounded-lg text-white transition-all ${viewMode === "grid" ? "bg-gradient-to-r from-indigo-500 to-purple-600" : "bg-white/10 hover:bg-white/20"}`}
                                    >
                                        ▦
                                    </button>
                                    <button
                                        onClick={() => setViewMode("list")}
                                        className={`px-3 py-2 rounded-lg text-white transition-all ${viewMode === "list" ? "bg-gradient-to-r from-indigo-500 to-purple-600" : "bg-white/10 hover:bg-white/20"}`}
                                    >
                                        ☰
                                    </button>
                                </div>
                                <div className="text-gray-400 text-sm">
                                    <span className="text-white font-semibold">{filteredProducts.length}</span> products
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Products Grid/List */}
                    {filteredProducts.length === 0 ? (
                        <div
                            className="rounded-2xl p-12 text-center"
                            style={{ background: "rgba(255,255,255,0.05)", backdropFilter: "blur(10px)", border: "1px solid rgba(255,255,255,0.1)" }}
                        >
                            <div className="text-5xl mb-4 opacity-50">🔍</div>
                            <h3 className="text-xl text-white font-semibold mb-2">No products found</h3>
                            <p className="text-gray-400">Try adjusting your filters or search terms</p>
                        </div>
                    ) : (
                        <div className={viewMode === "grid"
                            ? "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6"
                            : "flex flex-col gap-4"
                        }>
                            {filteredProducts.map((product, index) => (
                                <div
                                    key={product.id}
                                    className={`rounded-2xl overflow-hidden transition-all duration-400 hover:-translate-y-2 hover:scale-[1.02] hover:shadow-[0_25px_50px_rgba(99,102,241,0.3)] ${viewMode === "list" ? "flex flex-row items-center" : ""
                                        }`}
                                    style={{
                                        background: "rgba(255,255,255,0.05)",
                                        backdropFilter: "blur(10px)",
                                        border: "1px solid rgba(255,255,255,0.1)",
                                        animationDelay: `${index * 0.05}s`
                                    }}
                                >
                                    {/* Image */}
                                    <div className={`relative overflow-hidden ${viewMode === "list" ? "w-40 h-40 flex-shrink-0" : ""}`}>
                                        {getProductImage(product) ? (
                                            (getProductImage(product).startsWith("http") || getProductImage(product).startsWith("data:") || getProductImage(product).startsWith("/")) ? (
                                                <img
                                                    src={getProductImage(product)}
                                                    alt={product.name}
                                                    className={`w-full object-cover transition-transform duration-500 hover:scale-110 ${viewMode === "list" ? "h-40" : "h-48"}`}
                                                />
                                            ) : (
                                                <div className={`w-full flex items-center justify-center text-6xl bg-gray-800 ${viewMode === "list" ? "h-40" : "h-48"}`}>
                                                    {getProductImage(product)}
                                                </div>
                                            )
                                        ) : (
                                            <div className={`w-full flex items-center justify-center text-6xl bg-gray-800 opacity-30 ${viewMode === "list" ? "h-40" : "h-48"}`}>
                                                📦
                                            </div>
                                        )}

                                        {/* Tags */}
                                        <div className="absolute top-3 left-3 flex gap-2">
                                            {product.isFeatured && (
                                                <span className="text-[10px] px-2 py-1 rounded-full font-semibold bg-gradient-to-r from-amber-500 to-orange-600 text-white">
                                                    ⭐ Featured
                                                </span>
                                            )}
                                            {product.comparePrice && product.comparePrice > product.price && (
                                                <span className="text-[10px] px-2 py-1 rounded-full font-semibold bg-gradient-to-r from-red-500 to-rose-600 text-white">
                                                    SALE
                                                </span>
                                            )}
                                        </div>

                                        {/* Wishlist Button */}
                                        <button
                                            onClick={() => toggleWishlist(product.id)}
                                            className={`absolute top-3 right-3 w-8 h-8 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center transition-all hover:scale-125 ${wishlist.includes(product.id) ? "text-red-500" : "text-white hover:text-red-400"
                                                }`}
                                        >
                                            ❤️
                                        </button>

                                        {/* Out of Stock Overlay */}
                                        {product.stock <= 0 && (
                                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                                <span className="bg-red-500 text-white px-4 py-1 rounded-full text-sm font-semibold">
                                                    Out of Stock
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Content */}
                                    <div className={`p-5 ${viewMode === "list" ? "flex-1" : ""}`}>
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-indigo-400 text-sm font-medium">
                                                {product.category?.name || "Uncategorized"}
                                            </span>
                                            {product.stock > 0 && product.stock <= 5 && (
                                                <span className="text-amber-400 text-xs">Only {product.stock} left!</span>
                                            )}
                                        </div>

                                        <Link href={`/store/${slug}/product/${product.slug}`}>
                                            <h3 className="text-white font-semibold text-lg mb-2 hover:text-indigo-400 transition-colors cursor-pointer">
                                                {product.name}
                                            </h3>
                                        </Link>

                                        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
                                            {product.description}
                                        </p>

                                        <div className="flex items-center justify-between">
                                            <div>
                                                <span className="text-2xl font-bold text-white">
                                                    {formatCurrency(product.price)}
                                                </span>
                                                {product.comparePrice && product.comparePrice > product.price && (
                                                    <span className="ml-2 text-gray-500 line-through text-sm">
                                                        {formatCurrency(product.comparePrice)}
                                                    </span>
                                                )}
                                            </div>

                                            <button
                                                onClick={() => addToCart(product.id)}
                                                disabled={cart.includes(product.id) || product.stock <= 0}
                                                className={`px-4 py-2 rounded-lg text-white text-sm font-semibold flex items-center gap-2 transition-all hover:-translate-y-0.5 ${cart.includes(product.id)
                                                    ? "bg-gray-600 cursor-not-allowed"
                                                    : product.stock <= 0
                                                        ? "bg-gray-600 cursor-not-allowed"
                                                        : "hover:shadow-[0_10px_30px_rgba(102,126,241,0.4)]"
                                                    }`}
                                                style={!cart.includes(product.id) && product.stock > 0 ? { background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)" } : {}}
                                            >
                                                {cart.includes(product.id) ? "✓ Added" : product.stock <= 0 ? "Sold Out" : "+ Add"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </main>

            {/* Toast Notification */}
            {toast && (
                <div
                    className="fixed bottom-6 right-6 rounded-xl px-6 py-4 text-white flex items-center gap-3 z-50 animate-fade-in"
                    style={{
                        background: "rgba(255,255,255,0.05)",
                        backdropFilter: "blur(10px)",
                        border: "1px solid rgba(255,255,255,0.1)"
                    }}
                >
                    <span className={toast.type === "success" ? "text-green-400" : "text-blue-400"}>
                        {toast.type === "success" ? "✅" : "ℹ️"}
                    </span>
                    <span>{toast.message}</span>
                </div>
            )}

            <style jsx>{`
                @keyframes fade-in {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                    animation: fade-in 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
}
