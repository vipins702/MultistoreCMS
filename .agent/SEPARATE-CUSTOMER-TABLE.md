# Separate Customer Table - Implementation Summary

## Changes Made

### 1. Database Schema Updates (`prisma/schema.prisma`)

#### Created New Customer Model
```prisma
model Customer {
  id        String   @id @default(uuid())
  tenantId  String
  tenant    Tenant   @relation(fields: [tenantId], references: [id], onDelete: Cascade)
  
  email     String
  name      String?
  phone     String?
  
  status    String   @default("active")
  emailVerified Boolean @default(false)
  
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  // Relations
  addresses Address[]
  orders    Order[]
  wishlist  Wishlist[]
  cartItems CartItem[]
  reviews   Review[]
  
  @@unique([tenantId, email])
  @@map("customers")
}
```

#### Updated User Model (Admin Only)
```prisma
model User {
  id        String   @id @default(uuid())
  tenantId  String
  email     String
  password  String  // Required for admin login
  name      String?
  phone     String?
  avatar    String?
  
  role      UserRole @default(TENANT_ADMIN)
  status    String   @default("active")
  
  @@unique([tenantId, email])
  @@map("users")
}

enum UserRole {
  SUPER_ADMIN
  TENANT_ADMIN
  // CUSTOMER removed - now in separate table
}
```

#### Updated Related Models
- **Address**: `userId` → `customerId`
- **Order**: `userId` → `customerId`
- **CartItem**: `userId` → `customerId`
- **Wishlist**: `userId` → `customerId`
- **Review**: `userId` → `customerId`

### 2. API Updates

#### `/app/api/orders/route.ts`
**Before:**
```typescript
let user = await prisma.user.findFirst({
    where: { email: customerEmail, tenantId },
});

if (!user) {
    user = await prisma.user.create({
        data: {
            email: customerEmail,
            name: customerName || "Guest",
            tenantId,
            role: "CUSTOMER",
            password: "",
        },
    });
}
```

**After:**
```typescript
let customer = await prisma.customer.findFirst({
    where: { email: customerEmail, tenantId },
});

if (!customer) {
    customer = await prisma.customer.create({
        data: {
            email: customerEmail,
            name: customerName || "Guest",
            phone: customerPhone,
            tenantId,
        },
    });
}
```

#### `/app/api/orders/[id]/route.ts`
- Changed `user: true` → `customer: true` in includes

### 3. Frontend Updates

#### `/app/store/[slug]/orders/[orderId]/page.tsx`
- Changed `order.user?.name` → `order.customer?.name`
- Changed `order.user?.email` → `order.customer?.email`
- Added `order.customer?.phone` display

## Benefits of Separate Customer Table

✅ **Clear Separation**: Customers and admin users are completely separate
✅ **No Password Required**: Customers don't need passwords (guest checkout)
✅ **Simpler Customer Model**: No role confusion, no password field
✅ **Better Security**: Admin credentials separate from customer data
✅ **Easier Management**: Query customers without filtering by role

## Database Structure

### Before (Single User Table)
```
users
├── Admin Users (role: SUPER_ADMIN, TENANT_ADMIN)
└── Customers (role: CUSTOMER)
```

### After (Separate Tables)
```
users (Admin only)
├── Super Admins (role: SUPER_ADMIN)
└── Tenant Admins (role: TENANT_ADMIN)

customers (Separate table)
└── All store customers
```

## Migration Steps Performed

1. ✅ Updated Prisma schema
2. ✅ Ran `npx prisma db push` to update database
3. ✅ Updated API routes to use Customer model
4. ✅ Updated frontend to display customer data
5. ⏳ Prisma client regeneration (will happen on next server restart)

## Next Steps

1. **Restart Dev Server** - This will regenerate Prisma client with Customer model
2. **Test Checkout** - Verify customer creation works
3. **Verify Database** - Check that customers table is being populated

## Querying Customers

### Get All Customers for a Tenant
```typescript
const customers = await prisma.customer.findMany({
    where: { tenantId: "your-tenant-id" },
    include: {
        orders: true,
        addresses: true,
    }
});
```

### Get Customer Orders
```typescript
const customerWithOrders = await prisma.customer.findUnique({
    where: { id: "customer-id" },
    include: {
        orders: {
            include: {
                items: true,
            },
        },
    },
});
```

## Files Modified

1. `prisma/schema.prisma` - Added Customer model, updated relations
2. `app/api/orders/route.ts` - Use Customer instead of User
3. `app/api/orders/[id]/route.ts` - Include customer in responses
4. `app/store/[slug]/orders/[orderId]/page.tsx` - Display customer info

## Summary

✅ Customers and Users are now completely separate
✅ No more role confusion
✅ Cleaner data model
✅ Better security separation
✅ Simpler customer management

**Note:** The dev server needs to be restarted to regenerate the Prisma client with the new Customer model.
