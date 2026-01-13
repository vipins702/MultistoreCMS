# ✅ QUICK FIX - RENDER ALL SECTIONS

Your theme config has 7 sections but we're only rendering some manually. 

## 🎯 **THE SOLUTION:**

Loop through `config.sections` and render each section type dynamically!

## 📋 **SECTIONS IN YOUR DATABASE:**

```json
{
  "sections": [
    { "type": "category-strip" },      // ✅ Rendering
    { "type": "product-grid" },         // ✅ Rendering  
    { "type": "product-slider" },       // ❌ MISSING
    { "type": "promo-banner" },         // ❌ MISSING
    { "type": "features" },             // ✅ Rendering
    { "type": "instagram-feed" },       // ❌ MISSING
    { "type": "newsletter" }            // ✅ Rendering
  ]
}
```

## 🔧 **WHAT TO ADD:**

Add these 3 section components:

### **1. Product Slider Component**
```tsx
{section.type === 'product-slider' && (
  <section className="py-12 lg:py-20 bg-white">
    <div className="max-w-7xl mx-auto px-4">
      <h2>{section.title}</h2>
      <div className="flex gap-4 overflow-x-auto">
        {products.map(product => (
          <ProductCard product={product} />
        ))}
      </div>
    </div>
  </section>
)}
```

### **2. Promo Banner Component**
```tsx
{section.type === 'promo-banner' && (
  <section className="py-20 bg-black text-white">
    <div className="max-w-7xl mx-auto px-4 text-center">
      <h2>{section.title}</h2>
      <p>{section.description}</p>
      <Link href={section.cta.href}>{section.cta.text}</Link>
    </div>
  </section>
)}
```

### **3. Instagram Feed Component**
```tsx
{section.type === 'instagram-feed' && (
  <section className="py-12 bg-white">
    <div className="max-w-7xl mx-auto px-4">
      <h2>{section.title}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
        {section.images?.map((img, idx) => (
          <img key={idx} src={img} className="aspect-square object-cover" />
        ))}
      </div>
    </div>
  </section>
)}
```

## 🚀 **IMPLEMENTATION:**

I'll create an **enhanced StorefrontClient** that renders ALL section types dynamically from the config.

**Creating now...**
