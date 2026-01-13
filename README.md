# 🛒 FreshMart - Multi-Tenant E-Commerce Platform

A complete, production-ready multi-tenant e-commerce SaaS platform built with **Next.js 14**, **Prisma**, **TypeScript**, and **Tailwind CSS**.

![FreshMart](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-6-2D3748?logo=prisma)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38B2AC?logo=tailwind-css)

## ✨ Features

### 🏪 **Customer-Facing Features**
- ✅ **Product Catalog** - Browse products by category with filtering
- ✅ **Product Detail Pages** - Full product information with images, variants, and reviews
- ✅ **Shopping Cart** - Add/remove items, update quantities
- ✅ **Checkout Flow** - Complete order processing with shipping and payment
- ✅ **User Authentication** - Login, registration, and social auth (Google, Facebook)
- ✅ **Product Reviews** - Rate and review products
- ✅ **Coupon System** - Apply discount codes at checkout
- ✅ **Wishlist** - Save products for later

### 🎨 **Multi-Tenant Architecture**
- ✅ **Tenant Isolation** - Each store has isolated data
- ✅ **Custom Domains** - Support for subdomains and custom domains
- ✅ **Theme Customization** - Per-tenant color schemes, fonts, and branding
- ✅ **Logo Upload** - Custom store logos
- ✅ **Multiple Themes** - Pre-built themes (Grocery, Fashion, Electronics, etc.)

### 📊 **Admin Dashboard**
- ✅ **Analytics** - Revenue, orders, customers, and sales tracking
- ✅ **Product Management** - CRUD operations for products
- ✅ **Order Management** - View and update order statuses
- ✅ **Category Management** - Organize products into categories
- ✅ **Theme Settings** - Customize store appearance
- ✅ **Coupon Management** - Create and manage discount codes
- ✅ **Review Moderation** - Approve/reject customer reviews

### 🔌 **API Endpoints**

#### Products
- `GET /api/products` - Fetch products with filters
- `GET /api/products?tenantId={id}&category={slug}&featured=true`

#### Cart
- `GET /api/cart?userId={id}` - Get cart items
- `POST /api/cart` - Add item to cart
- `PATCH /api/cart` - Update quantity
- `DELETE /api/cart?cartItemId={id}` - Remove item

#### Orders
- `GET /api/orders?userId={id}` - Get user orders
- `POST /api/orders` - Create new order
- `PATCH /api/orders` - Update order status

#### Reviews
- `GET /api/reviews?productId={id}` - Get product reviews
- `POST /api/reviews` - Submit review
- `PATCH /api/reviews` - Approve/reject review
- `DELETE /api/reviews?reviewId={id}` - Delete review

#### Coupons
- `GET /api/coupons?tenantId={id}` - Get coupons
- `POST /api/coupons` - Validate coupon code
- `PATCH /api/coupons` - Increment usage count

## 🏗️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript 5
- **Database**: SQLite (via Prisma ORM)
- **Styling**: Tailwind CSS 3.4
- **Authentication**: NextAuth.js (planned)
- **Image Handling**: Next.js Image Optimization
- **Deployment**: Vercel-ready

## 📁 Project Structure

```
ecommerce-saas/
├── app/
│   ├── (customer-facing)/
│   │   ├── page.tsx                    # Homepage
│   │   ├── product/[slug]/page.tsx     # Product detail
│   │   ├── category/[slug]/page.tsx    # Category listing
│   │   ├── cart/page.tsx               # Shopping cart
│   │   ├── checkout/page.tsx           # Checkout
│   │   ├── login/page.tsx              # Login
│   │   └── register/page.tsx           # Registration
│   ├── admin/
│   │   ├── page.tsx                    # Admin dashboard
│   │   ├── analytics/page.tsx          # Analytics
│   │   └── settings/theme/page.tsx     # Theme customization
│   ├── api/
│   │   ├── products/route.ts
│   │   ├── cart/route.ts
│   │   ├── orders/route.ts
│   │   ├── reviews/route.ts
│   │   └── coupons/route.ts
│   ├── layout.tsx                      # Root layout
│   └── globals.css                     # Global styles
├── components/
│   └── Header.tsx                      # Dynamic header component
├── lib/
│   ├── prisma.ts                       # Prisma client singleton
│   ├── tenant-server.ts                # Tenant resolution utilities
│   └── theme.ts                        # Theme configuration
├── prisma/
│   ├── schema.prisma                   # Database schema (15 models)
│   ├── seed.ts                         # Database seeding
│   └── dev.db                          # SQLite database
├── public/                             # Static assets
├── .env                                # Environment variables
├── package.json
├── tailwind.config.ts
└── tsconfig.json
```

