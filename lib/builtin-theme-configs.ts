/**
 * Theme configs that ship with the code. Pure data, safe to import in client
 * components. Database helpers live in lib/builtin-themes.ts.
 */
export interface BuiltinTheme {
    slug: string;
    name: string;
    description: string;
    category: string;
    isPremium: boolean;
    config: Record<string, any>;
}

const starterConfig = {
    version: 1,
    colors: { primary: "#111111", secondary: "#ffffff", accent: "#f5f5f5", background: "#ffffff", text: "#111111" },
    fonts: { heading: "Jost", body: "Poppins" },
    sections: [
        { id: "header-1", type: "header", enabled: true, settings: { menuHandle: "header-main" } },
        {
            id: "hero-1",
            type: "hero",
            enabled: true,
            settings: { tagline: "Welcome", slides: [{ title: "Fresh picks, made for you", subtitle: "Browse our collection and order in a few taps.", image: "" }] },
        },
        { id: "categories-1", type: "categories", enabled: true, settings: {} },
        { id: "products-1", type: "products", enabled: true, settings: { layout: "grid", title: "Shop our products", limit: 12 } },
        { id: "footer-1", type: "footer", enabled: true, settings: { columns: [], copyright: "" } },
    ],
};

export const BUILTIN_THEMES: BuiltinTheme[] = [
    {
        slug: "starter",
        name: "Starter",
        description: "A clean, simple store that works for any product.",
        category: "general",
        isPremium: false,
        config: starterConfig,
    },
];

export function getBuiltinTheme(slug: string): BuiltinTheme | undefined {
    return BUILTIN_THEMES.find((t) => t.slug === slug);
}

/** The theme used when a store has none, shaped like a Theme row. */
export function fallbackThemeRecord() {
    const t = BUILTIN_THEMES[0];
    return { id: `builtin-${t.slug}`, slug: t.slug, name: t.name, configJson: JSON.stringify(t.config) };
}

