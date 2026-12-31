"use client";

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import StorefrontElementRenderer from '@/components/storefront/StorefrontElementRenderer';
import { BUILTIN_THEMES } from '@/lib/builtin-theme-configs';

// A reusable premium fade-in wrapper for theme sections
function AnimatedSection({ children, index }: { children: React.ReactNode, index: number }) {
    // We do not animate headers/footers aggressively to prevent layout shift
    if (index === 0) return <>{children}</>;
    
    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
            {children}
        </motion.div>
    );
}

// Dynamically imported components
const AnnouncementBar = dynamic(() => import('./components').then(mod => mod.AnnouncementBar));
const Header = dynamic(() => import('./components').then(mod => mod.Header));
const HeroSlider = dynamic(() => import('./components').then(mod => mod.HeroSlider));
const CategoryStrip = dynamic(() => import('./components').then(mod => mod.CategoryStrip));
const ProductGrid = dynamic(() => import('./components').then(mod => mod.ProductGrid));
const ProductSlider = dynamic(() => import('./components').then(mod => mod.ProductSlider));
const PromoBanner = dynamic(() => import('./components').then(mod => mod.PromoBanner));
const Features = dynamic(() => import('./components').then(mod => mod.Features));
const SocialFeed = dynamic(() => import('./components').then(mod => mod.SocialFeed));
const Newsletter = dynamic(() => import('./components').then(mod => mod.Newsletter));
const Footer = dynamic(() => import('./components').then(mod => mod.Footer));

// Dynamically imported Healthcare Theme Components
const TopInfoBar = dynamic(() => import('./themes/healthcare').then(mod => mod.TopInfoBar));
const HealthcareHeader = dynamic(() => import('./themes/healthcare').then(mod => mod.HealthcareHeader));
const HealthcareHero = dynamic(() => import('./themes/healthcare').then(mod => mod.HealthcareHero));
const TrustStrip = dynamic(() => import('./themes/healthcare').then(mod => mod.TrustStrip));
const HealthcareCategoryCards = dynamic(() => import('./themes/healthcare').then(mod => mod.HealthcareCategoryCards));
const HealthcareProductGrid = dynamic(() => import('./themes/healthcare').then(mod => mod.HealthcareProductGrid));
const WhyChooseUs = dynamic(() => import('./themes/healthcare').then(mod => mod.WhyChooseUs));
const ComplianceSection = dynamic(() => import('./themes/healthcare').then(mod => mod.ComplianceSection));
const GlobalExportSection = dynamic(() => import('./themes/healthcare').then(mod => mod.GlobalExportSection));
const QuoteForm = dynamic(() => import('./themes/healthcare').then(mod => mod.QuoteForm));
const HealthcareTestimonials = dynamic(() => import('./themes/healthcare').then(mod => mod.HealthcareTestimonials));
const HealthcareFooter = dynamic(() => import('./themes/healthcare').then(mod => mod.HealthcareFooter));

const CakeScrollytelling = dynamic(() => import('./themes/scrollytelling/CakeScrollytelling'));

// Niche themes for Instagram sellers (Bakery, Jewellery)
const NicheHeader = dynamic(() => import('./themes/niche').then(mod => mod.NicheHeader));
const NicheHero = dynamic(() => import('./themes/niche').then(mod => mod.NicheHero));
const NicheCategories = dynamic(() => import('./themes/niche').then(mod => mod.NicheCategories));
const NicheProducts = dynamic(() => import('./themes/niche').then(mod => mod.NicheProducts));
const NichePromises = dynamic(() => import('./themes/niche').then(mod => mod.NichePromises));
const NicheOrderSteps = dynamic(() => import('./themes/niche').then(mod => mod.NicheOrderSteps));
const NicheAbout = dynamic(() => import('./themes/niche').then(mod => mod.NicheAbout));
const NicheFooter = dynamic(() => import('./themes/niche').then(mod => mod.NicheFooter));

