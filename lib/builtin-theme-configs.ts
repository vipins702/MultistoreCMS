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
        primary: "#B4533C",
        secondary: "#FFFFFF",
        accent: "#FFF1E6",
        background: "#FFFBF7",
        text: "#3B2A24",
        textSecondary: "#7A6259",
    },
    fonts: { heading: "Fraunces", body: "Nunito" },
    sections: [
        { id: "header", type: "niche-header", enabled: true, settings: { variant: "bakery", announcement: "Order 24 hours ahead for custom cakes" } },
        {
            id: "hero",
            type: "niche-hero",
            enabled: true,
            settings: {
                variant: "bakery",
                eyebrow: "Home baked with love",
                title: "Cakes and bakes, made fresh for you",
                subtitle: "Pick your favourite, choose a date, and we'll bake it to order.",
                buttonText: "See the menu",
            },
        },
        { id: "categories", type: "niche-categories", enabled: false, settings: { variant: "bakery" } },
        { id: "products", type: "niche-products", enabled: true, settings: { variant: "bakery", title: "Our menu" } },
        {
            id: "promises",
            type: "niche-promises",
            enabled: true,
            settings: {
                variant: "bakery",
                items: [
                    { icon: "🧁", title: "Baked to order" },
                    { icon: "✍️", title: "Custom message on request" },
                    { icon: "📲", title: "Pay by UPI or cash" },
                    { icon: "💬", title: "Order on WhatsApp" },
                ],
            },
        },
        {
            id: "order-steps",
            type: "niche-order-steps",
            enabled: true,
            settings: {
                variant: "bakery",
                title: "How to order",
                steps: ["Choose your cake or treats", "Add the date and message in the order note", "Pay by UPI or on delivery"],
                whatsappText: "Ask for a custom cake",
                whatsappMessage: "Hi! I would like a custom cake. Can you help?",
            },
        },
        { id: "about", type: "niche-about", enabled: true, settings: { variant: "bakery", title: "From our kitchen", text: "We are a home bakery making small batches with good ingredients. Tell us your occasion and we'll make it special." } },
        { id: "footer", type: "niche-footer", enabled: true, settings: { variant: "bakery" } },
    ],
};

const jewelleryConfig = {
    version: 1,
    colors: {
        primary: "#2B2420",
        secondary: "#F3E3C3",
        accent: "#F7F2EA",
        background: "#FFFFFF",
        text: "#1F1A17",
        textSecondary: "#6F6259",
    },
    fonts: { heading: "Cormorant Garamond", body: "Montserrat" },
    sections: [
        { id: "header", type: "niche-header", enabled: true, settings: { variant: "jewellery", announcement: "New designs every week on our Instagram" } },
        {
            id: "hero",
            type: "niche-hero",
            enabled: true,
            settings: {
                variant: "jewellery",
                eyebrow: "New collection",
                title: "Jewellery for every occasion",
                subtitle: "Handpicked earrings, necklaces and rings, ready to gift.",
                buttonText: "Shop the collection",
            },
        },
        { id: "categories", type: "niche-categories", enabled: false, settings: { variant: "jewellery", title: "Shop by category" } },
        { id: "products", type: "niche-products", enabled: true, settings: { variant: "jewellery", title: "Shop the collection" } },
        {
            id: "promises",
            type: "niche-promises",
            enabled: true,
            settings: {
                variant: "jewellery",
                items: [
                    { title: "Pay by UPI or COD" },
                    { title: "Order on WhatsApp" },
                    { title: "Ask for more photos" },
                    { title: "Gift note on request" },
                ],
            },
        },
        {
            id: "order-steps",
            type: "niche-order-steps",
            enabled: true,
            settings: {
                variant: "jewellery",
                title: "How to order",
                steps: ["Pick your favourite pieces", "Add your address at checkout", "Pay by UPI or cash on delivery"],
                whatsappText: "Ask about a design",
                whatsappMessage: "Hi! I saw a design on your store and have a question.",
            },
        },
        { id: "about", type: "niche-about", enabled: false, settings: { variant: "jewellery", title: "Our story", text: "" } },
        { id: "footer", type: "niche-footer", enabled: true, settings: { variant: "jewellery" } },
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

