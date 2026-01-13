# 🎨 THEME CREATION PROMPT FOR LLM
**Purpose:** Generate a modern, premium beauty & wellness theme that aligns with existing CMS design system  
**Date:** January 11, 2026

---

## 📋 **COPY THIS PROMPT TO ANOTHER LLM:**

```
I need you to create a premium, modern beauty & wellness e-commerce theme that aligns with my existing CMS design system.

## CURRENT DESIGN SYSTEM:

### Typography:
- Primary Font: "Plus Jakarta Sans"
- Weights: 400, 500, 600, 700, 800
- Font Classes: font-500, font-600, font-700, font-800

### Color System:
- Primary: Indigo (#6366f1)
- Gradients: gradient-primary (indigo to purple)
- Success: Emerald (#10b981)
- Error: Rose (#ef4444)
- Warning: Amber (#f59e0b)

### Shadow System:
- shadow-card: 0 4px 6px rgba(0,0,0,0.04)
- shadow-card-hover: 0 20px 40px rgba(0,0,0,0.08)
- shadow-primary: 0 8px 24px rgba(99,102,241,0.25)
- shadow-icon: 0 4px 12px rgba(0,0,0,0.1)

### Border Radius:
- Small: 8px (rounded-lg)
- Medium: 12px (rounded-xl)
- Large: 16px (rounded-2xl)
- Extra Large: 24px (rounded-3xl)

### Component Patterns (MUST MAINTAIN):
1. **Cards:** White background, rounded-2xl, border border-slate-200, shadow-card
2. **Buttons:** 
   - Primary: gradient-primary, rounded-xl, shadow-primary
   - Secondary: bg-slate-100, text-slate-700, rounded-xl
3. **Input Fields:** bg-slate-50, border border-slate-200, rounded-xl, focus:ring-2 focus:ring-indigo-500
4. **Badges:** px-3 py-1, rounded-lg, text-xs font-700 uppercase

### Animations (MUST USE):
- fade-in: opacity 0→1, transform translateY(20px→0)
- slide-in-right: transform translateX(100%→0)
- btn-hover: transform scale(1→1.02)
- icon-scale: transform scale on hover
- card-hover: shadow transition on hover

### Layout Constraints:
- Max width: 7xl (1280px)
- Padding: px-4 sm:px-6 lg:px-8
- Gap spacing: gap-3, gap-4, gap-6, gap-8
- Responsive grid: grid-cols-1 md:grid-cols-2 xl:grid-cols-3/4

## BEAUTY THEME REQUIREMENTS:

### Color Palette:
Create a sophisticated beauty/wellness color scheme with:
- Primary: Soft pink/rose gold (#E8B4B8 or similar)
- Secondary: Warm nude/beige
- Accent: Gold/champagne metallic
- Background: Very light pink/cream (#FFF5F7)
- Text: Deep charcoal (#2D2D2D)

### Visual Style:
- Elegant, feminine, luxurious
- Clean with ample white space
- Soft gradients (no harsh colors)
- Rounded corners (30px+ for hero sections)
- Subtle drop shadows
- Glassmorphism effects

### Storefront Pages to Design:
1. Homepage (app/page.tsx)
2. Product Detail Page (already exists - ProductClient.tsx)
3. Shop/Category Page
4. Cart Page
5. Checkout Page

### Design Elements:
- Hero section with overlapping elements
- Product cards with hover effects (scale, shadow)
- Category cards with icons/images
- Trust badges (premium quality, secure, fast shipping)
- Newsletter signup
- Testimonials section (optional)

### Must Include:
- Mobile-first responsive design
- Smooth animations and transitions
- Image zoom on product pages
- Quick view modals
- Toast notifications integration
- Loading states
- Empty states

## CMS CONSISTENCY REQUIREMENTS:

The theme MUST match the CMS admin panel's design:
- Same font family (Plus Jakarta Sans)
- Same rounded corners (xl, 2xl, 3xl)
- Same shadow system
- Same color for primary actions (can be your beauty theme color)
- Same spacing system (gap-3, gap-4, gap-6)
- Same component structure (white cards, borders)

## OUTPUT FORMAT:

Please provide:

1. **Color Configuration JSON:**
```json
{
  "colors": {
    "primary": "#E8B4B8",
    "secondary": "#F5E6E8",
    "accent": "#D4AF37",
    "background": "#FFF5F7",
    "text": {
      "primary": "#2D2D2D",
      "secondary": "#6B6B6B",
      "muted": "#9CA3AF"
    }
  }
}
```

2. **Component Examples:**
- Product card component (JSX + Tailwind)
- Hero section (JSX + Tailwind)
- Category card (JSX + Tailwind)

3. **CSS Custom Utilities:**
Any custom gradients, animations, or effects needed

4. **Implementation Notes:**
- Which files to modify
- How to integrate with existing design system
- Any new global CSS needed

## INSPIRATION:
Think: Glossier, Fenty Beauty, Rare Beauty
Style: Modern, clean, premium, Instagram-worthy
NOT: Overly traditional, outdated, cluttered

Please create a cohesive, production-ready design that maintains the existing CMS structure while elevating the beauty brand aesthetic.
```

