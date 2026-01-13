# 🔍 STOREFRONT DEBUGGING GUIDE
**Issue:** Store view not loading  
**Date:** January 11, 2026

---

## 🎯 **HOW TO DEBUG:**

### **Step 1: Check Browser Console**
1. Open your browser (Chrome/Edge)
2. Press `F12` to open Developer Tools
3. Go to **Console** tab
4. Navigate to a product page
5. Look for these logs:

```
✅ Expected logs:
🔍 [Product Page] Loading product with slug: product-name
🏢 [Product Page] Tenant: Your Store Name
📦 [Product Page] Product found: Product Name
🖼️ [Product Page] Images: 3
📁 [Product Page] Category: Category Name
✅ [Product Page] Rendering ProductClient

❌ Error logs to watch for:
❌ [Product Page] No tenant found for host: localhost:3000
❌ [Product Page] Product not found for slug: product-name
❌ [Product Page] Error: [error message]
```

---

### **Step 2: Check Terminal/Server Console**
In your terminal where `npm run dev` is running, you should see:
```
🔍 [Product Page] Loading product with slug: xyz
🏢 [Product Page] Tenant: Store Name
📦 [Product Page] Product found: Product Name
```

---

### **Step 3: Test URLs**

#### **Test 1: Homepage**
```
URL: http://localhost:3000
Expected: Store homepage loads with products
```

#### **Test 2: Product Page**
```
URL: http://localhost:3000/product/[product-slug]  
Expected: Product detail page with gallery and Add to Cart
```

#### **Test 3: Shop Page**
```
URL: http://localhost:3000/shop
Expected: List of all products
```

---

## 🐛 **COMMON ISSUES & FIXES:**

### **Issue 1: "Product Not Found"**
**Symptoms:** 404 page or "Product Not Found" message

**Causes:**
- Product doesn't exist in database
- Product is inactive (`isActive: false`)
- Wrong slug in URL

**Fix:**
1. Go to `/admin/products`
2. Check if products exist
3. Make sure product is Active (not Inactive)
4. Copy the exact slug from admin panel
5. Use that slug in URL: `/product/[exact-slug]`

---

### **Issue 2: "No Tenant Found"**
**Symptoms:** Blank page or redirect to "Create Store"

**Causes:**
- No store created yet
- Database connection issue

**Fix:**
1. Check if you've created a tenant/store
2. Go to `/admin` to set up store
3. Run database migration: `npx prisma db push`

---

### **Issue 3: Product Page Crashes**
**Symptoms:** White screen, React error

**Causes:**
- Missing data (images, category)
- JavaScript error in ProductClient

**Fix:**
- Check browser console for errors
- All null-safety checks are in place now
- Should show fallback UI instead of crashing

---

###** Issue 4: Images Not Showing**
**Symptoms:** 📦 emoji instead of images

**Causes:**
- Product has no images
- Image URLs are invalid

**Expected Behavior:**
- Shows 📦 emoji as fallback
- No crash, page still works
- This is normal if product has no images

---

## 📱 **TESTING CHECKLIST:**

Run through these tests in order:

### ✅ **Test 1: Can I access homepage?**
- [ ] Navigate to `http://localhost:3000`
- [ ] Homepage loads with store name
- [ ] Can see products or "Coming Soon"
- [ ] Header shows cart icon

### ✅ **Test 2: Can I visit /admin?**
- [ ] Navigate to `/admin`
- [ ] Dashboard loads
- [ ] See product/order counts
- [ ] No errors in console

### ✅ **Test 3: Can I view products list in admin?**
- [ ] Go to `/admin/products`
- [ ] See list of products
- [ ] Can click "Quick View"
- [ ] Drawer opens with product details

### ✅ **Test 4: Can I view product on storefront?**
- [ ] From homepage, click a product
- [ ] Product page loads
- [ ] See image gallery
- [ ] See "Add to Cart" button
- [ ] Can select quantity

### ✅ **Test 5: Can I add to cart?**
- [ ] Click "Add to Cart"
- [ ] See toast notification
- [ ] Cart badge updates (shows number)
- [ ] Click cart icon
- [ ] See product in cart

---

## 🚀 **QUICK FIXES:**

### **If nothing loads:**
```bash
# 1. Stop the server (Ctrl+C)
# 2. Clear Next.js cache
rm -rf .next

# 3. Restart
npm run dev
```

### **If database issues:**
```bash
# Push schema to database
npx prisma db push

# Check database
npx prisma studio
```

### **If port 3000 in use:**
```bash
# Kill process on port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID [PID_NUMBER] /F

# Then restart
npm run dev
```

---

## 📋 **WHAT TO SHARE FOR DEBUGGING:**

If it's still not working, share:

1. **Browser Console Output** (F12 → Console → screenshot)
2. **Terminal Output** (where npm run dev is running)
3. **URL you're trying to visit**
4. **What you see on screen** (screenshot)
5. **Any error messages**

---

## ✅ **IMPROVEMENTS MADE:**

1. ✅ Added comprehensive console logging
2. ✅ Added try-catch error handling
3. ✅ Made all data null-safe
4. ✅ Added fallback UI for missing data
5. ✅ Added product/tenant validation
6. ✅ Added detailed error messages

---

**The product page should now load! Check the console logs to see what's happening.** 🔍

---

**END OF DEBUG GUIDE**
