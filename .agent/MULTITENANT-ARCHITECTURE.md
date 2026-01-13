# 🏗️ MULTI-TENANT ARCHITECTURE & ROUTING GUIDE
**Date:** January 11, 2026  
**System:** Multi-Tenant E-Commerce SaaS with Super Admin

---

## 📋 **CURRENT ROUTING STRUCTURE:**

### **1. STOREFRONT (Tenant-Specific):**
```
URL Pattern: http://localhost:3000 OR http://custom-domain.com
Access: Public (no login required)

Routes:
/                          → Homepage (tenant storefront)
/shop                      → All products
/product/[slug]            → Product detail page
/category/[slug]           → Category page
/cart                      → Shopping cart
/checkout                  → Checkout page
/orders                    → Customer order history
```

### **2. CMS ADMIN (Tenant-Specific):**
```
URL Pattern: http://localhost:3000/admin
Access: Requires authentication (tenant admin/staff)

Routes:
/admin                     → Dashboard
/admin/products            → Products management
/admin/products/new        → Add product
/admin/products/[id]/edit  → Edit product
/admin/orders              → Orders management
/admin/customers           → Customers list
/admin/categories          → Categories management
/admin/themes              → Theme settings
/admin/settings            → Store settings
```

### **3. SUPER ADMIN (Platform-Wide):**
```
URL Pattern: http://localhost:3000/superadmin (NEEDS TO BE CREATED)
Access: Super admin only (manages all tenants)

Routes (TO BE CREATED):
/superadmin                → Platform dashboard
/superadmin/tenants        → All tenants list
/superadmin/tenants/new    → Create new tenant
/superadmin/users          → All users
/superadmin/billing        → Billing management
/superadmin/analytics      → Platform analytics
```

---

## 🔐 **CURRENT AUTHENTICATION STATUS:**