export function DynamicSectionRenderer({ section, tenant, products, categories, slug, navigationMenus = [] }: any) {
    if (!section.enabled) return null;

    switch (section.type) {
        // ============ LUXE Theme Sections ============
        case 'announcement':
            return <AnnouncementBar key={section.id} config={section.settings} />;

        case 'header':
            const headerMenu = navigationMenus.find((m: any) => m.handle === (section.settings.menuHandle || 'header-main'));
            return <Header key={section.id} config={section.settings} tenant={tenant} slug={slug} menu={headerMenu} />;

        case 'hero':
            return <HeroSlider key={section.id} config={section.settings} />;

        case 'categories':
            return <CategoryStrip key={section.id} config={section.settings} categories={categories} slug={slug} />;

        case 'products':
            if (section.settings.layout === 'grid') {
                return <ProductGrid key={section.id} config={section.settings} products={products} slug={slug} />;
            } else if (section.settings.layout === 'slider') {
                return <ProductSlider key={section.id} config={section.settings} products={products} slug={slug} />;
            }
            return null;

        case 'banner':
            return <PromoBanner key={section.id} config={section.settings} />;

        case 'features':
            return <Features key={section.id} config={section.settings} />;

        case 'social':
            return <SocialFeed key={section.id} config={section.settings} />;

        case 'newsletter':
            return <Newsletter key={section.id} config={section.settings} />;

        case 'footer':
            return <Footer key={section.id} config={section.settings} tenant={tenant} />;

        // ============ Healthcare Theme Sections ============
        case 'top-bar':
            return <TopInfoBar key={section.id} config={section.settings} />;

        case 'healthcare-header':
            const hHeaderMenu = navigationMenus.find((m: any) => m.handle === (section.settings.menuHandle || 'header-main'));
            return <HealthcareHeader key={section.id} config={section.settings} tenant={tenant} slug={slug} menu={hHeaderMenu} />;

        case 'hero-banner':
            return <HealthcareHero key={section.id} config={section.settings} />;

        case 'trust-strip':
            return <TrustStrip key={section.id} config={section.settings} />;

        case 'category-cards':
            return <HealthcareCategoryCards key={section.id} config={section.settings} categories={categories} slug={slug} />;

        case 'healthcare-products':
            return <HealthcareProductGrid key={section.id} config={section.settings} products={products} slug={slug} />;

        case 'why-choose-us':
            return <WhyChooseUs key={section.id} config={section.settings} />;

        case 'compliance':
            return <ComplianceSection key={section.id} config={section.settings} />;

        case 'global-export':
            return <GlobalExportSection key={section.id} config={section.settings} />;

        case 'quote-form':
            return <QuoteForm key={section.id} config={section.settings} tenant={tenant} />;

        case 'testimonials':
            return <HealthcareTestimonials key={section.id} config={section.settings} />;

        case 'healthcare-footer':
            const hFooterMenu = navigationMenus.find((m: any) => m.handle === (section.settings.menuHandle || 'footer-main'));
            return <HealthcareFooter key={section.id} config={section.settings} tenant={tenant} menu={hFooterMenu} />;

        // ============ Niche Theme Sections (Bakery, Jewellery) ============
        case 'niche-header':
            return <NicheHeader key={section.id} settings={section.settings} tenant={tenant} slug={slug} />;

        case 'niche-hero':
            return <NicheHero key={section.id} settings={section.settings} tenant={tenant} products={products} slug={slug} />;

        case 'niche-categories':
            return <NicheCategories key={section.id} settings={section.settings} categories={categories} slug={slug} />;

        case 'niche-products':
            return <NicheProducts key={section.id} settings={section.settings} products={products} categories={categories} slug={slug} />;

        case 'niche-promises':
            return <NichePromises key={section.id} settings={section.settings} />;

        case 'niche-order-steps':
            return <NicheOrderSteps key={section.id} settings={section.settings} tenant={tenant} />;

        case 'niche-about':
            return <NicheAbout key={section.id} settings={section.settings} />;

        case 'niche-footer':
            return <NicheFooter key={section.id} settings={section.settings} tenant={tenant} slug={slug} />;

        default:
            console.warn(`Unknown section type: ${section.type}`);
            return null;
    }
}


interface ThemeRendererProps {
    tenant: any;
    theme: any;
    products?: any[];
    categories?: any[];
    navigationMenus?: any[];
    customConfig?: any;
}

