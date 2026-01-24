"use client";

import { useEffect, useState } from 'react';
import {
    AnnouncementBar,
    Header,
    HeroSlider,
    CategoryStrip,
    ProductGrid,
    ProductSlider,
    PromoBanner,
    Features,
    SocialFeed,
    Newsletter,
    Footer
} from './components';

// Healthcare Theme Components
import {
    TopInfoBar,
    HealthcareHeader,
    HealthcareHero,
    TrustStrip,
    HealthcareCategoryCards,
    HealthcareProductGrid,
    WhyChooseUs,
    ComplianceSection,
    GlobalExportSection,
    QuoteForm,
    HealthcareTestimonials,
    HealthcareFooter
} from './themes/healthcare';

import CakeScrollytelling from './themes/scrollytelling/CakeScrollytelling';

export function DynamicSectionRenderer({ section, tenant, products, categories, slug }: any) {
    if (!section.enabled) return null;

    switch (section.type) {
        // ============ LUXE Theme Sections ============
        case 'announcement':
            return <AnnouncementBar key={section.id} config={section.settings} />;

        case 'header':
            return <Header key={section.id} config={section.settings} tenant={tenant} slug={slug} />;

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
            return <HealthcareHeader key={section.id} config={section.settings} tenant={tenant} slug={slug} />;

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
            return <HealthcareFooter key={section.id} config={section.settings} tenant={tenant} />;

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
    customConfig?: any; // Added customConfig prop
}

export default function ThemeRenderer({ tenant, theme, products = [], categories = [], customConfig }: ThemeRendererProps) {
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
                    sections: overrides.sections || baseConfig.sections || []
                };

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

    const { sections = [], colors = {}, fonts = {}, customCSS = '' } = themeConfig;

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
                /* LUXE Theme Styles - Override defaults */
                ${customCSS}
                
                :root {
                    --color-primary: ${colors.primary || '#000000'};
                    --color-secondary: ${colors.secondary || '#ffffff'};
                    --color-accent: ${colors.accent || '#f5f5f5'};
                    --color-background: ${colors.background || '#ffffff'};
                    --color-text: ${colors.text || '#000000'};
                    --color-text-secondary: ${colors.textSecondary || '#666666'};
                }
                
                /* Force font application */
                .luxe-theme,
                .luxe-theme * {
                    font-family: '${fonts.body || 'Poppins'}', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
                }
                
                .luxe-theme h1,
                .luxe-theme h2,
                .luxe-theme h3,
                .luxe-theme h4,
                .luxe-theme h5,
                .luxe-theme h6,
                .luxe-theme .heading-font {
                    font-family: '${fonts.heading || 'Jost'}', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif !important;
                }
                
                /* Letter spacing utilities */
                .letter-spacing-wide {
                    letter-spacing: 0.2em;
                }
                
                .letter-spacing-wider {
                    letter-spacing: 0.3em;
                }
                
                /* Smooth scrolling */
                html {
                    scroll-behavior: smooth;
                }
            `}</style>

            {/* Wrap all content in themed container */}
            <div className={`${theme.slug}-theme ${theme.slug === 'healthcare' ? 'premium-medical-glow' : ''}`}>
                {/* Render sections dynamically based on database config */}
                {sections.map((section: any) => (
                    <DynamicSectionRenderer
                        key={section.id}
                        section={section}
                        tenant={tenant}
                        products={products}
                        categories={categories}
                        slug={tenant.slug}
                    />
                ))}
            </div>
        </>
    );
}