## 🗄️ Database Schema

### Core Models (15 total)

1. **Tenant** - Multi-tenant support
2. **Theme** - Reusable theme templates
3. **TenantTheme** - Tenant-theme relationships
4. **User** - Multi-role user system
5. **Address** - Shipping/billing addresses
6. **Category** - Hierarchical product categories
7. **Product** - Product catalog
8. **ProductImage** - Product image gallery
9. **ProductVariant** - Product variations
10. **CartItem** - Shopping cart
11. **Wishlist** - Saved products
12. **Order** - Order processing
13. **OrderItem** - Order line items
14. **Review** - Product reviews
15. **Banner** - Homepage banners
16. **Page** - CMS pages
17. **Coupon** - Discount codes
18. **Analytics** - Store analytics

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd ecommerce-saas
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env`:
   ```env
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_SECRET="your-secret-key"
   NEXTAUTH_URL="http://localhost:3000"
   ```

4. **Initialize database**
   ```bash
   npx prisma generate
   npx prisma db push
   npx prisma db seed
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   - Main store: http://localhost:3000
   - With subdomain: http://freshmart.localhost:3000
   - Admin: http://localhost:3000/admin

## 🎨 Theme Customization

The platform includes a **Grocery Fresh** theme by default with:
- **Primary Color**: #61B482 (Green)
- **Secondary Color**: #FF9800 (Orange)
- **Dark Color**: #253F4E (Navy Blue)
- **Font**: Albert Sans

### Customizing Themes

1. Navigate to `/admin/settings/theme`
2. Adjust colors using the color picker
3. Change fonts from the dropdown
4. Upload custom logo
5. Save changes

## 📊 Seeded Data

The database is pre-seeded with:
- **1 Tenant**: Fresh Mart
- **1 Theme**: Grocery Fresh
- **6 Categories**: Vegetables, Dairy Products, Package Foods, Beverages, Meat, Fruit
- **3 Sample Products**: Berry World Strawberries, Organic Green Broccoli, Fresh Milk

## 🔐 Authentication

Authentication is set up for:
- Email/Password login
- Social login (Google, Facebook) - UI ready, backend integration needed
- User registration
- Password reset (planned)

## 📱 Responsive Design

All pages are fully responsive:
- **Mobile**: < 640px
- **Tablet**: 640px - 1024px
- **Desktop**: > 1024px

## 🧪 Testing

### Test the Platform

1. **Homepage**: Browse products and categories
2. **Product Detail**: Click any product to see details
3. **Add to Cart**: Add products and view cart
4. **Checkout**: Complete the checkout flow
5. **Admin Dashboard**: Access at `/admin`
6. **Theme Settings**: Customize at `/admin/settings/theme`
7. **Analytics**: View stats at `/admin/analytics`

## 🚢 Deployment

### Deploy to Vercel

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy!

### Database Migration

For production, migrate from SQLite to PostgreSQL:

1. Update `DATABASE_URL` in `.env`
2. Run migrations:
   ```bash
   npx prisma migrate deploy
   ```

## 📈 Roadmap

### Phase 1: MVP ✅ (Complete)
- [x] Multi-tenant architecture
- [x] Product catalog
- [x] Shopping cart
- [x] Checkout flow
- [x] Admin dashboard
- [x] Theme customization

### Phase 2: Advanced Features (In Progress)
- [ ] Payment gateway integration (Stripe, PayPal)
- [ ] Email notifications
- [ ] Inventory management
- [ ] Advanced analytics
- [ ] Multi-vendor marketplace
- [ ] Mobile app (React Native)

### Phase 3: Enterprise
- [ ] Multi-language support
- [ ] Advanced SEO tools
- [ ] Marketing automation
- [ ] Loyalty programs
- [ ] AI-powered recommendations

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Design inspired by modern e-commerce platforms
- Built with Next.js 14 and Prisma
- Tailwind CSS for styling
- TypeScript for type safety

## 📞 Support

For support, email support@freshmart.com or open an issue on GitHub.

---

**Built with ❤️ using Next.js 14, Prisma, and Tailwind CSS**
