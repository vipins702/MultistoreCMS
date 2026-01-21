-- Comprehensive Platform Seed Data for PostgreSQL

-- 1. Insert Themes
INSERT INTO "themes" ("id", "name", "slug", "description", "category", "thumbnail", "configJson", "isPremium", "isActive", "updatedAt")
VALUES 
(gen_random_uuid(), 'Grocery Fresh', 'grocery-fresh', 'Perfect for grocery stores and fresh food markets', 'grocery', '🛒', '{"colors":{"primary":"#61B482","secondary":"#4CAF50","accent":"#8BC34A","background":"#F8FAF9","text":"#253F4E"},"fonts":{"heading":"Poppins","body":"Inter"},"layout":"grid","style":"modern-clean"}', false, true, NOW()),
(gen_random_uuid(), 'Fashion Boutique', 'fashion-boutique', 'Elegant theme for fashion and apparel stores', 'fashion', '👗', '{"colors":{"primary":"#E91E63","secondary":"#9C27B0","accent":"#FF4081","background":"#FFF5F8","text":"#2C2C2C"},"fonts":{"heading":"Playfair Display","body":"Lato"},"layout":"masonry","style":"elegant-luxury"}', false, true, NOW()),
(gen_random_uuid(), 'Beauty & Wellness', 'beauty-wellness', 'Elegant theme for beauty and cosmetics', 'beauty', '💄', '{"colors":{"primary":"#FF6B9D","secondary":"#C44569","accent":"#FFB6C1","background":"#FFF9FB","text":"#2D2D2D"},"fonts":{"heading":"Montserrat","body":"Raleway"},"layout":"elegant","style":"beauty-soft"}', false, true, NOW()),
(gen_random_uuid(), 'Tech Store', 'tech-store', 'Modern theme for electronics and gadgets', 'electronics', '💻', '{"colors":{"primary":"#2196F3","secondary":"#1976D2","accent":"#00BCD4","background":"#F5F7FA","text":"#1A1A1A"},"fonts":{"heading":"Roboto","body":"Open Sans"},"layout":"grid","style":"tech-modern"}', false, true, NOW()),
(gen_random_uuid(), 'Plumber Pro', 'plumber-pro', 'Professional theme for plumbing services', 'plumbing', '🔧', '{"colors":{"primary":"#1E88E5","secondary":"#1565C0","accent":"#42A5F5","background":"#F5F9FC","text":"#263238"},"fonts":{"heading":"Roboto Condensed","body":"Open Sans"},"layout":"service-booking","style":"professional-trust"}', false, true, NOW())
ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name", "description" = EXCLUDED."description", "configJson" = EXCLUDED."configJson";

