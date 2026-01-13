"use client";

import { ReactNode } from "react";

interface ThemeConfig {
    siteSettings?: any;
    seo?: any;
    sections?: any[];
    [key: string]: any;
}

interface ThemeRendererProps {
    config: ThemeConfig;
    tenantData?: any;
    children?: ReactNode;
}

export default function ThemeRenderer({ config, tenantData, children }: ThemeRendererProps) {
    // Merge theme config with tenant-specific data
    const mergedConfig = {
        ...config,
        siteSettings: {
            ...config.siteSettings,
            siteName: tenantData?.name || config.siteSettings?.siteName,
            logo: tenantData?.logo || config.siteSettings?.logo,
            theme: {
                ...config.siteSettings?.theme,
                colors: {
                    ...config.siteSettings?.theme?.colors,
                    primary: tenantData?.primaryColor || config.siteSettings?.theme?.colors?.primary
                }
            }
        }
    };

    // Apply theme colors as CSS variables
    const themeColors = mergedConfig.siteSettings?.theme?.colors || {};

    const style = {
        '--color-primary': themeColors.primary || '#000000',
        '--color-secondary': themeColors.secondary || '#ffffff',
        '--color-accent': themeColors.accent || '#f5f5f5',
        '--font-heading': mergedConfig.siteSettings?.theme?.fonts?.heading || 'Inter',
        '--font-body': mergedConfig.siteSettings?.theme?.fonts?.body || 'Inter',
    } as React.CSSProperties;

    return (
        <div className="theme-wrapper" style={style}>
            {children}
        </div>
    );
}
