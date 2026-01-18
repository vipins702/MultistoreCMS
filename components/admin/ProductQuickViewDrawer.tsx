"use client";

import { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import Link from 'next/link';

interface ProductDrawerProps {
    product: any;
    tenant?: any;
    isOpen: boolean;
    onClose: () => void;
}

export default function ProductQuickViewDrawer({ product, tenant, isOpen, onClose }: ProductDrawerProps) {
    const [selectedImage, setSelectedImage] = useState(0);

    if (!product) return null;

    const primaryImage = product.images?.find((img: any) => img.isPrimary) || product.images?.[0];

    return (
        <Transition.Root show={isOpen} as={Fragment}>
            <Dialog as="div" className="relative z-50" onClose={onClose}>
                {/* Backdrop */}
                <Transition.Child
                    as={Fragment}
                    enter="ease-in-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in-out duration-300"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-hidden">
                    <div className="absolute inset-0 overflow-hidden">
                        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
                            <Transition.Child
                                as={Fragment}
                                enter="transform transition ease-in-out duration-300"
                                enterFrom="translate-x-full"
                                enterTo="translate-x-0"
                                leave="transform transition ease-in-out duration-300"
                                leaveFrom="translate-x-0"
                                leaveTo="translate-x-full"
                            >
                                <Dialog.Panel className="pointer-events-auto w-screen max-w-2xl">
                                    <div className="flex h-full flex-col bg-white shadow-2xl">
                                        {/* Header */}
                                        <div className="glass border-b border-slate-200 px-8 py-6">
                                            <div className="flex items-center justify-between">
                                                <Dialog.Title className="text-2xl font-800 text-slate-800">
                                                    Product Preview
                                                </Dialog.Title>
                                                <button
                                                    type="button"
                                                    className="rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 transition-colors"
                                                    onClick={onClose}
                                                >
                                                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                    </svg>
                                                </button>
                                            </div>
                                        </div>

                                        {/* Content */}
                                        <div className="flex-1 overflow-y-auto p-8 space-y-8">
                                            {/* Image Gallery */}
                                            <div className="space-y-4">
                                                <div className="aspect-square bg-slate-50 rounded-2xl overflow-hidden border border-slate-200">
                                                    {product.images?.[selectedImage]?.url ? (
                                                        (product.images[selectedImage].url.startsWith('http') ||
                                                            product.images[selectedImage].url.startsWith('data:') ||
                                                            product.images[selectedImage].url.startsWith('/')) ? (
                                                            <img
                                                                src={product.images[selectedImage].url}
                                                                alt={product.name}
                                                                className="w-full h-full object-cover"
                                                                onError={(e) => {
                                                                    (e.target as HTMLImageElement).style.display = 'none';
                                                                }}
                                                            />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center text-8xl">
                                                                {product.images[selectedImage].url}
                                                            </div>
                                                        )
                                                    ) : (
                                                        <div className="w-full h-full flex items-center justify-center text-8xl opacity-20">
                                                            📦
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Thumbnails */}
                                                {product.images?.length > 1 && (
                                                    <div className="grid grid-cols-5 gap-2">
                                                        {product.images.map((image: any, idx: number) => (
                                                            <button
                                                                key={idx}
                                                                onClick={() => setSelectedImage(idx)}
                                                                className={`aspect-square rounded-lg overflow-hidden transition-all ${selectedImage === idx
                                                                    ? 'ring-4 ring-indigo-600'
                                                                    : 'ring-2 ring-slate-200 hover:ring-slate-300'
                                                                    }`}
                                                            >
                                                                {(image.url.startsWith('http') || image.url.startsWith('data:') || image.url.startsWith('/')) ? (
                                                                    <img src={image.url} alt="" className="w-full h-full object-cover" />
                                                                ) : (
                                                                    <div className="w-full h-full bg-slate-50 flex items-center justify-center text-2xl">
                                                                        {image.url}
                                                                    </div>
                                                                )}
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Product Details */}
                                            <div className="space-y-6">
                                                <div>
                                                    <h3 className="text-3xl font-800 text-slate-800 mb-2">{product.name}</h3>
                                                    <p className="text-sm text-slate-500 font-500">
                                                        {product.category?.name || 'Uncategorized'}
                                                    </p>
                                                </div>

                                                {/* Price & Status */}
                                                <div className="flex items-center justify-between p-6 bg-slate-50 rounded-2xl">
                                                    <div>
                                                        <p className="text-xs font-700 text-slate-400 uppercase tracking-wider mb-1">Price</p>
                                                        <div className="flex items-center gap-3">
                                                            <p className="text-3xl font-800 text-slate-900">${product.price.toFixed(2)}</p>
                                                            {product.comparePrice && (
                                                                <p className="text-lg text-slate-400 line-through font-600">
                                                                    ${product.comparePrice.toFixed(2)}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-xs font-700 text-slate-400 uppercase tracking-wider mb-1">Stock</p>
                                                        <p className={`text-2xl font-800 ${product.stock > 10 ? 'text-emerald-600' : product.stock > 0 ? 'text-amber-600' : 'text-rose-600'
                                                            }`}>
                                                            {product.stock} units
                                                        </p>
                                                    </div>
                                                </div>

                                                {/* Status Badge */}
                                                <div className="flex items-center gap-3">
                                                    <span className={`px-4 py-2 rounded-xl text-xs font-700 uppercase ${product.isActive
                                                        ? 'bg-emerald-50 text-emerald-600 border border-emerald-200'
                                                        : 'bg-slate-100 text-slate-500 border border-slate-200'
                                                        }`}>
                                                        {product.isActive ? '✓ Active' : '○ Inactive'}
                                                    </span>
                                                    {product.isFeatured && (
                                                        <span className="px-4 py-2 rounded-xl text-xs font-700 uppercase bg-purple-50 text-purple-600 border border-purple-200">
                                                            ⭐ Featured
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Description */}
                                                {product.description && (
                                                    <div>
                                                        <p className="text-xs font-700 text-slate-400 uppercase tracking-wider mb-2">Description</p>
                                                        <p className="text-slate-700 font-500 leading-relaxed">
                                                            {product.description}
                                                        </p>
                                                    </div>
                                                )}

                                                {/* SKU */}
                                                {product.sku && (
                                                    <div className="p-4 bg-slate-50 rounded-xl">
                                                        <p className="text-xs font-700 text-slate-400 uppercase tracking-wider mb-1">SKU</p>
                                                        <p className="text-sm font-600 text-slate-700 font-mono">{product.sku}</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Footer Actions */}
                                        <div className="border-t border-slate-200 px-8 py-6 space-y-3">
                                            <Link
                                                href={`/admin/products/${product.id}/edit`}
                                                className="block w-full py-3 gradient-primary text-white font-700 rounded-xl text-center shadow-primary btn-hover"
                                                onClick={onClose}
                                            >
                                                Edit Product
                                            </Link>
                                            {tenant && (
                                                <a
                                                    href={`/store/${tenant.slug}/product/${product.slug}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="block w-full py-3 bg-slate-100 text-slate-700 font-700 rounded-xl text-center hover:bg-slate-200 transition-colors"
                                                >
                                                    View on Storefront ↗
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </Dialog.Panel>
                            </Transition.Child>
                        </div>
                    </div>
                </div>
            </Dialog>
        </Transition.Root>
    );
}
