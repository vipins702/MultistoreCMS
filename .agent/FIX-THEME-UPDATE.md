# 🔧 FIX: UPDATE THEME IN DATABASE

## ❗ **ISSUE:**
Theme not updating because missing `version` field

## ✅ **SOLUTION:**

### **Step 1: Generate Migration**
```bash
npx prisma migrate dev --name add-theme-version
```

This adds the `version` field to Theme table.

---

### **Step 2: Run Update Script**
```bash
node update-theme.js
```

This updates:
- Theme ID: `2e8ea272-aadc-4c5c-a0c3-be7277d87f81`
- Field: `configJson` (stores as JSON string)
- Field: `version` (sets to "2.0.0")

---

### **Step 3: Restart Server**
```bash
npm run dev
```

---

### **Step 4: Test**
Visit: `http://localhost:3000/store/anna-beauty-parlour`

---

## 📋 **WHAT I FIXED:**

### **1. Schema Update:**
```prisma
model Theme {
  version String @default("1.0.0")  // NEW FIELD
  configJson String  // Already exists
}
```

### **2. Script Update:**
```javascript
configJson: JSON.stringify(luxeConfig)  // SQLite needs string
```

### **3. Store Page:**
```typescript
const config = JSON.parse(theme.configJson);  // Parse string to object
```

---

## 🎯 **HOW IT WORKS:**

```
Database (SQLite):
  configJson: TEXT field (JSON as string)
  
Script:
  JSON.stringify(config) → Stores as string
  
Storefront:
  JSON.parse(configJson) → Converts to object
  Renders from object
```

---

## 🚀 **RUN NOW:**

```bash
# 1. Migrate
npx prisma migrate dev --name add-theme-version

# 2. Update
node update-theme.js

# 3. Restart
npm run dev

# 4. Visit
http://localhost:3000/store/anna-beauty-parlour
```

---

**DATABASE WILL BE UPDATED!** 🎉
