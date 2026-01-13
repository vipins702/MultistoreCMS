# 🎨 UPDATE BEAUTY THEME - QUICK GUIDE

## ⚡ **QUICK START:**

```bash
# Run this command to update beauty theme
node scripts/update-beauty-theme.js
```

**This script will:**
1. ✅ Update existing beauty theme in database
2. ✅ Add LUXE configuration
3. ✅ Auto-assign to all beauty tenants
4. ✅ Activate theme for them

---

## 🎯 **WHAT IT DOES:**

### **Finds/Creates Theme:**
- Looks for "beauty-wellness" theme
- If exists → Updates with LUXE config
- If not → Creates new theme

### **LUXE Configuration Includes:**
```json
{
  "colors": {
    "primary": "#000000",
    "background": "#FFF5F7"
  },
  "sections": [
    "Hero Banner",
    "Category Strip",
    "Product Grid",
    "Promo Banner",
    "Newsletter"
  ]
}
```

### **Auto-Assigns to Tenants:**
- Finds all beauty/wellness tenants
- Assigns LUXE theme
- Activates it
- Done!

---

## 📋 **EXPECTED OUTPUT:**

```
🎨 Updating Beauty & Wellness theme...
✅ Updated existing Beauty & Wellness theme
   Theme ID: abc-123
   Slug: beauty-wellness
   Version: 2.0.0

🏪 Found 2 beauty/wellness tenants
   ✅ Assigned theme to: Anna Beauty Parlour
   ✅ Activated theme for: Wellness Store

🎉 Beauty theme update complete!

💡 Visit your storefront to see the new LUXE theme!
```

---

## 🧪 **TEST AFTER RUNNING:**

```bash
# 1. Run update script
node scripts/update-beauty-theme.js

# 2. Start server (if not running)
npm run dev

# 3. Visit storefront
http://localhost:3000/store/anna-beauty-parlour

# 4. See LUXE theme applied!
```

---

## ✅ **WHAT YOU'LL SEE:**

- ✅ LUXE colors (black & pink gradient)
- ✅ Structured sections
- ✅ Professional layout
- ✅ Your products from CMS
- ✅ Beauty-themed design

---

**RUN NOW:** `node scripts/update-beauty-theme.js` 🚀

---

**END OF GUIDE**
