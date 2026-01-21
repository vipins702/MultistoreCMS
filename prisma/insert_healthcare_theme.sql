-- SQL Script to insert Equinox Healthcare Theme with Full Sections
-- This ensures the theme exists in the 'themes' table with all layout "boxes" correctly maintained.

INSERT INTO "themes" ("id", "name", "slug", "version", "description", "thumbnail", "category", "configJson", "isPremium", "isActive", "createdAt", "updatedAt")
VALUES (
    'equinox-hc-' || lower(hex(randomblob(4))), 
    'Equinox Healthcare', 
    'equinox-healthcare', 
    '1.0.0', 
    'Professional theme for healthcare providers and medical suppliers.', 
    '🏥', 
    'healthcare', 
    '{
        "colors": {
            "primary": "#0066B3",
            "secondary": "#00A6A6",
            "accent": "#00B894",
            "dark": "#003D6B",
            "light": "#E8F4FC",
            "background": "#FFFFFF",
            "text": "#1A1A1A"
        },
        "fonts": {
            "heading": "Plus Jakarta Sans",
            "body": "Inter"
        },
        "layout": "healthcare-portal",
        "style": "professional-trust",
        "sections": [
            {
                "id": "top-bar-1",
                "type": "top-bar",
                "enabled": true,
                "settings": {
                    "phone": "+91 98765 43210",
                    "email": "info@equinoxhealthcare.com",
                    "exportText": "Exporting to 25+ Countries",
                    "socialLinks": [
                        {"platform": "linkedin-in", "url": "#"},
                        {"platform": "twitter", "url": "#"},
                        {"platform": "facebook-f", "url": "#"}
                    ]
                }
            },
            {
                "id": "header-1",
                "type": "healthcare-header",
                "enabled": true,
                "settings": {
                    "logoText": "Equinox Healthcare",
                    "logoSubtext": "Pvt. Ltd.",
                    "showLogin": true,
                    "navLinks": [
                        {"label": "Home", "href": "#"},
                        {"label": "Products", "href": "#products", "hasDropdown": true},
                        {"label": "Solutions", "href": "#solutions"},
                        {"label": "About Us", "href": "#about"},
                        {"label": "Quality", "href": "#quality"},
                        {"label": "Contact", "href": "#contact"}
                    ],
                    "ctaButton": {"text": "Get Quote", "href": "#solutions"}
                }
            },
            {
                "id": "hero-1",
                "type": "hero-banner",
                "enabled": true,
                "settings": {
                    "badge": "ISO 13485 Certified | WHO-GMP Compliant",
                    "title": "Your Trusted Partner in Healthcare Supplies",
                    "titleHighlight": "Healthcare Supplies",
                    "subtitle": "Consistent quality, dependable delivery, and competitive pricing for medical disposables.",
                    "backgroundImage": "https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?w=1920&h=1080&fit=crop",
                    "primaryCta": {"text": "Explore Products", "icon": "box-open", "href": "#products"},
                    "secondaryCta": {"text": "Request Quote", "icon": "file-invoice", "href": "#solutions"},
                    "stats": [
                        {"label": "Years Experience", "value": "15+"},
                        {"label": "Countries Served", "value": "25+"},
                        {"label": "Healthcare Partners", "value": "500+"},
                        {"label": "Units Delivered", "value": "50M+"}
                    ]
                }
            },
            {
                "id": "trust-1",
                "type": "trust-strip",
                "enabled": true,
                "settings": {
                    "items": [
                        {"title": "Consistent Quality", "subtitle": "Certified Standards", "icon": "award", "color": "blue"},
                        {"title": "On-Time Delivery", "subtitle": "99.5% Success Rate", "icon": "shipping-fast", "color": "teal"},
                        {"title": "Competitive Pricing", "subtitle": "Best Value Guaranteed", "icon": "tags", "color": "green"},
                        {"title": "Global Supply", "subtitle": "Worldwide Shipping", "icon": "globe-americas", "color": "purple"},
                        {"title": "Trusted Partner", "subtitle": "500+ Institutions", "icon": "heart", "color": "red"}
                    ]
                }
            },
            {
                "id": "cat-1",
                "type": "category-cards",
                "enabled": true,
                "settings": {
                    "badge": "OUR PRODUCT RANGE",
                    "title": "Medical Disposables Categories",
                    "subtitle": "Comprehensive range of high-quality medical disposables designed for healthcare professionals worldwide."
                }
            },
            {
                "id": "prod-1",
                "type": "healthcare-products",
                "enabled": true,
                "settings": {
                    "badge": "FEATURED PRODUCTS",
                    "title": "Best Selling Products",
                    "showFilters": true,
                    "showMOQ": true,
                    "limit": 8
                }
            },
            {
                "id": "why-1",
                "type": "why-choose-us",
                "enabled": true,
                "settings": {
                    "badge": "WHY EQUINOX HEALTHCARE",
                    "title": "Your Reliable Partner in Healthcare Supplies",
                    "description": "With over 15 years of manufacturing excellence, Equinox Healthcare has established itself as a trusted name in medical disposables.",
                    "features": [
                        {"title": "Strict Quality Control", "description": "Every product undergoes rigorous testing to meet international standards.", "icon": "shield-alt", "color": "#0066B3"},
                        {"title": "Scalable Manufacturing", "description": "State-of-the-art facilities capable of handling bulk hospital orders.", "icon": "industry", "color": "#00A6A6"},
                        {"title": "Export-Ready Standards", "description": "ISO 13485, CE marked, FDA registered.", "icon": "certificate", "color": "#00B894"},
                        {"title": "Long-Term Partnerships", "description": "We build lasting relationships with dedicated support.", "icon": "handshake", "color": "#8E44AD"}
                    ],
                    "images": [
                        "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=500&fit=crop",
                        "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&h=300&fit=crop",
                        "https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400&h=300&fit=crop",
                        "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&h=500&fit=crop"
                    ]
                }
            },
            {
                "id": "comp-1",
                "type": "compliance",
                "enabled": true,
                "settings": {
                    "badge": "QUALITY & COMPLIANCE",
                    "title": "Certified Excellence in Every Product",
                    "subtitle": "Our manufacturing processes and products meet the highest international quality standards.",
                    "certifications": [
                        {"name": "ISO 13485:2016", "description": "Medical Devices Quality Management", "logo": "iso"},
                        {"name": "CE Marking", "description": "European Conformity Standards", "logo": "ce"},
                        {"name": "WHO-GMP", "description": "Good Manufacturing Practice", "logo": "who"},
                        {"name": "FDA Registered", "description": "US Food & Drug Administration", "logo": "fda"}
                    ]
                }
            },
            {
                "id": "export-1",
                "type": "global-export",
                "enabled": true,
                "settings": {
                    "badge": "GLOBAL REACH",
                    "title": "Trusted Exports Across",
                    "titleHighlight": "25+ Countries",
                    "description": "Equinox Healthcare serves healthcare institutions worldwide with seamless export logistics.",
                    "features": [
                        {"title": "Complete Documentation", "description": "Certificates and customs paperwork handled professionally.", "icon": "file-contract"},
                        {"title": "Reliable Logistics", "description": "Partnered with leading freight forwarders.", "icon": "shipping-fast"}
                    ],
                    "countries": ["UAE", "Saudi Arabia", "Kenya", "Nigeria", "Germany", "UK", "Malaysia"]
                }
            },
            {
                "id": "quote-1",
                "type": "quote-form",
                "enabled": true,
                "settings": {
                    "badge": "REQUEST A QUOTE",
                    "title": "Get Custom Pricing for Bulk Orders",
                    "subtitle": "Fill out the form and our sales team will get back to you within 24 hours.",
                    "productCategories": ["Medical Gloves", "Face Masks", "Caps & Head Covers", "Shoe Covers", "Disposable Wear", "Medical Waste Bags"],
                    "phone": "+91 98765 43210",
                    "benefits": [
                        {"title": "Competitive B2B Pricing", "description": "Volume-based discounts and flexible terms."},
                        {"title": "Dedicated Account Manager", "description": "Personal support for order management."},
                        {"title": "Custom Branding Available", "description": "Private labeling and OEM services."},
                        {"title": "Sample Orders Welcome", "description": "Evaluate quality before committing."}
                    ]
                }
            },
            {
                "id": "test-1",
                "type": "testimonials",
                "enabled": true,
                "settings": {
                    "badge": "TESTIMONIALS",
                    "title": "Trusted by Healthcare Leaders",
                    "items": [
                        {"author": "Ahmed Hassan", "role": "Procurement Director", "content": "Equinox Healthcare has been our primary supplier for over 5 years. Remarkable consistency.", "initials": "AH", "color": "#0066B3", "rating": 5},
                        {"author": "Dr. Sarah Mueller", "role": "Hospital Administrator", "content": "Their nitrile gloves meet all European standards. Excellent documentation.", "initials": "SM", "color": "#00A6A6", "rating": 5}
                    ]
                }
            },
            {
                "id": "footer-1",
                "type": "healthcare-footer",
                "enabled": true,
                "settings": {
                    "about": "A trusted manufacturer and exporter of premium medical disposables.",
                    "phone": "+91 98765 43210",
                    "email": "info@equinoxhealthcare.com",
                    "address": "123 Industrial Area, Phase II, New Delhi, India - 110001"
                }
            }
        ]
    }', 
    1, 
    1, 
    CURRENT_TIMESTAMP, 
    CURRENT_TIMESTAMP
)
ON CONFLICT ("slug") DO UPDATE SET
    "name" = EXCLUDED."name",
    "description" = EXCLUDED."description",
    "configJson" = EXCLUDED."configJson",
    "updatedAt" = CURRENT_TIMESTAMP;
