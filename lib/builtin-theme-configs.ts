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
    /** Optional sample catalog a new seller can start from (edit or delete later). */
    sampleCatalog?: { categories: string[]; products: { name: string; price: number; category: string; description: string }[] };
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


const SAMPLE_NOTE = "Sample product: change the name, price and photo, or delete it, in your dashboard.";

const bakeryConfig = {
    version: 1,
    colors: {
        primary: "#2E1C14", // cocoa
        secondary: "#FBF5EE",
        accent: "#F3E9DF", // almond
        background: "#FFFCF8",
        text: "#2A1A12",
        textSecondary: "#7D6A5E",
        highlight: "#B0603F", // caramel
    },
    fonts: { heading: "Fraunces", body: "Jost" },
    sections: [
        { id: "header", type: "niche-header", enabled: true, settings: { variant: "bakery", announcement: "Freshly baked to order · Custom cakes need 24 hours" } },
        {
            id: "hero",
            type: "niche-hero",
            enabled: true,
            settings: {
                variant: "bakery",
                eyebrow: "Small-batch home bakery",
                title: "Baked fresh, made to celebrate",
                subtitle: "Cakes, brownies and little treats, baked the day you need them.",
                buttonText: "Explore the menu",
            },
        },
        { id: "categories", type: "niche-categories", enabled: true, settings: { variant: "bakery" } },
        { id: "products", type: "niche-products", enabled: true, settings: { variant: "bakery", eyebrow: "The menu", title: "Made for every occasion", subtitle: "Order online or on WhatsApp. Add your date and message in the order note." } },
        {
            id: "promises",
            type: "niche-promises",
            enabled: true,
            settings: {
                variant: "bakery",
                items: [
                    { icon: "bake", title: "Baked fresh to order" },
                    { icon: "gift", title: "Custom message on request" },
                    { icon: "pay", title: "Pay by UPI or cash" },
                    { icon: "whatsapp", title: "Order on WhatsApp" },
                ],
            },
        },
        { id: "about", type: "niche-about", enabled: true, settings: { variant: "bakery", eyebrow: "From our kitchen", title: "Real butter, good chocolate, no shortcuts", text: "Every order is baked in small batches, the day it goes out. Tell us the occasion and we'll make it feel special." } },
        { id: "instagram", type: "niche-instagram", enabled: true, settings: { variant: "bakery" } },
        {
            id: "order-steps",
            type: "niche-order-steps",
            enabled: true,
            settings: {
                variant: "bakery",
                title: "Ordering is easy",
                steps: ["Choose your cake or treats", "Add the date and message in the order note", "Pay by UPI, or in cash on delivery"],
                whatsappText: "Ask for a custom cake",
                whatsappMessage: "Hi! I would like a custom cake. Can you help?",
            },
        },
        { id: "footer", type: "niche-footer", enabled: true, settings: { variant: "bakery", tagline: "Home-baked cakes and treats, made fresh to order." } },
    ],
};

const jewelleryConfig = {
    version: 1,
    colors: {
        primary: "#181614", // ink
        secondary: "#F4EFE6",
        accent: "#F2ECE3", // ivory
        background: "#FFFFFF",
        text: "#181614",
        textSecondary: "#736B61",
        highlight: "#A88453", // antique gold
    },
    fonts: { heading: "Cormorant Garamond", body: "Jost" },
    sections: [
        { id: "header", type: "niche-header", enabled: true, settings: { variant: "jewellery", announcement: "New designs every week · Pay by UPI or cash on delivery" } },
        {
            id: "hero",
            type: "niche-hero",
            enabled: true,
            settings: {
                variant: "jewellery",
                eyebrow: "The festive edit",
                title: "Heirloom looks, everyday prices",
                subtitle: "Handpicked earrings, necklaces and rings, ready to gift.",
                buttonText: "Shop the edit",
            },
        },
        { id: "categories", type: "niche-categories", enabled: true, settings: { variant: "jewellery" } },
        { id: "products", type: "niche-products", enabled: true, settings: { variant: "jewellery", eyebrow: "New in", title: "The collection" } },
        {
            id: "promises",
            type: "niche-promises",
            enabled: true,
            settings: {
                variant: "jewellery",
                items: [
                    { icon: "pay", title: "UPI or cash on delivery" },
                    { icon: "whatsapp", title: "Order on WhatsApp" },
                    { icon: "photo", title: "Ask for more photos" },
                    { icon: "gift", title: "Gift note on request" },
                ],
            },
        },
        { id: "about", type: "niche-about", enabled: true, settings: { variant: "jewellery", eyebrow: "Our story", title: "Pieces we'd wear ourselves", text: "We pick every design by hand and check each piece before it's packed, so it arrives ready to wear or gift." } },
        { id: "instagram", type: "niche-instagram", enabled: true, settings: { variant: "jewellery" } },
        {
            id: "order-steps",
            type: "niche-order-steps",
            enabled: true,
            settings: {
                variant: "jewellery",
                title: "How to order",
                steps: ["Pick your favourite pieces", "Add your address at checkout", "Pay by UPI, or in cash on delivery"],
                whatsappText: "Ask about a design",
                whatsappMessage: "Hi! I saw a design on your store and have a question.",
            },
        },
        { id: "footer", type: "niche-footer", enabled: true, settings: { variant: "jewellery", tagline: "Handpicked jewellery for every occasion." } },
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
    {
        slug: "bakery",
        name: "Bakery",
        description: "Warm and friendly, made for home bakers and cake shops.",
        category: "food-beverage",
        isPremium: false,
        config: bakeryConfig,
        sampleCatalog: {
            categories: ["Cakes", "Brownies & Cookies", "Cupcakes"],
            products: [
                { name: "Chocolate Truffle Cake (500 g)", price: 650, category: "Cakes", description: SAMPLE_NOTE },
                { name: "Fresh Fruit Cake (500 g)", price: 700, category: "Cakes", description: SAMPLE_NOTE },
                { name: "Walnut Brownies (box of 6)", price: 420, category: "Brownies & Cookies", description: SAMPLE_NOTE },
                { name: "Red Velvet Cupcakes (box of 4)", price: 360, category: "Cupcakes", description: SAMPLE_NOTE },
            ],
        },
    },
    {
        slug: "jewellery",
        name: "Jewellery",
        description: "Elegant and minimal, made for jewellery and accessory sellers.",
        category: "jewellery",
        isPremium: false,
        config: jewelleryConfig,
        sampleCatalog: {
            categories: ["Earrings", "Necklaces", "Rings"],
            products: [
                { name: "Kundan Jhumka Earrings", price: 899, category: "Earrings", description: SAMPLE_NOTE },
                { name: "Pearl Drop Earrings", price: 649, category: "Earrings", description: SAMPLE_NOTE },
                { name: "Oxidised Necklace Set", price: 1299, category: "Necklaces", description: SAMPLE_NOTE },
                { name: "Adjustable Stone Ring", price: 399, category: "Rings", description: SAMPLE_NOTE },
            ],
        },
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

