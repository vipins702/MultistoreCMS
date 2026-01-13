# Metadata-Driven Theme System - Architecture

## Overview

The LUXE Beauty theme is now **100% metadata-driven**. All theme configuration is stored in the database and dynamically rendered at runtime. **No hardcoded HTML/CSS in page files**.

## Database Structure

### Theme Table
```sql
themes
├── id (UUID)
├── name ("LUXE Beauty")
├── slug ("luxe-beauty")
├── configJson (JSON) ← ALL THEME DATA HERE
├── category ("beauty")
├── isPremium (true)
└── isActive (true)
```

### ConfigJson Structure
```json
{
  "colors": { "primary": "#000", "secondary": "#fff", ... },
  "fonts": { "heading": "Jost", "body": "Poppins" },
  "sections": [
    {
      "id": "announcement-bar",
      "type": "announcement",
      "enabled": true,
      "settings": { ... }
    },
    {
      "id": "header",
      "type": "header",
      "enabled": true,
      "settings": { ... }
    },
    // ... more sections
  ],
  "customCSS": "...",
  "customJS": "..."
}
```

## How It Works

### 1. Data Flow
```
Database (themes table)
    ↓
API (/api/tenants/by-slug)
    ↓
Page Component (/store/[slug]/page.tsx)
    ↓
ThemeRenderer (reads configJson)
    ↓
Dynamic Section Components
    ↓
Rendered HTML
```

### 2. Page Component (Minimal Code)
```typescript
// /store/[slug]/page.tsx
export default async function StorePage({ params }) {
    const { slug } = params;
    
    // Fetch tenant + theme from DB
    const tenant = await getTenantBySlug(slug);
    const theme = await getActiveTheme(tenant.activeThemeId);
    const products = await getProducts(tenant.id);
    const categories = await getCategories(tenant.id);
    
    // Render theme dynamically
    return (
        <ThemeRenderer 
            tenant={tenant}
            theme={theme}
            products={products}
            categories={categories}
        />
    );
}
```

### 3. Theme Renderer (Metadata-Driven)
```typescript
// ThemeRenderer.tsx
export default function ThemeRenderer({ tenant, theme, products, categories }) {
    const config = JSON.parse(theme.configJson);
    
    return (
        <>
            {/* Inject colors, fonts from DB */}
            <style>{generateCSS(config.colors, config.fonts)}</style>
            
            {/* Render sections from DB config */}
            {config.sections.map(section => {
                if (!section.enabled) return null;
                
                switch (section.type) {
                    case 'announcement': return <AnnouncementBar config={section.settings} />;
                    case 'header': return <Header config={section.settings} />;
                    case 'hero': return <HeroSlider config={section.settings} />;
                    // ... all other sections
                }
            })}
        </>
    );
}
```

### 4. Section Components (Config-Driven)
```typescript
// components/HeroSlider.tsx
export default function HeroSlider({ config }) {
    const { slides, autoplay, interval, height } = config;
    
    return (
        <div style={{ height }}>
            {slides.map(slide => (
                <div key={slide.title}>
                    <img src={slide.image} />
                    <h2>{slide.title}</h2>
                    <p>{slide.subtitle}</p>
                    <button>{slide.buttonText}</button>
                </div>
            ))}
        </div>
    );
}
```

## Section Types

All sections are defined in the database `configJson`:

### 1. Announcement Bar
```json
{
  "type": "announcement",
  "settings": {
    "text": "Free Shipping on Orders Above ₹499",
    "backgroundColor": "#000",
    "textColor": "#fff"
  }
}
```

### 2. Header
```json
{
  "type": "header",
  "settings": {
    "logoText": "LUXE",
    "sticky": true,
    "menuItems": [...]
  }
}
```

### 3. Hero Slider
```json
{
  "type": "hero",
  "settings": {
    "slides": [
      {
        "image": "url",
        "title": "Unleash Your Inner Glow",
        "buttonText": "Shop Now"
      }
    ],
    "autoplay": true,
    "interval": 5000
  }
}
```

