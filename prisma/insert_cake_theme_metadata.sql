-- SQL Script with rich JSON metadata for the Cake Scrollytelling theme
-- This includes all segments for the "Nano Banana" juice concept adapted to "Premium Cakes"

INSERT INTO themes (
    id, 
    name, 
    slug, 
    description, 
    category, 
    "configJson", 
    "isPremium", 
    "isActive", 
    "updatedAt",
    "createdAt"
) VALUES (
    'c2ced8f9-4b8a-4c2e-9d8a-e56789abcdef',
    'Premium Cake Scrollytelling', 
    'cake-scrollytelling', 
    'An immersive scroll-based storytelling experience for luxury patisseries.', 
    'food-beverage', 
    '{
        "cakes": [
            {
                "id": "velvet",
                "name": "Red Velvet Bliss",
                "subName": "Crimson perfection.",
                "price": "₹850",
                "description": "Organic cocoa - Silky cream cheese - Hand-crafted",
                "folderPath": "/images/cake-theme",
                "animation": {
                    "start": 1,
                    "end": 40,
                    "prefix": "ezgif-frame-",
                    "extension": "jpg"
                },
                "themeColor": "#D32F2F",
                "gradient": "linear-gradient(135deg, #D32F2F 0%, #B71C1C 100%)",
                "features": ["Organic cocoa", "No artificial colors", "Freshly baked"],
                "stats": [
                    {"label": "Moisture", "val": "High"}, 
                    {"label": "Butter", "val": "Pure"}, 
                    {"label": "Love", "val": "100%"}
                ],
                "section1": {"title": "Red Velvet Bliss.", "subtitle": "Crimson perfection."},
                "section2": {"title": "A texture like silk.", "subtitle": "Hand-crafted with the finest organic cocoa and a touch of buttermilk for that signature tang."},
                "section3": {"title": "Cream cheese decadence.", "subtitle": "Our signature frosting is whipped until airy, creating a cloud-like experience."},
                "section4": {"title": "Experience the legend of velvet.", "subtitle": ""},
                "detailsSection": {
                    "title": "The Heart of Velvet",
                    "description": "Our Red Velvet Bliss is more than just a cake; it’s a testament to patience. We use a traditional slow-baking process that locks in moisture, ensuring every slice is as soft as its namesake.",
                    "imageAlt": "Red Velvet Details"
                },
                "freshnessSection": {
                    "title": "Baked to Order",
                    "description": "We don’t believe in shelves. Every Red Velvet Bliss is baked only when you order it. We use High-Precision Temperature Control (HPTC) during baking to ensure the perfect crumb structure."
                },
                "buyNowSection": {
                    "price": "₹850",
                    "unit": "per 500g cake",
                    "processingParams": ["Small Batch", "Hand-Frosted", "Fresh Ingredients"],
                    "deliveryPromise": "Same-day delivery in select areas.",
                    "returnPolicy": "Love it or we’ll make it right. Guaranteed."
                }
            },
            {
                "id": "truffle",
                "name": "Dark Chocolate Truffle",
                "subName": "Ebony elegance.",
                "price": "₹950",
                "description": "70% Dark cocoa - Belgian couverture - Ganache filled",
                "folderPath": "/images/cake-theme",
                "animation": {
                    "start": 41,
                    "end": 80,
                    "prefix": "ezgif-frame-",
                    "extension": "jpg"
                },
                "themeColor": "#4E342E",
                "gradient": "linear-gradient(135deg, #4E342E 0%, #212121 100%)",
                "features": ["Belgian Couverture", "Zero vegetable fat", "Deep chocolate"],
                "stats": [
                    {"label": "Cocoa", "val": "70%"}, 
                    {"label": "Sugar", "val": "Low"}, 
                    {"label": "Richness", "val": "Peak"}
                ],
                "section1": {"title": "Dark Chocolate Truffle.", "subtitle": "Ebony elegance."},
                "section2": {"title": "Ganache that melts.", "subtitle": "A core of rich Belgian chocolate ganache that dissolves on the tongue like a dream."},
                "section3": {"title": "For the purists.", "subtitle": "Focused on the intense profile of West African cocoa beans, roasted to perfection."},
                "section4": {"title": "Chocolate in its purest form.", "subtitle": ""},
                "detailsSection": {
                    "title": "The Belgian Secret",
                    "description": "We source our chocolate from the finest Belgian chocolatiers. Our ganache is infused with organic heavy cream and a hint of sea salt to enhance the cocoa’s natural complexity.",
                    "imageAlt": "Chocolate Truffle Details"
                },
                "freshnessSection": {
                    "title": "Cold-Stone Finishing",
                    "description": "To achieve our mirror-glaze finish, each cake is tempered on cold stone blocks. This process ensures the chocolate retains its snap and shine."
                },
                "buyNowSection": {
                    "price": "₹950",
                    "unit": "per 500g cake",
                    "processingParams": ["Couverture Only", "Slow Tempered", "No Additives"],
                    "deliveryPromise": "Shipped in insulated eco-coolers. Maintains 18°C.",
                    "returnPolicy": "If it’s not the best chocolate cake you’ve ever had, it’s on us."
                }
            },
            {
                "id": "pistachio",
                "name": "Persian Pistachio",
                "subName": "Emerald sanctuary.",
                "price": "₹1,100",
                "description": "Roasted pistachios - Saffron infused - Honey glazed",
                "folderPath": "/images/cake-theme",
                "animation": {
                    "start": 81,
                    "end": 120,
                    "prefix": "ezgif-frame-",
                    "extension": "jpg"
                },
                "themeColor": "#81C784",
                "gradient": "linear-gradient(135deg, #81C784 0%, #388E3C 100%)",
                "features": ["Premium Pistachios", "Real Saffron", "Honey Sweetened"],
                "stats": [
                    {"label": "Nuts", "val": "Bulk"}, 
                    {"label": "Aroma", "val": "Exotic"}, 
                    {"label": "Purity", "val": "100%"}
                ],
                "section1": {"title": "Persian Pistachio.", "subtitle": "Emerald sanctuary."},
                "section2": {"title": "Nutty and vibrant.", "subtitle": "Crushed premium pistachios layered between saffron-infused sponge for an exotic escape."},
                "section3": {"title": "Naturally sweet.", "subtitle": "Sweetened with wildflower honey, providing a floral note that perfectly complements the nuts."},
                "section4": {"title": "A jewel in every bite.", "subtitle": ""},
                "detailsSection": {
                    "title": "The Silk Road Legacy",
                    "description": "Inspired by ancient Persian confections, our Pistachio cake uses saffron sourced from the Khorasan province. Each layer is brushed with a deluxe honey syrup.",
                    "imageAlt": "Pistachio Details"
                },
                "freshnessSection": {
                    "title": "Vacuum Sealed Essence",
                    "description": "Pistachio oils are delicate and oxidize quickly. We use an Aroma-Lock™ process, sealing the cakes immediately after they reach the ideal cooling temperature."
                },
                "buyNowSection": {
                    "price": "₹1,100",
                    "unit": "per 500g cake",
                    "processingParams": ["Premium Nuts", "Real Saffron", "Honey Infused"],
                    "deliveryPromise": "Express delivery ensures same-day freshness.",
                    "returnPolicy": "Quality guaranteed from our kitchen to your table."
                }
            }
        ]
    }', 
    true, 
    true, 
    NOW(),
    NOW()
) ON CONFLICT (slug) DO UPDATE SET 
    "configJson" = EXCLUDED."configJson",
    "updatedAt" = NOW();
