# 🔧 FIX THEME NOT SHOWING

## ❗ **ISSUE:**
Old theme still showing on storefront

## ✅ **SOLUTION:**

### **Step 1: Check Theme Status**
```bash
node scripts/check-theme-status.js
```

This shows:
- ✅ If theme exists in database
- ✅ If theme is assigned to tenant
- ✅ What's missing

---

### **Step 2: Update Theme (if needed)**
```bash
node scripts/update-beauty-theme.js
```

This will:
- ✅ Create/update beauty theme
- ✅ Add LUXE configuration
- ✅ Assign to Anna Beauty Parlour
- ✅ Activate theme

---

### **Step 3: Restart Server**
```bash
# Stop server (Ctrl+C if running)
# Then restart:
npm run dev
```

---

### **Step 4: Test**
Visit: `http://localhost:3000/store/anna-beauty-parlour`

You should see:
- ✅ Black & pink gradient background
- ✅ LUXE design sections
- ✅ New layout

---

## 🎯 **QUICK FIX:**

Run all in order:
```bash
# 1. Check status
node scripts/check-theme-status.js

# 2. Update theme
node scripts/update-beauty-theme.js

# 3. Restart server
npm run dev

# 4. Visit
http://localhost:3000/store/anna-beauty-parlour
```

---

## 📋 **WHAT I FIXED:**

1. ✅ Fixed theme config parsing (removed JSON.parse)
2. ✅ Created check script to diagnose
3. ✅ Updated store page to read theme properly

**Now the theme should load from database!**

---

**RUN:** `node scripts/check-theme-status.js` first to see current status! 🚀
