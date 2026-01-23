-- SQL Script to manually insert the Premium Cake Scrollytelling theme
-- This works for PostgreSQL/Neon database used in this project.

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
    'c2ced8f9-4b8a-4c2e-9d8a-e56789abcdef', -- Fixed UUID for easier referencing
    'Premium Cake Scrollytelling', 
    'cake-scrollytelling', 
    'An immersive scroll-based storytelling experience for luxury patisseries and bakeries.', 
    'food-beverage', 
    '{}', 
    true, 
    true, 
    NOW(),
    NOW()
) ON CONFLICT (slug) DO UPDATE SET 
    name = EXCLUDED.name,
    description = EXCLUDED.description,
    category = EXCLUDED.category,
    "isPremium" = EXCLUDED."isPremium",
    "isActive" = EXCLUDED."isActive",
    "updatedAt" = NOW();

-- Optional: If you want to immediately assign it to the 'anna-beauty' tenant
-- UPDATE tenants 
-- SET "activeThemeId" = 'c2ced8f9-4b8a-4c2e-9d8a-e56789abcdef' 
-- WHERE slug = 'anna-beauty';
