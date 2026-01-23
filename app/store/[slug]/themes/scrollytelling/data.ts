export interface Product {
    id: string;
    name: string;
    subName: string;
    price: string;
    description: string;
    folderPath: string;
    themeColor: string;
    gradient: string;
    features: string[];
    stats: { label: string; val: string }[];
    section1: { title: string; subtitle: string };
    section2: { title: string; subtitle: string };
    section3: { title: string; subtitle: string };
    section4: { title: string; subtitle: string };
    detailsSection: { title: string; description: string; imageAlt: string };
    freshnessSection: { title: string; description: string };
    buyNowSection: {
        price: string;
        unit: string;
        processingParams: string[];
        deliveryPromise: string;
        returnPolicy: string;
    };
    animation?: {
        start: number;
        end: number;
        prefix: string;
        extension: string;
    };
}

export const cakes: Product[] = [
    {
        id: "velvet",
        name: "Red Velvet Bliss",
        subName: "Crimson perfection.",
        price: "₹850",
        description: "Organic cocoa - Silky cream cheese - Hand-crafted",
        folderPath: "/themes/caketheme_images",
        themeColor: "#D32F2F",
        gradient: "linear-gradient(135deg, #D32F2F 0%, #B71C1C 100%)",
        animation: {
            start: 1,
            end: 120,
            prefix: "ezgif-frame-",
            extension: "webp"
        },
        features: ["Organic cocoa", "No artificial colors", "Freshly baked"],
        stats: [{ label: "Moisture", val: "High" }, { label: "Butter", val: "Pure" }, { label: "Love", val: "100%" }],
        section1: { title: "Red Velvet Bliss.", subtitle: "Crimson perfection." },
        section2: { title: "A texture like silk.", subtitle: "Hand-crafted with the finest organic cocoa and a touch of buttermilk for that signature tang." },
        section3: { title: "Cream cheese decadence.", subtitle: "Our signature frosting is whipped until airy, creating a cloud-like experience." },
        section4: { title: "Experience the legend of velvet.", subtitle: "" },
        detailsSection: {
            title: "The Heart of Velvet",
            description: "Our Red Velvet Bliss is more than just a cake; it's a testament to patience. We use a traditional slow-baking process that locks in moisture, ensuring every slice is as soft as its namesake. Paired with our secret cream cheese recipe, it's a timeless classic reinvented for the modern palate.",
            imageAlt: "Red Velvet Details"
        },
        freshnessSection: {
            title: "Baked to Order",
            description: "We don't believe in shelves. Every Red Velvet Bliss is baked only when you order it. We use High-Precision Temperature Control (HPTC) during baking to ensure the perfect crumb structure, preserving the delicate balance of cocoa and vanilla."
        },
        buyNowSection: {
            price: "₹850",
            unit: "per 500g cake",
            processingParams: ["Small Batch", "Hand-Frosted", "Fresh Ingredients"],
            deliveryPromise: "Same-day delivery in select areas. Temperature-controlled packaging ensures the frosting stays perfect.",
            returnPolicy: "Love it or we'll make it right. Guaranteed."
        }
    },
    {
        id: "truffle",
        name: "Dark Chocolate Truffle",
        subName: "Ebony elegance.",
        price: "₹950",
        description: "70% Dark cocoa - Belgian couverture - Ganache filled",
        folderPath: "/themes/caketheme_images",
        themeColor: "#4E342E",
        gradient: "linear-gradient(135deg, #4E342E 0%, #212121 100%)",
        animation: {
            start: 1,
            end: 120,
            prefix: "ezgif-frame-",
            extension: "webp"
        },
        features: ["Belgian Couverture", "Zero vegetable fat", "Deep chocolate"],
        stats: [{ label: "Cocoa", val: "70%" }, { label: "Sugar", val: "Low" }, { label: "Richness", val: "Peak" }],
        section1: { title: "Dark Chocolate Truffle.", subtitle: "Ebony elegance." },
        section2: { title: "Ganache that melts.", subtitle: "A core of rich Belgian chocolate ganache that dissolves on the tongue like a dream." },
        section3: { title: "For the purists.", subtitle: "Focused on the intense profile of West African cocoa beans, roasted to perfection." },
        section4: { title: "Chocolate in its purest form.", subtitle: "" },
        detailsSection: {
            title: "The Belgian Secret",
            description: "We source our chocolate from the finest Belgian chocolatiers. Our ganache is infused with organic heavy cream and a hint of sea salt to enhance the cocoa's natural complexity. This isn't just a chocolate cake; it's a deep dive into the world of premium velvet.",
            imageAlt: "Chocolate Truffle Details"
        },
        freshnessSection: {
            title: "Cold-Stone Finishing",
            description: "To achieve our mirror-glaze finish, each cake is tempered on cold stone blocks. This process ensures the chocolate retains its snap and shine, sealing in the deep aromas and preventing any moisture loss during transit."
        },
        buyNowSection: {
            price: "₹950",
            unit: "per 500g cake",
            processingParams: ["Couverture Only", "Slow Tempered", "No Additives"],
            deliveryPromise: "Shipped in insulated eco-coolers. Maintains 18°C for up to 24 hours.",
            returnPolicy: "If it's not the best chocolate cake you've ever had, it's on us."
        }
    },
    {
        id: "pistachio",
        name: "Persian Pistachio",
        subName: "Emerald sanctuary.",
        price: "₹1,100",
        description: "Roasted pistachios - Saffron infused - Honey glazed",
        folderPath: "/themes/caketheme_images",
        themeColor: "#81C784",
        gradient: "linear-gradient(135deg, #81C784 0%, #388E3C 100%)",
        animation: {
            start: 1,
            end: 120,
            prefix: "ezgif-frame-",
            extension: "webp"
        },
        features: ["Premium Pistachios", "Real Saffron", "Honey Sweetened"],
        stats: [{ label: "Nuts", val: "Bulk" }, { label: "Aroma", val: "Exotic" }, { label: "Purity", val: "100%" }],
        section1: { title: "Persian Pistachio.", subtitle: "Emerald sanctuary." },
        section2: { title: "Nutty and vibrant.", subtitle: "Crushed premium pistachios layered between saffron-infused sponge for an exotic escape." },
        section3: { title: "Naturally sweet.", subtitle: "Sweetened with wildflower honey, providing a floral note that perfectly complements the nuts." },
        section4: { title: "A jewel in every bite.", subtitle: "" },
        detailsSection: {
            title: "The Silk Road Legacy",
            description: "Inspired by ancient Persian confections, our Pistachio cake uses saffron sourced from the Khorasan province. Each layer is brushed with a delicate honey syrup, ensuring a moist texture that carries the aromatic spices beautifully through every bite.",
            imageAlt: "Pistachio Details"
        },
        freshnessSection: {
            title: "Vacuum Sealed Essence",
            description: "Pistachio oils are delicate and oxidize quickly. We use an Aroma-Lock™ process, sealing the cakes immediately after they reach the ideal cooling temperature. This preserves the vibrant green color and the toasted nut flavor until the moment you slice it.",
        },
        buyNowSection: {
            price: "₹1,100",
            unit: "per 500g cake",
            processingParams: ["Premium Nuts", "Real Saffron", "Honey Infused"],
            deliveryPromise: "Express delivery ensures same-day freshness. Airtight packaging protects the aroma.",
            returnPolicy: "Quality guaranteed from our kitchen to your table."
        }
    }
];
