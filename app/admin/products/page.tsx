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
            <div className="space-y-6">
                {/* Clean Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
                    <div>
                        <h1 className="text-2xl font-800 text-slate-900 tracking-tight">Products</h1>
                        <p className="text-sm text-slate-500 mt-1">Manage your store inventory and digital assets</p>
                    </div>
                    <Link
                        href="/admin/products/new"
                        className="inline-flex items-center justify-center px-6 py-3 bg-indigo-600 text-white font-600 rounded-xl hover:bg-indigo-700 transition-all shadow-sm active:scale-95"
                    >
                        + Create Product
                    </Link>
                </div>

                {/* Search & Filters */}
                <div className="flex flex-col lg:flex-row gap-4">
                    <div className="flex-1 relative">
                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition-all text-slate-900 shadow-sm"
                        />
                    </div>

                    <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                        {['grid', 'list'].map((mode) => (
                            <button
                                key={mode}
                                onClick={() => setViewMode(mode as any)}
                                className={`px-4 py-2 rounded-lg text-xs font-600 capitalize transition-all ${viewMode === mode
                                    ? 'bg-slate-900 text-white shadow-md'
                                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                                    }`}
                            >
                                {mode}
                            </button>
                        ))}
                    </div>

                    <div className="flex items-center gap-2 bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
                        {['ALL', 'ACTIVE', 'INACTIVE'].map((f) => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-lg text-xs font-600 transition-all ${filter === f
                                    ? 'bg-indigo-600 text-white shadow-md'
                                    : 'text-slate-500 hover:text-slate-900 hover:bg-slate-50'
                                    }`}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Bulk Actions */}
                {selectedProducts.size > 0 && (
                    <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-md flex items-center justify-between animate-in slide-in-from-top-2 duration-300">
                        <div className="flex items-center gap-3">
                            <div className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-lg text-xs font-700">
                                {selectedProducts.size} Selected
                            </div>
                            <p className="text-sm text-slate-600">Actions for selected items</p>
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={handleBulkDelete}
                                className="px-4 py-2 bg-rose-50 text-rose-600 text-xs font-700 rounded-lg hover:bg-rose-100 transition-all"
                            >
                                Delete Selection
                            </button>
                            <button
                                onClick={() => setSelectedProducts(new Set())}
                                className="px-4 py-2 text-slate-500 text-xs font-600 hover:bg-slate-50 rounded-lg transition-all"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {/* Products Display */}
                {filteredProducts.length === 0 ? (
                    <div className="bg-white rounded-2xl p-20 border border-slate-200 text-center shadow-sm">
                        <div className="text-6xl mb-6 grayscale opacity-20">📦</div>
                        <h3 className="text-xl font-800 text-slate-900 mb-2">No products found</h3>
                        <p className="text-slate-500 mb-8 max-w-sm mx-auto">
                            {searchQuery ? 'Try adjusting your search or filters to find what you are looking for.' : 'Get started by creating your first product.'}
                        </p>
                        {!searchQuery && (
                            <Link
                                href="/admin/products/new"
                                className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-600 rounded-xl hover:bg-indigo-700 transition-all shadow-md"
                            >
                                + Create Product
                            </Link>
                        )}
                    </div>
                ) : viewMode === 'grid' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredProducts.map((product) => {
                            const primaryImage = product.images?.find((img: any) => img.isPrimary) || product.images?.[0];
                            const isSelected = selectedProducts.has(product.id);

                            return (
                                <div key={product.id} className="group bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all duration-300">
                                    <div className="aspect-square relative bg-slate-100 overflow-hidden">
                                        {primaryImage?.url ? (
                                            <img
                                                src={primaryImage.url}
                                                alt={product.name}
                                                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = '/placeholder-product.png';
                                                }}
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">📦</div>
                                        )}

                                        <div className="absolute top-3 left-3">
                                            <input
                                                type="checkbox"
                                                checked={isSelected}
                                                onChange={() => toggleProductSelection(product.id)}
                                                className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer shadow-sm"
                                            />
                                        </div>

                                        <div className="absolute top-3 right-3">
                                            <span className={`px-2 py-1 rounded-md text-[10px] font-700 uppercase tracking-wider ${product.isActive
                                                ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                                                : 'bg-slate-200 text-slate-600'}`}>
                                                {product.isActive ? 'Active' : 'Inactive'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="p-5">
                                        <div className="flex justify-between items-start mb-1">
                                            <h3 className="font-700 text-slate-900 group-hover:text-indigo-600 transition-colors cursor-pointer line-clamp-1" onClick={() => handleQuickView(product)}>
                                                {product.name}
                                            </h3>
                                            <span className="font-800 text-slate-900">
                                                ₹{product.price.toLocaleString()}
                                            </span>
                                        </div>
                                        <p className="text-xs text-slate-500 mb-4">{product.category?.name || 'Uncategorized'}</p>

                                        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                                            <div className="flex items-center gap-1.5">
                                                <div className={`w-1.5 h-1.5 rounded-full ${product.stock > 10 ? 'bg-emerald-500' : product.stock > 0 ? 'bg-amber-500' : 'bg-rose-500'}`} />
                                                <span className="text-xs font-600 text-slate-600">{product.stock} In Stock</span>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleQuickView(product)}
                                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-all"
                                                    title="Quick view"
                                                >
                                                    <span className="text-lg">👁️</span>
                                                </button>
                                                <Link
                                                    href={`/admin/products/${product.id}/edit`}
                                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-all"
                                                    title="Edit"
                                                >
                                                    <span className="text-lg">✏️</span>
                                                </Link>
                                                <button
                                                    onClick={() => handleDeleteClick(product.id)}
                                                    className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-all"
                                                    title="Delete"
                                                >
                                                    <span className="text-lg">🗑️</span>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                        <table className="w-full border-collapse text-left">
                            <thead className="bg-slate-50 text-slate-500 text-xs font-700 uppercase tracking-wider border-b border-slate-200">
                                <tr>
                                    <th className="px-6 py-4 w-10">
                                        <input
                                            type="checkbox"
                                            checked={selectedProducts.size === filteredProducts.length && filteredProducts.length > 0}
                                            onChange={toggleSelectAll}
                                            className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                    </th>
                                    <th className="px-6 py-4">Product</th>
                                    <th className="px-6 py-4">Category</th>
                                    <th className="px-6 py-4">Price</th>
                                    <th className="px-6 py-4">Stock</th>
                                    <th className="px-6 py-4">Status</th>
                                    <th className="px-6 py-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {filteredProducts.map((product) => {
                                    const primaryImage = product.images?.find((img: any) => img.isPrimary) || product.images?.[0];
                                    const isSelected = selectedProducts.has(product.id);

                                    return (
                                        <tr key={product.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-6 py-4">
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={() => toggleProductSelection(product.id)}
                                                    className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                                />
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden flex-shrink-0">
                                                        {primaryImage?.url ? (
                                                            <img src={primaryImage.url} alt="" className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-xs opacity-30">📦</div>
                                                        )}
                                                    </div>
                                                    <span className="font-600 text-slate-900 line-clamp-1">{product.name}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-slate-500">{product.category?.name || '-'}</td>
                                            <td className="px-6 py-4 text-sm font-700 text-slate-900">₹{product.price.toLocaleString()}</td>
                                            <td className="px-6 py-4">
                                                <span className={`text-sm font-600 ${product.stock > 10 ? 'text-emerald-600' : product.stock > 0 ? 'text-amber-600' : 'text-rose-600'}`}>
                                                    {product.stock}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-700 uppercase tracking-wider ${product.isActive
                                                    ? 'bg-emerald-100 text-emerald-700'
                                                    : 'bg-slate-100 text-slate-500'}`}>
                                                    {product.isActive ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-1">
                                                    <button onClick={() => handleQuickView(product)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all">
                                                        <span>👁️</span>
                                                    </button>
                                                    <Link href={`/admin/products/${product.id}/edit`} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all">
                                                        <span>✏️</span>
                                                    </Link>
                                                    <button onClick={() => handleDeleteClick(product.id)} className="p-2 text-slate-400 hover:text-rose-600 hover:bg-white rounded-lg transition-all">
                                                        <span>🗑️</span>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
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