### ❌ **What's Missing:**
1. No actual authentication logic (login form doesn't work)
2. No session management
3. No protected routes
4. No logout functionality
5. No user roles check
6. No super admin area
7. No tenant switching

### ✅ **What Exists:**
1. Login page UI (`/login`)
2. Tenant detection by host
3. Database schema has `User` and `Tenant` models

---

## 🎯 **REQUIRED ARCHITECTURE:**

### **1. URL Structure:**

```
┌─────────────────────────────────────────────┐
│          PLATFORM LEVEL (Super Admin)        │
│  URL: admin.metastore.com/superadmin        │
│  OR: localhost:3000/superadmin              │
├─────────────────────────────────────────────┤
│     TENANT LEVEL (Individual Store)         │
│  URL: store1.com OR localhost:3000          │
│                                             │
│  ├── Storefront (Public)                   │
│  │   /, /shop, /product/[slug]             │
│  │                                          │
│  └── Admin Panel (Protected)               │
│      /admin, /admin/products, etc.         │
└─────────────────────────────────────────────┘
```

### **2. User Roles:**

```typescript
enum UserRole {
  SUPER_ADMIN    // Platform owner - manages all tenants
  TENANT_ADMIN   // Store owner - manages their store
  TENANT_STAFF   // Store employee - limited access
  CUSTOMER       // Shoppers - storefront only
}
```

### **3. Authentication Flow:**

```
Step 1: User visits /admin
   ↓
Step 2: Check if authenticated
   ↓ (No)
Step 3: Redirect to /login
   ↓
Step 4: User enters credentials
   ↓
Step 5: Verify email & password
   ↓
Step 6: Check user role & tenant
   ↓
Step 7: Create session
   ↓
Step 8: Redirect to appropriate dashboard
   - Super Admin → /superadmin
   - Tenant Admin → /admin (their tenant)
   - Customer → /
```

---

## 🔧 **IMPLEMENTATION NEEDED:**

### **Phase 1: Basic Authentication**

#### **A. Create Auth API:**
```
/api/auth/login          POST   - Authenticate user
/api/auth/logout         POST   - Destroy session
/api/auth/session        GET    - Get current user
/api/auth/register       POST   - Create new user
```

#### **B. Add Session Management:**
```typescript
// Using NextAuth or similar
Session {
  user: {
    id: string
    email: string
    name: string
    role: UserRole
    tenantId: string | null  // null for super admin
  }
  tenant: {
    id: string
    name: string
    slug: string
  } | null
}
```

#### **C. Protect Routes:**
```typescript
// Middleware for /admin/*
export async function middleware(request: NextRequest) {
  const session = await getSession();
  
  if (!session) {
    return NextResponse.redirect('/login');
  }
  
  // Check if user has access to this tenant
  if (session.user.role !== 'SUPER_ADMIN') {
    const tenantId = await getTenantIdFromHost(request);
    if (session.user.tenantId !== tenantId) {
      return NextResponse.redirect('/unauthorized');
    }
  }
  
  return NextResponse.next();
}
```

### **Phase 2: Super Admin Panel**

#### **Create Super Admin Routes:**
```
app/superadmin/
├── layout.tsx           # Super admin layout
├── page.tsx             # Platform dashboard
├── tenants/
│   ├── page.tsx         # All tenants
│   ├── [id]/
│   │   └── page.tsx     # Tenant details
│   └── new/
│       └── page.tsx     # Create tenant
└── users/
    └── page.tsx         # All users
```

### **Phase 3: Tenant Identification UI**

#### **Add to Admin Header:**
```tsx
// Show current tenant in CMS header
<div className="tenant-badge">
  <span className="tenant-icon">🏪</span>
  <div>
    <p className="tenant-name">{tenant.name}</p>
    <p className="tenant-id">ID: {tenant.id.slice(0, 8)}</p>
  </div>
</div>
```

#### **Add Login/Logout:**
```tsx
// Admin header user menu
<div className="user-menu">
  <button>
    <span>{user.name}</span>
    <span className="role-badge">{user.role}</span>
  </button>
  <div className="dropdown">
    <Link href="/admin/profile">Profile</Link>
    <Link href="/admin/settings">Settings</Link>
    <button onClick={handleLogout}>Logout</button>
  </div>
</div>
```

---

## 📝 **CURRENT vs NEEDED:**

### **Current State:**
```
✅ Tenant detection working
✅ UI for login exists
✅ Database models exist
❌ No actual authentication
❌ No session management
❌ No protected routes
❌ No logout button
❌ No tenant display in CMS
❌ No super admin panel
```

### **Needed State:**
```
✅ Tenant detection working
✅ UI for login exists
✅ Database models exist
✅ Working authentication with NextAuth
✅ Session management
✅ Protected admin routes
✅ Logout button in CMS header
✅ Tenant badge showing current store
✅ Super admin panel
✅ Role-based access control
```

---

## 🚀 **QUICK IMPLEMENTATION STEPS:**

### **Step 1: Install NextAuth**
```bash
npm install next-auth @auth/prisma-adapter bcrypt
npm install -D @types/bcrypt
```

### **Step 2: Setup NextAuth**
```typescript
// app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import prisma from "@/lib/prisma";

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      credentials: {
        email: {},
        password: {}
      },
      async authorize(credentials) {
        const user = await prisma.user.findUnique({
          where: { email: credentials.email },
          include: { tenant: true }
        });
        
        if (user && await bcrypt.compare(credentials.password, user.password)) {
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            tenantId: user.tenantId
          };
        }
        return null;
      }
    })
  ],
  pages: {
    signIn: '/login',
  },
  session: { strategy: "jwt" }
});

export { handler as GET, handler as POST };
```

### **Step 3: Add Logout Button**
```tsx
import { signOut } from "next-auth/react";

<button onClick={() => signOut()}>
  Logout
</button>
```

### **Step 4: Show Current Tenant**
```tsx
<div className="flex items-center gap-3">
  <div className="px-4 py-2 bg-indigo-50 rounded-xl">
    <p className="text-xs font-700 text-indigo-600">
      {tenant.name}
    </p>
  </div>
</div>
```

---

## 🎯 **EXPECTED RESULT:**

After implementation:

### **Scenario 1: Super Admin Login**
```
1. Super admin visits /superadmin
2. Redirected to /login
3. Login with super admin credentials
4. Session created with role: SUPER_ADMIN
5. Redirect to /superadmin
6. Can view all tenants
7. Can switch between tenant dashboards
8. Header shows: "Super Admin | Platform"
```

### **Scenario 2: Tenant Admin Login**
```
1. Tenant admin visits /admin
2. Redirected to /login
3. Login with store credentials
4. Session created with role: TENANT_ADMIN, tenantId: xxx
5. Redirect to /admin
6. Can only access their tenant's data
7. Header shows: "Store Name | Admin"
8. Logout button visible
```

### **Scenario 3: Customer (Storefront)**
```
1. Customer visits /
2. No login required
3. Browse products
4. Add to cart
5. Checkout (may require account)
6. View orders at /orders (after login)
```

---

## 📋 **CHECKLIST:**

- [ ] Install NextAuth
- [ ] Create auth API routes
- [ ] Add session management
- [ ] Protect `/admin/*` routes
- [ ] Add logout button to CMS header
- [ ] Display current tenant in CMS
- [ ] Create super admin panel
- [ ] Add role-based access control
- [ ] Test all authentication flows

---

**Would you like me to implement this authentication system now?** 🔐

---

**END OF ARCHITECTURE GUIDE**