---

## 📂 **CURRENT PROJECT STRUCTURE:**

### **Storefront Files (Theme):**
```
app/
├── page.tsx                    # Homepage (main storefront)
├── shop/page.tsx              # All products listing
├── product/[slug]/
│   ├── page.tsx               # Server component
│   └── ProductClient.tsx      # Product detail UI
├── category/[slug]/page.tsx   # Category page
├── cart/page.tsx              # Shopping cart
└── checkout/page.tsx          # Checkout flow

components/
└── (storefront components)    # Reusable components
```

### **CMS Admin Files (DON'T CHANGE):**
```
app/admin/
├── layout.tsx                 # CMS layout (keep as-is)
├── page.tsx                   # Dashboard
├── products/page.tsx          # Products management
└── orders/page.tsx            # Orders management

components/admin/
├── ProductQuickViewDrawer.tsx # Keep design
├── ConfirmModal.tsx           # Keep design
└── ToastProvider.tsx          # Keep design
```

### **Global Styles:**
```
app/globals.css                # Global CSS, animations, utilities
```

---

## 🎨 **CURRENT DESIGN TOKENS:**

### **Fonts:**
```css
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

font-family: 'Plus Jakarta Sans', sans-serif;
```

### **Gradients:**
```css
.gradient-primary {
    background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
}

.gradient-blue { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); }
.gradient-purple { background: linear-gradient(135deg, #a855f7 0%, #7c3aed 100%); }
.gradient-emerald { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
.gradient-orange { background: linear-gradient(135deg, #f97316 0%, #ea580c 100%); }
```

### **Animations:**
```css
@keyframes fadeIn {
    from { opacity: 0; transform: translateY(20px); }
    to { opacity: 1; transform: translateY(0); }
}

.fade-in { animation: fadeIn 0.6s ease-out; }
.btn-hover { transition: transform 0.2s, box-shadow 0.2s; }
.btn-hover:hover { transform: scale(1.02); }
```

---

## 🔧 **HOW TO IMPLEMENT THE NEW THEME:**

### **Step 1: Receive Design from LLM**
- Get color palette
- Get component code
- Get CSS utilities

### **Step 2: Update Global CSS**
```css
/* Add beauty theme colors to app/globals.css */
.gradient-beauty-primary {
    background: linear-gradient(135deg, #E8B4B8 0%, #F5E6E8 100%);
}

.beauty-card {
    background: #FFF5F7;
    border: 1px solid #F5E6E8;
}
```

### **Step 3: Update Storefront Pages**
Replace content in:
- `app/page.tsx` → New hero, products, categories
- `app/shop/page.tsx` → New product grid
- `app/product/[slug]/ProductClient.tsx` → Keep structure, update colors

### **Step 4: Test**
- Check responsive design
- Test all interactions
- Verify CMS still works
- Check color contrast (accessibility)

---

## ✅ **WHAT STAYS THE SAME (CMS):**

DO NOT CHANGE:
- `/admin/*` pages design
- Plus Jakarta Sans font
- Component structure (cards, buttons, inputs)
- Shadow system
- Border radius system
- Animation classes
- Toast notifications
- Modal designs
- Drawer components

---

## 🎯 **WHAT CHANGES (Storefront):**

CAN CHANGE:
- Color palette (to beauty theme)
- Hero section design
- Product card styling
- Typography sizing
- Background colors
- Gradients
- Imagery style
- Section layouts
- Trust badges style

---

## 📝 **EXAMPLE PROMPT FOR SPECIFIC COMPONENT:**

If you want just the homepage:
```
Using the design system above, create a premium beauty & wellness homepage (app/page.tsx) with:
- Elegant hero section with soft pink background
- Featured products grid
- Category showcase
- Newsletter signup
- Trust badges

Use Plus Jakarta Sans font, rounded-2xl cards, and maintain the shadow system.
Provide complete JSX code with Tailwind CSS classes.
```

---

## 🚀 **RESULT:**
After implementing the new theme from LLM:
- Storefront will have beautiful beauty brand aesthetic
- CMS admin stays consistent and professional
- Everything works together cohesively
- Production-ready code

---

**Copy the main prompt above and paste it into Claude, ChatGPT, or any LLM to get your enhanced beauty theme!** 🎨

---

**END OF THEME CREATION GUIDE**