-- 2. Insert Default Tenant (Anna Beauty Parlour)
INSERT INTO "tenants" ("id", "name", "slug", "email", "plan", "isActive", "primaryColor", "adminTheme", "currency", "updatedAt")
VALUES 
('d1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'Anna Beauty Parlour', 'anna-beauty', 'contact@annabeauty.com', 'pro', true, '#FF6B9D', 'obsidian', 'USD', NOW())
ON CONFLICT ("slug") DO UPDATE SET "name" = EXCLUDED."name", "email" = EXCLUDED."email";

-- 3. Insert Super Admin Users (Failsafe Admins)
-- password123: $2a$10$7R.v3fT.q.Y6zQfG.j.9j.O2xG7yA/2d8K8G/D8j8G8G8G8G8G8G
-- Lumina@2024: $2a$10$O0Wv7IqG9zF9k4N9K1z7u.Zz7G1z7G1z7G1z7G1z7G1z7G1z7G1z
INSERT INTO "users" ("id", "tenantId", "email", "password", "name", "role", "status", "updatedAt")
VALUES 
(gen_random_uuid(), 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'admin@example.com', '$2b$10$GrzLmIasCpBJ/tlZj1lR0eLmGp4GTCIXFKQjfFHJeycGM001Px5FG', 'Default Admin', 'SUPER_ADMIN', 'active', NOW()),
(gen_random_uuid(), 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'vipins702@gmail.com', '$2b$10$3paSq5.2uYvw1Z.w0I2tQevgwu7pM9YXVBE6bY7EaM9/ASLon2w5u', 'Vipin', 'SUPER_ADMIN', 'active', NOW())
ON CONFLICT ("tenantId", "email") DO UPDATE SET "password" = EXCLUDED."password", "role" = EXCLUDED."role";

-- 4. Insert Categories for Anna Beauty Parlour
INSERT INTO "categories" ("id", "tenantId", "name", "slug", "icon", "description", "isActive", "isFeatured", "displayOrder", "updatedAt")
VALUES 
('cat-hair-care', 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'Hair Care', 'hair-care', '💇', 'Professional hair treatments and styling', true, true, 0, NOW()),
('cat-skin-care', 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'Skin Care', 'skin-care', '✨', 'Facial treatments and skin care products', true, true, 1, NOW()),
('cat-makeup', 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'Makeup', 'makeup', '💄', 'Makeup services and cosmetics', true, true, 2, NOW()),
('cat-nail-care', 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'Nail Care', 'nail-care', '💅', 'Manicure, pedicure, and nail art', true, true, 3, NOW()),
('cat-spa', 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'Spa & Massage', 'spa-massage', '🧖', 'Relaxing spa treatments and massages', true, true, 4, NOW())
ON CONFLICT ("tenantId", "slug") DO NOTHING;

-- 5. Insert Products for Anna Beauty Parlour
INSERT INTO "products" ("id", "tenantId", "categoryId", "name", "slug", "description", "price", "comparePrice", "stock", "sku", "status", "isActive", "isFeatured", "updatedAt")
VALUES 
('prod-hair-cut', 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'cat-hair-care', 'Hair Cut & Styling', 'hair-cut-styling', 'Professional haircut with styling and blow dry', 35.00, 50.00, 100, 'ANNA-HC-001', 'published', true, true, NOW()),
('prod-hair-color', 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'cat-hair-care', 'Hair Coloring', 'hair-coloring', 'Full hair coloring with premium products', 85.00, 120.00, 100, 'ANNA-HC-002', 'published', true, true, NOW()),
('prod-facial', 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'cat-skin-care', 'Classic Facial', 'classic-facial', 'Deep cleansing facial with extraction and mask', 55.00, 75.00, 100, 'ANNA-SC-001', 'published', true, true, NOW()),
('prod-gold-facial', 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'cat-skin-care', 'Gold Facial', 'gold-facial', 'Luxury gold facial for radiant skin', 95.00, 130.00, 50, 'ANNA-SC-002', 'published', true, true, NOW()),
('prod-makeup', 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'cat-makeup', 'Party Makeup', 'party-makeup', 'Glamorous makeup for parties and events', 75.00, 100.00, 100, 'ANNA-MU-001', 'published', true, true, NOW()),
('prod-gel-mani', 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'cat-nail-care', 'Gel Manicure', 'gel-manicure', 'Long-lasting gel manicure', 40.00, 55.00, 100, 'ANNA-NC-001', 'published', true, true, NOW()),
('prod-massage', 'd1787c8a-785b-4e8c-9c7a-b4c17ec9c645', 'cat-spa', 'Full Body Massage', 'full-body-massage', 'Relaxing full body massage (60 min)', 80.00, 110.00, 50, 'ANNA-SP-001', 'published', true, true, NOW())
ON CONFLICT ("tenantId", "slug") DO NOTHING;

-- 6. Insert Product Images
INSERT INTO "product_images" ("id", "productId", "url", "alt", "isPrimary", "position")
VALUES 
(gen_random_uuid(), 'prod-hair-cut', '💇‍♀️', 'Hair Cut', true, 0),
(gen_random_uuid(), 'prod-hair-cut', '✂️', 'Styling', false, 1),
(gen_random_uuid(), 'prod-hair-color', '🎨', 'Hair Color', true, 0),
(gen_random_uuid(), 'prod-facial', '🧖‍♀️', 'Facial', true, 0),
(gen_random_uuid(), 'prod-gold-facial', '👑', 'Gold Facial', true, 0),
(gen_random_uuid(), 'prod-makeup', '💄', 'Makeup', true, 0),
(gen_random_uuid(), 'prod-gel-mani', '💅', 'Gel Manicure', true, 0),
(gen_random_uuid(), 'prod-massage', '💆‍♀️', 'Full Body Massage', true, 0);

-- 7. System Settings
INSERT INTO "system_settings" ("id", "key", "value", "group", "label", "updatedAt")
VALUES 
(gen_random_uuid(), 'site_name', 'Multi-Store CMS', 'general', 'Site Name', NOW()),
(gen_random_uuid(), 'allow_registration', 'true', 'auth', 'Allow Registration', NOW()),
(gen_random_uuid(), 'currency_symbol', '$', 'localization', 'Currency Symbol', NOW())
ON CONFLICT ("key") DO NOTHING;
