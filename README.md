# LEVA Storefront & Admin Portal (Next.js 15)

LEVA (`https://leva.pk`) is a premium luxury skincare brand tailored for Pakistan. This repository contains the complete modern frontend web application: an editorial, sensory customer storefront coupled with an integrated, full-featured administration back-office.

---

## 1. Tech Stack

- **Framework**: Next.js 15 (App Router, React 19, Standalone Server Output)
- **Language**: TypeScript 5 (Strict Mode)
- **Styling**: Tailwind CSS, PostCSS, Class Variance Authority (`cva`), `tailwind-merge`
- **Animations**: Motion (`motion/react` v12) with respect for `prefers-reduced-motion`
- **State Management**: Zustand (Client Cart, Mini-Cart, Wishlist, Local Storage Sync)
- **Forms & Validation**: React Hook Form, Zod Schema Validation
- **Icons & UI Primitives**: Lucide React, Radix UI primitives (`@radix-ui/react-*`), Vaul drawer
- **Media CDN**: Cloudflare R2 Public CDN (`https://pub-a072adc556d047e0bacc05300ca63f83.r2.dev`)

---

## 2. Project Architecture

```
leva-next/
├── public/                 # Static assets & web manifest
├── src/
│   ├── app/                # Next.js App Router (Pages, Layouts, Server Metadata)
│   │   ├── (storefront)/   # Public shopping routes (/, /shop, /cart, /checkout, etc.)
│   │   ├── admin/          # Back-office administration routes (/admin, /admin/orders, etc.)
│   │   ├── api/            # API Route handlers & reverse proxies
│   │   │   ├── admin/      # /api/admin/* proxy to backend
│   │   │   ├── store/      # /api/store/* proxy to backend
│   │   │   └── revalidate/ # On-demand ISR cache invalidation
│   │   ├── layout.tsx      # Root layout (Fonts, SEO tags, Analytics, Floating Nav)
│   │   └── sitemap.ts      # Dynamic XML sitemap generator
│   ├── admin-ui/           # Admin dashboard UI pages, forms, and contexts
│   ├── components/         # Reusable UI components
│   │   ├── home/           # Hero, Manifesto, Formulas, FaqFinal, Editorial sections
│   │   ├── product/        # ProductCard, Gallery, WhatsAppContact, BuildBundleCard
│   │   ├── shop/           # Catalog grid, MiniCart, QuickView, SkinQuiz
│   │   ├── layout/         # FloatingNav, Footer, CartDrawer, UserMenu, WhatsappButton
│   │   └── ui/             # Radix & Tailwind design system primitives
│   ├── config/             # Store constants (PKR formatter, thresholds, contacts)
│   ├── data/               # Product catalog, bundle rules, fallback seed data
│   ├── lib/                # API client, admin origin resolver, auth helpers, router-compat
│   └── store/              # Zustand stores (cart, wishlist, catalog sync)
├── .env                    # Unified environment configuration
├── next.config.ts          # Standalone output & remote image patterns (Cloudflare R2)
└── package.json
```

---

## 3. Storefront Features

### Pakistan-First Commerce Experience
- **Cash on Delivery (COD)**: Seamless checkout built specifically for Pakistani shoppers.
- **Dynamic Shipping Engine**: Free nationwide shipping on orders over Rs. 3,000, with real-time progress indicators in the sliding cart drawer.
- **2-Column Mobile-Optimized Checkout**: Clean address forms formatted for Pakistani provinces, major cities, phone formats (`03XX-XXXXXXX`), and optional delivery notes.
- **Promo Coupon Codes**: Real-time coupon application with instant PKR discount calculation and error handling.
- **Direct WhatsApp Consultation**: Contextual WhatsApp floating button and product-specific inquiry links (`+92 314 708 0907`) prefilled with product names and URLs.

### Product Catalog & Rituals
- **LEVA Trio Essentials**:
  1. `01` **LEVA Cream** (30 G · Rs. 1,650 · SKU `LEV-CRM30`) — Barrier moisture cream with Alpha Arbutin & Ceramides.
  2. `02` **LEVA Tinted Sunblock** (50 ML · Rs. 1,500 · SKU `LEV-TSPF50`) — SPF 50 PA+++ lightweight universal sheer mineral defense.
  3. `03` **LEVA Face Wash** (145 ML · Rs. 1,450 · SKU `LEV-FW145`) — Gentle purifying cleanser with Hyaluronic Acid & Niacinamide.
- **Custom Routine / Bundle Builder**:
  - Interactive bundle configurator that allows customers to build their ritual.
  - Automatic tiered discounts: 10% discount on 2 products, 15% discount on 3 products.
  - Visual savings calculation showing original vs bundle price.
- **Interactive Skin Quiz**: Guided 3-step quiz recommending personalized routines based on skin type and primary concerns.
- **Order Tracking**: Real-time tracking portal (`/track-order`) querying order progress via Order ID (`LEV-xxxxxx`) and contact phone.

---

## 4. Integrated Admin Back-Office (`/admin`)

The admin portal is seamlessly mounted within Next.js and operates through authenticated HttpOnly session cookies:
- **Executive Dashboard**: Key metrics (total sales, order volume, pending fulfillment, stock warning alerts).
- **Orders Management**: Comprehensive order filtering (by status, search by customer phone, name, or order ID), status workflow management (`pending` → `confirmed` → `processing` → `shipped` → `delivered` / `cancelled`), and courier tracking assignment.
- **Products & Inventory**: SKU cataloging, pricing, stock adjustments, category tagging, and Cloudflare R2 image association.
- **Bundles & Offers**: Configure predefined bundles, custom discount percentages, and active bundle sets.
- **Coupons Engine**: Create fixed PKR or percentage-based discount codes with usage limits and expiration dates.
- **Review Moderation**: Approve, reject, or manage customer feedback before displaying on public product pages.
- **Store Configuration**: Edit WhatsApp contacts, free delivery thresholds, support emails, and brand details dynamically.

---

## 5. Cloudflare R2 Image CDN

All media assets (product images, ritual photography, banners, logos, and vector icons) are hosted exclusively on Cloudflare R2 object storage:
- **Bucket**: `leva-skincare`
- **Public CDN**: `https://pub-a072adc556d047e0bacc05300ca63f83.r2.dev`
- **Prefixes**: `/images/` for photography and `/icons/` for SVG assets.
- **Zero Vercel bandwidth load**: No local image assets are served from Vercel edge functions, ensuring rapid delivery and optimal caching.

---

## 6. Environment Setup

Only a single `.env` file is required in `leva-next`:

```env
# Point to the live LEVA Express API backend
NEXT_PUBLIC_API_URL=https://admin.leva.pk
```

*(For local development against a local backend, change this to `http://localhost:5001`)*.

---

## 7. Development & Deployment

### Local Development
```bash
npm install
npm run dev
```
Open [http://localhost:3001](http://localhost:3001) in your browser.

### Production Build (Standalone)
```bash
npm run build
npm start
```
The build produces `.next/standalone`, which can be deployed directly to Node.js hosting (cPanel Passenger, VPS, PM2) or imported into Vercel with zero configuration.

### Git Repository
- GitHub: `https://github.com/AliHaider728/LEVE_Frontend.git` (Branch: `main`)