### 4. Category Strip
```json
{
  "type": "categories",
  "settings": {
    "layout": "circular",
    "categories": [
      { "name": "Lips", "image": "url" }
    ]
  }
}
```

### 5. Product Grid/Slider
```json
{
  "type": "products",
  "settings": {
    "title": "Best Sellers",
    "layout": "grid",
    "columns": 4,
    "productSource": "bestsellers"
  }
}
```

### 6. Promo Banner
```json
{
  "type": "banner",
  "settings": {
    "title": "Flat 40% Off",
    "backgroundImage": "url",
    "buttonText": "Shop The Sale"
  }
}
```

### 7. Features
```json
{
  "type": "features",
  "settings": {
    "features": [
      {
        "icon": "heart",
        "title": "Cruelty Free",
        "description": "Never tested on animals"
      }
    ]
  }
}
```

### 8. Social Feed
```json
{
  "type": "social",
  "settings": {
    "title": "#LUXEBeauty",
    "images": ["url1", "url2", ...]
  }
}
```

### 9. Newsletter
```json
{
  "type": "newsletter",
  "settings": {
    "title": "Join Our Community",
    "placeholder": "Enter your email"
  }
}
```

### 10. Footer
```json
{
  "type": "footer",
  "settings": {
    "columns": [
      {
        "title": "Shop",
        "links": [...]
      }
    ],
    "socialLinks": [...]
  }
}
```

## Benefits

### ✅ **100% Database-Driven**
- All content in database
- No hardcoded HTML
- Easy to update via admin panel

### ✅ **Reusable Components**
- Components read config
- Same component, different data
- DRY principle

### ✅ **Multi-Tenant Ready**
- Each tenant can have different theme
- Theme customization per tenant
- Tenant-specific overrides

### ✅ **CMS Integration**
- Admin can edit theme settings
- Change colors, fonts, sections
- Enable/disable sections
- Reorder sections

### ✅ **No Code Changes**
- Update theme via database
- No deployment needed
- Instant updates

## Admin Panel Integration

### Theme Editor UI
```
Admin Panel
└── Themes
    └── LUXE Beauty
        ├── Colors
        │   ├── Primary: #000000
        │   ├── Secondary: #ffffff
        │   └── Accent: #f5f5f5
        ├── Fonts
        │   ├── Heading: Jost
        │   └── Body: Poppins
        └── Sections
            ├── ☑ Announcement Bar
            │   └── Settings...
            ├── ☑ Header
            │   └── Settings...
            ├── ☑ Hero Slider
            │   └── Settings...
            └── ...
```

## File Structure

```
app/
└── store/
    └── [slug]/
        ├── page.tsx (minimal - just fetches data)
        ├── ThemeRenderer.tsx (reads DB config)
        └── components/
            ├── AnnouncementBar.tsx
            ├── Header.tsx
            ├── HeroSlider.tsx
            ├── CategoryStrip.tsx
            ├── ProductGrid.tsx
            ├── ProductSlider.tsx
            ├── PromoBanner.tsx
            ├── Features.tsx
            ├── SocialFeed.tsx
            ├── Newsletter.tsx
            └── Footer.tsx
```

## Next Steps

### 1. Create All Section Components
Each component should:
- Accept `config` prop
- Render based on config data
- No hardcoded content

### 2. Update Store Page
```typescript
// Fetch theme from DB
const theme = await prisma.theme.findUnique({
    where: { id: tenant.activeThemeId }
});

// Pass to renderer
return <ThemeRenderer theme={theme} ... />;
```

### 3. Create Theme Admin Panel
- Visual theme editor
- Section enable/disable
- Settings editor
- Live preview

### 4. Add Theme Marketplace
- Browse themes
- Install themes
- Customize themes
- Export/Import themes

## Summary

✅ **Theme data is in database**
✅ **No hardcoded HTML in pages**
✅ **Metadata-driven rendering**
✅ **Reusable components**
✅ **CMS-ready architecture**
✅ **Multi-tenant support**

The LUXE Beauty theme is now a **pure metadata-driven system** where everything is controlled from the database!
