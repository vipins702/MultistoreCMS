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
                {/* Premium Header & Intelligence Layer */}
                <div className="relative overflow-hidden rounded-[2.5rem] border border-[var(--admin-border)] bg-[var(--admin-bg-surface)] shadow-2xl p-10">
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--admin-primary)]/5 via-transparent to-transparent opacity-50" />
                    <div className="relative flex flex-col lg:flex-row items-center justify-between gap-10">
                        <div className="flex items-center gap-8">
                            <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-[var(--admin-primary)] to-[var(--admin-primary)]/60 flex items-center justify-center text-white text-4xl shadow-2xl rotate-3">
                                💎
                            </div>
                            <div>
                                <h1 className="text-4xl font-black text-[var(--admin-text-primary)] tracking-tight uppercase italic leading-none mb-3">
                                    Inventory <span className="text-[var(--admin-text-muted)] font-400 opacity-50">Matrix</span>
                                </h1>
                                <div className="flex items-center gap-3">
                                    <span className="px-4 py-1.5 bg-emerald-500/10 text-emerald-500 rounded-full text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">
                                        {filteredProducts.length} Neural Assets ACTIVE
                                    </span>
                                </div>
                            </div>
                        </div>

                        <Link
                            href="/admin/products/new"
                            className="group relative px-10 py-5 bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] font-black rounded-2xl shadow-2xl transition-all hover:scale-105 active:scale-95 text-xs tracking-[0.2em] uppercase overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                            <span className="relative">+ Manifest New Asset</span>
                        </Link>
                    </div>
                </div>

                {/* Search & Filters Bar */}
                <div className="flex flex-col lg:flex-row gap-6">
                    {/* Digital Search Matrix */}
                    <div className="flex-1 relative group">
                        <span className="absolute left-6 top-1/2 -translate-y-1/2 text-xl text-[var(--admin-text-muted)] group-focus-within:text-[var(--admin-primary)] transition-colors">🔍</span>
                        <input
                            type="text"
                            placeholder="Initialize asset search..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-16 pr-8 py-5 bg-[var(--admin-bg-surface)] border-2 border-[var(--admin-border)] rounded-[2rem] focus:border-[var(--admin-primary)] focus:outline-none transition-all font-800 text-[var(--admin-text-primary)] text-xs uppercase tracking-widest shadow-sm"
                        />
                    </div>

                    {/* Matrix View Toggle */}
                    <div className="flex items-center bg-[var(--admin-bg-surface)] border-2 border-[var(--admin-border)] rounded-[2rem] p-1.5 shadow-sm">
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`px-6 py-3 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest transition-all ${viewMode === 'grid'
                                ? 'bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] shadow-lg'
                                : 'text-[var(--admin-text-muted)] hover:text-[var(--admin-text-primary)]'
                                }`}
                        >
                            Grid
                        </button>
                        <button
                            onClick={() => setViewMode('list')}
                            className={`px-6 py-3 rounded-[1.5rem] font-black text-[10px] uppercase tracking-widest transition-all ${viewMode === 'list'
                                ? 'bg-[var(--admin-text-primary)] text-[var(--admin-bg-surface)] shadow-lg'
                                : 'text-[var(--admin-text-muted)] hover:text-[var(--admin-text-primary)]'
                                }`}
                        >
                            List
                        </button>
                    </div>

                    {/* Phase Filters */}
                    <div className="flex gap-2">
                        {['ALL', 'ACTIVE', 'INACTIVE'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-8 py-5 rounded-[2rem] font-black text-[10px] uppercase tracking-widest transition-all border-2 ${filter === f
                                    ? 'bg-[var(--admin-primary)] border-[var(--admin-primary)] text-white shadow-xl shadow-[var(--admin-primary)]/20 scale-105'
                                    : 'bg-[var(--admin-bg-surface)] text-[var(--admin-text-muted)] border-[var(--admin-border)] hover:border-[var(--admin-text-primary)] hover:text-[var(--admin-text-primary)]'
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Bulk Actions */}
                {selectedProducts.size > 0 && (
                    <div className="p-6 bg-gradient-to-r from-[var(--accent-primary)]/10 to-[var(--accent-secondary)]/10 border border-[var(--accent-primary)]/20 rounded-2xl flex items-center justify-between backdrop-blur-sm">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[var(--accent-primary)] flex items-center justify-center text-white font-black text-lg shadow-lg">
                                {selectedProducts.size}
                            </div>
                            <p className="text-[var(--text-primary)] font-bold">
                                product{selectedProducts.size > 1 ? 's' : ''} selected
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={handleBulkDelete}
                                className="px-5 py-3 bg-[var(--accent-danger)] text-white rounded-xl font-bold text-sm hover:shadow-lg hover:shadow-[var(--accent-danger)]/30 transition-all flex items-center gap-2"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                                Delete Selected
                            </button>
                            <button
                                onClick={() => setSelectedProducts(new Set())}
                                className="px-5 py-3 bg-[var(--bg-secondary)] text-[var(--text-secondary)] rounded-xl font-bold text-sm border border-[var(--border-light)] hover:bg-[var(--bg-tertiary)] transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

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
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
                        {filteredProducts.map((product) => {
                            const primaryImage = product.images?.find((img: any) => img.isPrimary) || product.images?.[0];
                            const isSelected = selectedProducts.has(product.id);

                            return (
                                <div key={product.id} className="group relative bg-[var(--admin-bg-surface)] rounded-[2.5rem] border border-[var(--admin-border)] overflow-hidden transition-all duration-500 hover:shadow-2xl hover:shadow-[var(--admin-primary)]/10 hover:-translate-y-2">
                                    {/* Selection Protocol */}
                                    <div className="absolute top-6 left-6 z-10">
                                        <input
                                            type="checkbox"
                                            checked={isSelected}
                                            onChange={() => toggleProductSelection(product.id)}
                                            className="w-6 h-6 rounded-xl border-2 border-[var(--admin-border)] bg-[var(--admin-bg-surface)] text-[var(--admin-primary)] transition-all cursor-pointer accent-[var(--admin-primary)]"
                                        />
                                    </div>

                                    {/* Asset Visual Layer */}
                                    <div className="aspect-square relative overflow-hidden bg-[var(--admin-border)]/20 cursor-pointer" onClick={() => handleQuickView(product)}>
                                        {primaryImage?.url ? (
                                            (primaryImage.url.startsWith('http') || primaryImage.url.startsWith('data:') || primaryImage.url.startsWith('/')) ? (
                                                <img
                                                    src={primaryImage.url}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = '/inventory-placeholder.png';
                                                    }}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-8xl group-hover:scale-125 transition-transform duration-700">
                                                    {primaryImage.url}
                                                </div>
                                            )
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-9xl opacity-10 grayscale group-hover:scale-110 transition-transform duration-700">
                                                📦
                                            </div>
                                        )}

                                        {/* Status Badges */}
                                        <div className="absolute top-6 right-6">
                                            <span className={`px-4 py-1.5 rounded-xl text-[10px] font-900 uppercase tracking-widest border-2 backdrop-blur-md ${product.isActive
                                                ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                                                : 'bg-[var(--admin-border)]/30 text-[var(--admin-text-muted)] border-[var(--admin-border)]/50'
                                                }`}>
                                                {product.isActive ? 'Operation Active' : 'Offline'}
                                            </span>
                                        </div>

                                        <div className="absolute inset-0 bg-gradient-to-t from-[var(--admin-bg-surface)] via-transparent to-transparent opacity-0 group-hover:opacity-60 transition-opacity duration-300" />
                                    </div>

                                    {/* Intelligence Payload */}
                                    <div className="p-8">
                                        <h3 className="font-900 text-[var(--admin-text-primary)] text-xl mb-6 uppercase italic tracking-tighter group-hover:text-[var(--admin-primary)] transition-colors line-clamp-1 cursor-pointer" onClick={() => handleQuickView(product)}>
                                            {product.name}
                                        </h3>

                                        <div className="grid grid-cols-2 gap-4 mb-8">
                                            <div className="p-4 bg-[var(--admin-border)]/10 rounded-2xl border border-[var(--admin-border)]/30">
                                                <p className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-1">Catalog</p>
                                                <p className="text-xs font-black text-[var(--admin-text-primary)] uppercase italic truncate">{product.category?.name || 'Null Sec'}</p>
                                            </div>
                                            <div className="p-4 bg-[var(--admin-border)]/10 rounded-2xl border border-[var(--admin-border)]/30 text-right">
                                                <p className="text-[9px] font-900 text-[var(--admin-text-muted)] uppercase tracking-widest mb-1">Stock Level</p>
                                                <p className={`text-xs font-black uppercase ${product.stock > 10 ? 'text-emerald-500' : product.stock > 0 ? 'text-amber-500' : 'text-rose-500'}`}>
                                                    {product.stock} Units
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between pt-6 border-t border-[var(--admin-border)]/50">
                                            <span className="text-3xl font-black text-[var(--admin-text-primary)] tracking-tighter italic">₹{product.price.toLocaleString()}</span>
                                            <div className="flex gap-2">
                                                <Link
                                                    href={`/admin/products/${product.id}/edit`}
                                                    className="w-12 h-12 flex items-center justify-center bg-[var(--admin-border)]/20 text-[var(--admin-text-primary)] rounded-xl hover:bg-[var(--admin-primary)] hover:text-white transition-all duration-300 border border-[var(--admin-border)]"
                                                >
                                                    ⚙️
                                                </Link>
                                                <button
                                                    onClick={() => handleDeleteClick(product.id)}
                                                    className="w-12 h-12 flex items-center justify-center bg-rose-500/5 text-rose-500 rounded-xl hover:bg-rose-500 hover:text-white transition-all duration-300 border border-rose-500/10"
                                                >
                                                    🗑️
                                                </button>
                                            </div>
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
                                                (primaryImage.url.startsWith('http') || primaryImage.url.startsWith('data:') || primaryImage.url.startsWith('/')) ? (
                                                    <img
                                                        src={primaryImage.url}
                                                        alt={product.name}
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src = '/placeholder-product.png';
                                                        }}
                                                    />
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
                }
                }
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
