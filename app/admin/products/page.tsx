"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import ProductQuickViewDrawer from "@/components/admin/ProductQuickViewDrawer";
import ConfirmModal from "@/components/admin/ConfirmModal";
import { showToast } from "@/components/ToastProvider";
import { useTenant } from "@/contexts/TenantContext";

export default function AdminProductsPage() {
    const { selectedTenantId } = useTenant();
    const [products, setProducts] = useState<any[]>([]);
    const [tenant, setTenant] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [filter, setFilter] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedProduct, setSelectedProduct] = useState<any>(null);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [productToDelete, setProductToDelete] = useState<string | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        if (selectedTenantId) {
            loadProducts();
            loadTenant();
        }
    }, [selectedTenantId]); // Reload when tenant changes

    const loadTenant = async () => {
        if (!selectedTenantId) return;

        try {
            const res = await fetch(`/api/tenants/${selectedTenantId}`);
            if (res.ok) {
                const data = await res.json();
                setTenant(data.tenant);
            }
        } catch (err) {
            console.error("Failed to load tenant:", err);
        }
    };

    const loadProducts = async () => {
        if (!selectedTenantId) return;

        try {
            setLoading(true);
            const productsRes = await fetch(`/api/products?tenantId=${selectedTenantId}`);
            if (productsRes.ok) {
                const productsData = await productsRes.json();
                setProducts(productsData.products || []);
            }
        } catch (err) {
            console.error("Failed to load products:", err);
            showToast('error', 'Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    const handleQuickView = (product: any) => {
        setSelectedProduct(product);
        setIsDrawerOpen(true);
    };

    const handleDeleteClick = (productId: string) => {
        setProductToDelete(productId);
        setIsDeleteModalOpen(true);
    };

    const handleDeleteConfirm = async () => {
        if (!productToDelete) return;

        setIsDeleting(true);
        try {
            const res = await fetch(`/api/products/${productToDelete}`, {
                method: 'DELETE',
            });

            if (res.ok) {
                setProducts(products.filter(p => p.id !== productToDelete));
                showToast('success', 'Product deleted successfully');
                setIsDeleteModalOpen(false);
            } else {
                showToast('error', 'Failed to delete product');
            }
        } catch (err) {
            showToast('error', 'Failed to delete product');
        } finally {
            setIsDeleting(false);
            setProductToDelete(null);
        }
    };

    const handleBulkDelete = async () => {
        if (selectedProducts.size === 0) return;

        const toastId = showToast('loading', `Deleting ${selectedProducts.size} products...`);

        try {
            await Promise.all(
                Array.from(selectedProducts).map(id =>
                    fetch(`/api/products/${id}`, { method: 'DELETE' })
                )
            );

            setProducts(products.filter(p => !selectedProducts.has(p.id)));
            setSelectedProducts(new Set());
            showToast('success', `${selectedProducts.size} products deleted successfully`);
        } catch (err) {
            showToast('error', 'Failed to delete some products');
        }
    };

    const toggleProductSelection = (productId: string) => {
        const newSelected = new Set(selectedProducts);
        if (newSelected.has(productId)) {
            newSelected.delete(productId);
        } else {
            newSelected.add(productId);
        }
        setSelectedProducts(newSelected);
    };

    const toggleSelectAll = () => {
        if (selectedProducts.size === filteredProducts.length) {
            setSelectedProducts(new Set());
        } else {
            setSelectedProducts(new Set(filteredProducts.map(p => p.id)));
        }
    };

    const filteredProducts = products
        .filter(p => {
            if (filter === 'ACTIVE') return p.isActive;
            if (filter === 'INACTIVE') return !p.isActive;
            return true;
        })
        .filter(p =>
            searchQuery === '' ||
            p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            p.category?.name.toLowerCase().includes(searchQuery.toLowerCase())
        );

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="w-16 h-16 border-4 border-slate-200 border-t-indigo-600 rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-sm font-700 text-slate-400 uppercase tracking-wider">Loading Products...</p>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="space-y-8">
                {/* Header */}
                <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-card">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                        <div>
                            <h1 className="text-3xl font-800 text-slate-800 mb-2">Products Catalog</h1>
                            <p className="text-sm text-slate-500 font-500">
                                {filteredProducts.length} products {selectedProducts.size > 0 && `• ${selectedProducts.size} selected`}
                            </p>
                        </div>

                        <div className="flex items-center gap-3">
                            {/* Add Product Button */}
                            <Link
                                href="/admin/products/new"
                                className="px-5 py-2.5 gradient-primary text-white font-700 rounded-xl shadow-primary btn-hover text-sm flex items-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Add Product
                            </Link>
                        </div>
                    </div>

                    {/* Search & Filters */}
                    <div className="mt-6 flex flex-col lg:flex-row gap-4">
                        {/* Search */}
                        <div className="flex-1">
                            <div className="relative">
                                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                                <input
                                    type="text"
                                    placeholder="Search products by name or category..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-500 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                />
                            </div>
                        </div>

                        {/* View Mode Toggle */}
                        <div className="flex items-center bg-slate-100 rounded-xl p-1 border border-slate-200">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm' : 'text-slate-400'
                                    }`}
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                                </svg>
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-sm' : 'text-slate-400'
                                    }`}
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </button>
                        </div>

                        {/* Filter */}
                        <div className="flex gap-2">
                            {['ALL', 'ACTIVE', 'INACTIVE'].map((f) => (
                                <button
                                    key={f}
                                    onClick={() => setFilter(f)}
                                    className={`px-4 py-2 rounded-xl font-700 text-xs uppercase tracking-wide transition-all ${filter === f
                                        ? 'bg-indigo-600 text-white shadow-primary'
                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                        }`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Bulk Actions */}
                    {selectedProducts.size > 0 && (
                        <div className="mt-4 p-4 bg-indigo-50 rounded-xl border border-indigo-200 flex items-center justify-between">
                            <p className="text-sm font-700 text-indigo-900">
                                {selectedProducts.size} product{selectedProducts.size > 1 ? 's' : ''} selected
                            </p>
                            <div className="flex gap-2">
                                <button
                                    onClick={handleBulkDelete}
                                    className="px-4 py-2 bg-rose-600 text-white rounded-lg font-700 text-xs hover:bg-rose-700 transition-colors flex items-center gap-2"
                                >
                                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    Delete Selected
                                </button>
                                <button
                                    onClick={() => setSelectedProducts(new Set())}
                                    className="px-4 py-2 bg-white text-slate-700 rounded-lg font-700 text-xs hover:bg-slate-100 transition-colors border border-slate-200"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Products */}
                {filteredProducts.length === 0 ? (
                    <div className="bg-white rounded-2xl p-20 border border-slate-200 text-center">
                        <div className="text-8xl mb-6 opacity-20">📦</div>
                        <h3 className="text-2xl font-800 text-slate-800 mb-2">No Products Found</h3>
                        <p className="text-slate-500 font-500 mb-6">
                            {searchQuery ? 'Try adjusting your search terms.' : 'Start by adding your first product to the catalog.'}
                        </p>
                        {!searchQuery && (
                            <Link
                                href="/admin/products/new"
                                className="inline-flex items-center gap-2 px-6 py-3 gradient-primary text-white font-700 rounded-xl shadow-primary btn-hover"
                            >
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                </svg>
                                Add Your First Product
                            </Link>
                        )}
                    </div>
                ) : viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {filteredProducts.map((product) => {
                            const primaryImage = product.images?.find((img: any) => img.isPrimary) || product.images?.[0];
                            const isSelected = selectedProducts.has(product.id);

                            return (
                                <div key={product.id} className="group bg-white rounded-2xl border border-slate-200 shadow-card card-hover overflow-hidden relative">
                                    {/* Checkbox */}
                                    <div className="absolute top-4 left-4 z-10">
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => toggleProductSelection(product.id)}
                                            className="w-5 h-5 rounded-lg border-2 border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                                        />
                                    </div>

                                    <div className="aspect-square bg-slate-50 relative overflow-hidden cursor-pointer" onClick={() => handleQuickView(product)}>
                                        {primaryImage?.url ? (
                                            primaryImage.url.startsWith('http') ? (
                                                <img
                                                    src={primaryImage.url}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-8xl group-hover:scale-125 transition-transform duration-500">
                                                    {primaryImage.url}
                                                </div>
                                            )
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-8xl opacity-20">
                                                📦
                                            </div>
                                        )}

                                        {/* Quick Actions Overlay */}
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center p-4 gap-2">
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleQuickView(product);
                                                }}
                                                className="px-4 py-2 bg-white text-slate-800 rounded-lg font-700 text-sm hover:bg-slate-100 transition-colors flex items-center gap-1 shadow-lg"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                                Quick View
                                            </button>
                                            <Link
                                                href={`/admin/products/${product.id}/edit`}
                                                onClick={(e) => e.stopPropagation()}
                                                className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-700 text-sm hover:bg-indigo-700 transition-colors flex items-center gap-1 shadow-lg"
                                            >
                                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                                Edit
                                            </Link>
                                        </div>
                                    </div>

                                    <div className="p-6">
                                        <div className="flex items-start justify-between gap-3 mb-3">
                                            <h3 className="font-800 text-slate-800 text-base line-clamp-2 flex-1 cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => handleQuickView(product)}>
                                                {product.name}
                                            </h3>
                                            <span className={`px-2 py-1 rounded-lg text-xs font-700 uppercase ${product.isActive
                                                ? 'bg-emerald-50 text-emerald-600'
                                                : 'bg-slate-100 text-slate-500'
                                                }`}>
                                                {product.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between mb-4">
                                            <div>
                                                <p className="text-xs font-700 text-slate-400 uppercase tracking-wide mb-0.5">Category</p>
                                                <p className="text-sm font-600 text-slate-700">{product.category?.name || 'Uncategorized'}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className="text-xs font-700 text-slate-400 uppercase tracking-wide mb-0.5">Stock</p>
                                                <p className={`text-sm font-800 ${product.stock > 10 ? 'text-emerald-600' : product.stock > 0 ? 'text-amber-600' : 'text-rose-600'
                                                    }`}>
                                                    {product.stock} units
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                            <span className="text-2xl font-800 text-slate-900">${product.price.toFixed(2)}</span>
                                            <button
                                                onClick={() => handleDeleteClick(product.id)}
                                                className="p-2 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                                                title="Delete product"
                                            >
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="space-y-3">
                        {/* Select All Header */}
                        <div className="bg-white rounded-xl p-4 border border-slate-200 flex items-center gap-4">
                            <input
                                type="checkbox"
                                checked={selectedProducts.size === filteredProducts.length && filteredProducts.length > 0}
                                onChange={toggleSelectAll}
                                className="w-5 h-5 rounded-lg border-2 border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                            />
                            <p className="text-sm font-700 text-slate-600">Select All ({filteredProducts.length})</p>
                        </div>

                        {filteredProducts.map((product) => {
                            const primaryImage = product.images?.find((img: any) => img.isPrimary) || product.images?.[0];
                            const isSelected = selectedProducts.has(product.id);

                            return (
                                <div key={product.id} className="bg-white rounded-2xl p-6 border border-slate-200 shadow-card card-hover">
                                    <div className="flex items-center gap-6">
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => toggleProductSelection(product.id)}
                                            className="w-5 h-5 rounded-lg border-2 border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500 cursor-pointer flex-shrink-0"
                                        />

                                        <div className="w-24 h-24 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0 cursor-pointer" onClick={() => handleQuickView(product)}>
                                            {primaryImage?.url ? (
                                                primaryImage.url.startsWith('http') ? (
                                                    <img src={primaryImage.url} alt={product.name} className="w-full h-full object-cover" />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-5xl">{primaryImage.url}</div>
                                                )
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-5xl opacity-20">📦</div>
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1">
                                                    <h3 className="font-800 text-slate-800 text-lg mb-1 cursor-pointer hover:text-indigo-600 transition-colors" onClick={() => handleQuickView(product)}>
                                                        {product.name}
                                                    </h3>
                                                    <p className="text-sm text-slate-500 font-500">{product.category?.name || 'Uncategorized'}</p>
                                                </div>
                                                <span className={`px-3 py-1 rounded-lg text-xs font-700 uppercase ${product.isActive ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'
                                                    }`}>
                                                    {product.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-8">
                                            <div>
                                                <p className="text-xs font-700 text-slate-400 uppercase tracking-wide mb-1">Price</p>
                                                <p className="text-xl font-800 text-slate-900">${product.price.toFixed(2)}</p>
                                            </div>
                                            <div>
                                                <p className="text-xs font-700 text-slate-400 uppercase tracking-wide mb-1">Stock</p>
                                                <p className={`text-lg font-800 ${product.stock > 10 ? 'text-emerald-600' : product.stock > 0 ? 'text-amber-600' : 'text-rose-600'
                                                    }`}>
                                                    {product.stock}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleQuickView(product)}
                                                className="p-2 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                                                title="Quick view"
                                            >
                                                <svg className="w-5 h-5 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                </svg>
                                            </button>
                                            <Link
                                                href={`/admin/products/${product.id}/edit`}
                                                className="p-2 bg-indigo-100 hover:bg-indigo-200 rounded-lg transition-colors"
                                                title="Edit product"
                                            >
                                                <svg className="w-5 h-5 text-indigo-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                            </Link>
                                            <button
                                                onClick={() => handleDeleteClick(product.id)}
                                                className="p-2 bg-rose-100 hover:bg-rose-200 rounded-lg transition-colors"
                                                title="Delete product"
                                            >
                                                <svg className="w-5 h-5 text-rose-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Quick View Drawer */}
            <ProductQuickViewDrawer
                product={selectedProduct}
                tenant={tenant}
                isOpen={isDrawerOpen}
                onClose={() => {
                    setIsDrawerOpen(false);
                    setSelectedProduct(null);
                }}
            />

            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => {
                    setIsDeleteModalOpen(false);
                    setProductToDelete(null);
                }}
                onConfirm={handleDeleteConfirm}
                title="Delete Product?"
                message="Are you sure you want to delete this product? This action cannot be undone."
                confirmText="Delete Product"
                confirmColor="danger"
                isLoading={isDeleting}
            />
        </>
    );
}
