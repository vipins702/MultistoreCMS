"use client";

import React from 'react';
import { BuilderElement } from '@/lib/page-builder/element-library';
import FormRenderer from './FormRenderer';
import { ProductGrid, ProductSlider } from '@/app/store/[slug]/components';
import { QuoteForm } from '@/app/store/[slug]/themes/healthcare';

interface StorefrontElementRendererProps {
    elements: BuilderElement[];
    tenant: any;
    products: any[];
    categories: any[];
    slug: string;
}

export default function StorefrontElementRenderer({ elements, tenant, products, categories, slug }: StorefrontElementRendererProps) {
    return (
        <div className="space-y-0">
            {elements.map((element) => (
                <ElementSwitcher
                    key={element.id}
                    element={element}
                    tenant={tenant}
                    products={products}
                    categories={categories}
                    slug={slug}
                />
            ))}
        </div>
    );
}

function ElementSwitcher({ element, tenant, products, categories, slug }: { element: BuilderElement; tenant: any; products: any[]; categories: any[]; slug: string }) {
    const { type, props, children = [] } = element;

    const renderChildren = () => (
        <StorefrontElementRenderer
            elements={children}
            tenant={tenant}
            products={products}
            categories={categories}
            slug={slug}
        />
    );

    switch (type) {
        case 'section':
            return (
                <section
                    className={props.className}
                    style={{ backgroundColor: props.backgroundColor, backgroundImage: props.backgroundImage ? `url(${props.backgroundImage})` : 'none' }}
                >
                    {renderChildren()}
                </section>
            );

        case 'container':
            return (
                <div className={`mx-auto ${props.className}`} style={{ maxWidth: props.maxWidth === 'full' ? '100%' : props.maxWidth === 'lg' ? '1024px' : '1280px' }}>
                    {renderChildren()}
                </div>
            );

        case 'columns':
            const columnCount = Number(props.columns || 2);
            return (
                <div className={`grid gap-${props.gap || 4} ${props.responsive ? 'grid-cols-1 md:grid-cols-' + columnCount : 'grid-cols-' + columnCount}`}>
                    {/* Note: In a real implementation, children would be assigned to specific columns. 
              For simplicity, we'll just render them in the grid. */}
                    {renderChildren()}
                </div>
            );

        case 'heading':
            const HeadingTag = (props.level || 'h2') as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
            return (
                <HeadingTag className={`font-bold ${props.className || ''}`} style={{ textAlign: props.align as any }}>
                    {props.text}
                </HeadingTag>
            );

        case 'paragraph':
            return (
                <p className={props.className} style={{ textAlign: props.align as any }}>
                    {props.text}
                </p>
            );

        case 'button':
            const buttonClasses = {
                primary: 'bg-indigo-600 text-white hover:bg-indigo-700',
                secondary: 'bg-slate-200 text-slate-800 hover:bg-slate-300',
                outline: 'border-2 border-indigo-600 text-indigo-600 hover:bg-indigo-50',
                ghost: 'text-indigo-600 hover:bg-indigo-50',
            };
            return (
                <a
                    href={props.url}
                    className={`inline-block rounded-lg font-semibold transition-all px-6 py-3 ${buttonClasses[props.variant as keyof typeof buttonClasses] || buttonClasses.primary} ${props.fullWidth ? 'w-full text-center' : ''}`}
                >
                    {props.text}
                </a>
            );

        case 'image':
            // Guard against empty src which causes browser warnings
            if (!props.src) {
                return (
                    <div className={`w-full aspect-video bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 ${props.className || ''}`}>
                        🖼️ Image placeholder
                    </div>
                );
            }
            return (
                <img
                    src={props.src}
                    alt={props.alt || ''}
                    className={`w-full ${props.rounded ? 'rounded-xl' : ''} ${props.className || ''}`}
                    style={{ objectFit: props.objectFit as any }}
                />
            );

        case 'spacer':
            return <div style={{ height: props.height || 48 }} />;

        case 'divider':
            return <hr style={{ borderStyle: props.style, borderColor: props.color }} className="my-4" />;

        case 'form':
            return <FormRenderer element={element} tenantId={tenant.id} />;

        case 'product-grid':
            return <ProductGrid config={props} products={products} slug={slug} />;

        case 'product-slider':
            return <ProductSlider config={props} products={products} slug={slug} />;

        case 'video':
            // Guard against empty src which causes browser warnings
            if (!props.url) {
                return (
                    <div className="aspect-video w-full rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center text-slate-400">
                        🎬 Video placeholder
                    </div>
                );
            }
            return (
                <div className="aspect-video w-full rounded-xl overflow-hidden shadow-2xl">
                    <iframe
                        src={props.url}
                        className="w-full h-full"
                        allow="autoplay; fullscreen; picture-in-picture"
                        allowFullScreen
                    />
                </div>
            );

        default:
            return null;
    }
}
