# ⚡ QUICK FIX - RUN MANUALLY

## 🎯 **WHAT TO DO:**

Your database has drift. Run these commands:

---

### **Option 1: Push Schema (Recommended - No Data Loss)**
```bash
npx prisma db push
```

This updates the database schema without resetting.

---

### **Option 2: Reset Database (Clean Start)**
```bash
npx prisma migrate reset
```

⚠️ **Warning:** This deletes all data!

---

### **Then Run Update:**
```bash
node update-theme.js
```

---

## 📋 **MANUAL STEPS:**

### **Step 1: Update Schema**
```bash
cd "d:\VSCODE\Ecommerec Figma\ecommerce-saas"
npx prisma db push
```

### **Step 2: Run Theme Update**
```bash
node update-theme.js
```

Expected output:
```
🎨 Updating theme configuration in database...
   Theme ID: 2e8ea272-aadc-4c5c-a0c3-be7277d87f81
✅ Theme configuration updated in database
   Name: Beauty & Wellness
   Version: 2.0.0
   Sections: 6

🏪 Active for 1 tenant(s):
   - Anna Beauty Parlour

🎉 Update complete!
```

### **Step 3: Restart Server**
```bash
npm run dev
```

### **Step 4: Test**
Visit: `http://localhost:3000/store/anna-beauty-parlour`

---

## ✅ **RESULT:**

After running, you'll have:
- ✅ `version` field in themes table
- ✅ Updated `configJson` with LUXE theme
- ✅ Theme version 2.0.0
- ✅ All sections configured
- ✅ Storefront shows new theme

---

**RUN:** `npx prisma db push` then `node update-theme.js` 🚀

---

**END OF GUIDE**
