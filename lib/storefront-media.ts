/**
 * Photos used by the built-in Bakery and Jewellery themes until a seller adds
 * their own. All are free-to-use photos from Unsplash (unsplash.com/license),
 * served from Unsplash's image CDN.
 */

export function unsplash(id: string, width = 1200): string {
    return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;
}

export const THEME_PHOTOS = {
    bakery: {
        hero: "1627308595171-d1b5d67129c4",
        about: "1606890737304-57a1ca8a5b62",
    },
    jewellery: {
        hero: "1795504471634-bfa66e46a63d",
        about: "1714733831162-0a6e849141be",
    },
} as const;

/** Sample product name (lower case) -> photo id. */
const SAMPLE_PRODUCT_PHOTOS: Record<string, string> = {
    "chocolate truffle cake (500 g)": "1602351447937-745cb720612f",
    "fresh fruit cake (500 g)": "1582010563228-8e10505c1687",
    "walnut brownies (box of 6)": "1606313564200-e75d5e30476c",
    "red velvet cupcakes (box of 4)": "1610851467358-e2a4a5804335",
    "kundan jhumka earrings": "1714733831162-0a6e849141be",
    "pearl drop earrings": "1623052619099-eab4a7ec273b",
    "oxidised necklace set": "1695049918857-1e27d67782e5",
    "adjustable stone ring": "1608042314453-ae338d80c427",
};

export function samplePhotoFor(name?: string | null, width = 900): string | null {
    const id = name ? SAMPLE_PRODUCT_PHOTOS[name.trim().toLowerCase()] : undefined;
    return id ? unsplash(id, width) : null;
}

/** The first photo of a product, or the sample photo for the built-in sample products. */
export function productPhoto(product: any, index = 0, width = 900): string | null {
    const url = product?.images?.[index]?.url;
    if (url) return url;
    return index === 0 ? samplePhotoFor(product?.name, width) : null;
}

export function themeHero(variant: "bakery" | "jewellery", width = 1800): string {
    return unsplash(THEME_PHOTOS[variant].hero, width);
}

export function themeAbout(variant: "bakery" | "jewellery", width = 1200): string {
    return unsplash(THEME_PHOTOS[variant].about, width);
}