export default function ThemeRenderer({ tenant, theme, products = [], categories = [], navigationMenus = [], customConfig }: ThemeRendererProps) {

    const [themeConfig, setThemeConfig] = useState<any>(null);

    useEffect(() => {
        if (theme?.configJson) {
            try {
                // Parse base theme config
                const baseConfig = typeof theme.configJson === 'string'
                    ? JSON.parse(theme.configJson)
                    : theme.configJson;

                // Parse custom tenant overrides
                const overrides = typeof customConfig === 'string'
                    ? JSON.parse(customConfig)
                    : (customConfig || {});

                // Deep merge strategy: 
                // We merge sections, colors, fonts, etc.
                const mergedConfig = {
                    ...baseConfig,
                    ...overrides,
                    // Special handling for deep objects like colors and fonts
                    colors: { ...(baseConfig.colors || {}), ...(overrides.colors || {}) },
                    fonts: {
                        heading: overrides.fonts?.heading || baseConfig.fonts?.heading || (theme.slug === 'healthcare' ? 'Outfit' : 'Jost'),
                        body: overrides.fonts?.body || baseConfig.fonts?.body || (theme.slug === 'healthcare' ? 'Inter' : 'Poppins'),
                        ...(baseConfig.fonts || {}),
                        ...(overrides.fonts || {})
                    },
                    // sections should be replaced or merged based on ID?
                    // For now, if overrides has sections, we use them (Visual Builder saves full sections list)
                    sections: overrides.sections || baseConfig.sections || [],
                    elements: overrides.elements || baseConfig.elements || [],
                    version: overrides.version || baseConfig.version || (baseConfig.elements?.length > 0 ? 2 : 1)
                };


                // A theme row with no sections or elements would render an empty
                // page; show the built-in starter layout in its place.
                if (mergedConfig.sections.length === 0 && mergedConfig.elements.length === 0) {
                    mergedConfig.sections = BUILTIN_THEMES[0].config.sections;
                    mergedConfig.version = 1;
                }

                setThemeConfig(mergedConfig);

                // Log for debugging
                console.log('✅ Theme & Overrides Merged:', theme.name);
            } catch (error) {
                console.error('Error parsing theme configs:', error);
            }
        }
    }, [theme, customConfig]);

    if (!themeConfig) {
        return <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>;
    }

    // Special Case: Scrollytelling Themes
    if (theme.slug === 'cake-scrollytelling') {
        return <CakeScrollytelling tenant={tenant} config={themeConfig} products={products} categories={categories} />;
    }

    const { sections = [], elements = [], version, colors = {}, fonts = {}, customCSS = '' } = themeConfig;

    return (
        <>
            {/* Inject Google Fonts */}
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link
                href={`https://fonts.googleapis.com/css2?family=${fonts.heading?.replace(/ /g, '+')}:wght@300;400;500;600;700&family=${fonts.body?.replace(/ /g, '+')}:wght@300;400;500;600&display=swap`}
                rel="stylesheet"
            />

            {/* Inject Theme Styles */}
            <style jsx global>{`
                /* Dynamic Theme Variables */
                :root {
                    --color-primary: ${colors.primary || '#000000'};
                    --color-secondary: ${colors.secondary || '#ffffff'};
                    --color-accent: ${colors.accent || '#f5f5f5'};
                    --color-background: ${colors.background || '#ffffff'};
                    --color-text: ${colors.text || '#000000'};
                    --color-text-secondary: ${colors.textSecondary || '#666666'};
                    --font-heading: '${fonts.heading || 'Jost'}', serif;
                    --font-body: '${fonts.body || 'Poppins'}', sans-serif;
                }

                /* Soft tints of the primary colour, used by the niche themes */
                .niche-border-soft { border-color: color-mix(in srgb, var(--color-primary) 10%, transparent); }
                .niche-border { border-color: color-mix(in srgb, var(--color-primary) 20%, transparent); }
                .niche-border-strong { border-color: color-mix(in srgb, var(--color-primary) 35%, transparent); }
                .niche-tint { background-color: color-mix(in srgb, var(--color-primary) 10%, transparent); }
                
                .theme-container {
                    font-family: '${fonts.body || 'Poppins'}', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                    background-color: var(--color-background);
                }
                
                .theme-container h1, .theme-container h2, .theme-container h3 {
                    font-family: '${fonts.heading || 'Jost'}', sans-serif;
                }
            `}</style>

            <div className={`theme-container ${theme.slug}-theme`}>
                {version === 2 ? (
                    <StorefrontElementRenderer
                        elements={elements}
                        tenant={tenant}
                        products={products}
                        categories={categories}
                        slug={tenant.slug}
                    />
                ) : (
                    sections.map((section: any, index: number) => (
                        <AnimatedSection key={section.id} index={index}>
                            <DynamicSectionRenderer
                                section={section}
                                tenant={tenant}
                                products={products}
                                categories={categories}
                                slug={tenant.slug}
                                navigationMenus={navigationMenus}
                            />
                        </AnimatedSection>
                    ))
                )}
            </div>
        </>
    );
}



