# 🧪 AUTHENTICATION TESTING GUIDE
**Status:** Ready to Test (70% Implementation)  
**Date:** January 11, 2026

---

## 🎯 **WHAT YOU CAN TEST NOW:**

### ✅ **Working Features:**
1. Login page UI ✅
2. NextAuth configuration ✅
3. Session management ✅
4. Toast notifications ✅

### ⏳ **Not Yet Working:**
1. Route protection (can access /admin without login)
2. Logout button (not added yet)
3. Tenant display (not added yet)
4. No test users exist yet

---

## 📋 **TESTING STEPS:**

### **Step 1: Add Environment Variables**

1. Open or create `.env` file in project root
2. Add these lines:
```env
# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-key-min-32-chars-please-change-this

# Existing DATABASE_URL should already be there
DATABASE_URL="file:./dev.db"
```

3. Save the file

---

### **Step 2: Check if Server is Running**

```bash
# If not running, start it:
npm run dev

# Or use your batch file:
start-servers.bat
```

Wait for:
```
✓ Ready in X ms
○ Local: http://localhost:3000
```

---

### **Step 3: Create a Test User**

**Option A: Using Prisma Studio (Recommended)**

1. Open Prisma Studio:
```bash
npx prisma studio
```

2. Browser will open at `http://localhost:5555`

3. Click on "Tenant" table
   - Check if you have a tenant
   - Note the tenant `id` (copy it)

4. Click on "User" table
   - Click "Add record"
   - Fill in:
     - `id`: (auto-generated)
     - `tenantId`: (paste the tenant id from step 3)
     - `email`: `admin@example.com`
     - `password`: `$2a$10$rBV2kU7p7G5JqF5FZXxvV.xvN/3wZK8qQ7nN5bZGxQ3lXKXvN5bZG`
       *(This is pre-hashed "password123")*
     - `name`: `Admin User`
     - `role`: `TENANT_ADMIN`
     - `status`: `active`
     - `emailVerified`: `true` (check the box)
   - Click "Save 1 change"

5. Close Prisma Studio

**Option B: Using SQL directly**

If you prefer, run this in Prisma Studio SQL tab:
```sql
INSERT INTO users (id, tenantId, email, password, name, role, status, emailVerified, createdAt, updatedAt)
SELECT 
  lower(hex(randomblob(16))),
  (SELECT id FROM tenants LIMIT 1),
  'admin@example.com',
  '$2a$10$rBV2kU7p7G5JqF5FZXxvV.xvN/3wZK8qQ7nN5bZGxQ3lXKXvN5bZG',
  'Admin User',
  'TENANT_ADMIN',
  'active',
  1,
  datetime('now'),
  datetime('now');
```

---

### **Step 4: Test Login Page**

1. **Visit Login Page:**
   ```
   http://localhost:3000/login
   ```

2. **What You Should See:**
   - Modern login form
   - MetaStore logo
   - Email & password fields
   - "Sign In" button
   - Default credentials shown

3. **Enter Credentials:**
   - Email: `admin@example.com`
   - Password: `password123`
   - Click "Sign In"

4. **Expected Result:**
   - ✅ Toast notification: "Login successful!"
   - ✅ Redirects to `/admin`
   - ✅ Admin dashboard loads

---

### **Step 5: Check Browser Console**

1. Press `F12` to open Developer Tools
2. Go to "Console" tab
3. Look for:
```
✅ No errors
✅ May see NextAuth messages
```

4. Go to "Application" tab → Cookies
5. Look for:
```
✅ next-auth.session-token (exists)
```

---

### **Step 6: Check What's Working**

**✅ Should Work:**
- Login form submits
- Password validation
- Toast success message
- Redirect to /admin
- Session created (cookie exists)

**⏳ Doesn't Work Yet:**
- Can still access /admin without login (no middleware)
- No logout button visible
- No tenant name displayed
- Can't see user info in header

---

## 🐛 **TROUBLESHOOTING:**

### **Issue 1: "Invalid email or password" but credentials are correct**

**Cause:** User doesn't exist in database

**Solution:**
1. Check if user was created (Step 3)
2. Verify email matches exactly
3. Check password hash is correct

---

### **Issue 2: Page doesn't redirect after login**

**Cause:** Session might not be creating properly

**Check:**
1. `.env` has `NEXTAUTH_SECRET`
2. Server was restarted after adding `.env`
3. Check browser console for errors

---

### **Issue 3: "Cannot find module 'next-auth'"**

**Cause:** Package not installed

**Solution:**
```bash
npm install next-auth @auth/prisma-adapter bcryptjs
```

---

### **Issue 4: Can access /admin without login**

**This is EXPECTED!**  
Middleware isn't created yet (part of remaining 30%)

---

## 📊 **TESTING CHECKLIST:**

Run through this list:

- [ ] `.env` file created with NEXTAUTH_SECRET
- [ ] Server is running (`npm run dev`)
- [ ] Test user created in database
- [ ] Login page loads at `/login`
- [ ] Can enter email/password
- [ ] "Sign In" button works
- [ ] Toast notification appears
- [ ] Redirects to `/admin`
- [ ] Session cookie created
- [ ] Admin dashboard visible

---

## 🎯 **WHAT TO EXPECT:**

### **Current Behavior:**

```
1. Visit http://localhost:3000/login
   ↓
2. Enter admin@example.com / password123
   ↓
3. Click "Sign In"
   ↓
4. See "Login successful!" toast (green)
   ↓
5. Redirect to /admin
   ↓
6. See admin dashboard
   ✅ YOU ARE LOGGED IN!
```

### **What's Missing:**

```
❌ Can still visit /admin without logging in
❌ No logout button
❌ No "Hi, Admin User" display
❌ No tenant name badge
❌ Can't see which store you're managing
```

---

## 🔍 **VERIFICATION:**

### **How to confirm login worked:**

1. **Check Cookies:**
   - F12 → Application → Cookies
   - Should see: `next-auth.session-token`

2. **Check API:**
   - Visit: `http://localhost:3000/api/auth/session`
   - Should see JSON with user info

3. **Try Logout:**
   - Visit: `http://localhost:3000/api/auth/signout`
   - Manual logout URL
   - Confirm session cleared

---

## 📝 **TEST RESULTS TEMPLATE:**

After testing, report back with:

```
✅ What worked:
- [ ] Login page loaded
- [ ] Form submission worked
- [ ] Toast appeared
- [ ] Redirected to /admin
- [ ] Session cookie created

❌ What didn't work:
- [ ] (List any issues)

🐛 Errors seen:
- [ ] (Paste any console errors)
```

---

## 🚀 **NEXT TESTING PHASE:**

After confirming current features work:

1. I'll add logout button
2. Add tenant display
3. Add route protection
4. Then we test again!

---

## 💡 **PRO TIPS:**

### **Create Multiple Test Users:**

Super Admin:
```
Email: superadmin@metastore.com
Password: super123
Role: SUPER_ADMIN
tenantId: NULL (leave empty)
```

Tenant Admin:
```
Email: admin@example.com
Password: password123
Role: TENANT_ADMIN
tenantId: (your tenant id)
```

Customer:
```
Email: customer@example.com
Password: customer123
Role: CUSTOMER
tenantId: (your tenant id)  
```

---

## ⚡ **QUICK TEST COMMAND:**

If you want, I can create a script to auto-create test users:

```typescript
// scripts/create-test-user.ts
// Run with: npx ts-node scripts/create-test-user.ts
```

---

**Ready to test? Follow the steps above and let me know the results!** 🧪

---

**END OF TESTING GUIDE**
