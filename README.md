# ShopSphere — Modern Curated E-Commerce Storefront

ShopSphere is a responsive, production-quality e-commerce web application built with **React 19**, **Vite 8**, **Tailwind CSS v4**, **Redux Toolkit**, **React Router DOM**, **React Hook Form + Zod**, **Framer Motion**, and **Recharts**. Designed with a minimalist aesthetic inspired by modern flagship hardware and lifestyle brands, ShopSphere provides end-to-end storefront workflows persisted via browser `localStorage`.

> **Demo Disclaimer:** Checkout, payment methods, authentication, and order confirmations run in simulated client-side demo mode. No real payments or external transactions are processed.

---

## Key Features

- **Editorial Storefront Homepage (`/`)**
  - Dismissible announcement bar with one-click promo code copy (`WELCOME15`)
  - Sticky glassmorphic navigation with live debounced search suggestions dropdown, category menu, wishlist/cart badges, and mobile menu drawer
  - Flagship hero banner, 6-category department showcase, Featured Essentials, split promotional banners, interactive Trending Now category tabs, Community Best Sellers, customer testimonials, and validated newsletter subscription
- **Catalog Exploration & Filtering (`/products`)**
  - **36 curated products** across 6 categories: *Electronics*, *Fashion*, *Accessories*, *Home & Living*, *Sports*, and *Beauty*
  - Multi-filter sidebar & mobile filter drawer: Search, Category, Brand, Price presets + custom Min/Max inputs, Minimum Rating, and In-Stock Only toggle
  - Sorting (*Featured*, *Most Popular*, *Newest Arrivals*, *Price: Low to High*, *Price: High to Low*, *Highest Rated*), Grid/List view toggle, active filter chips, URL query param sync, and numbered pagination
- **Product Details & Community Reviews (`/products/:id`)**
  - Multi-image gallery with thumbnail selector and full-size modal viewer
  - Color swatch & size/capacity variant selection, stock status badges, quantity selector, Express Checkout, Wishlist toggle, specifications table, related products, and interactive user review publishing
- **Shopping Bag & Slide-Over Cart Drawer (`/cart`)**
  - Persistent `localStorage` cart with variant-level line items, quantity controls, save-for-later wishlist transfer, free shipping threshold meter ($150+), automatic catalog savings, 8% estimated tax, and demo promo codes
- **Validated Checkout & Confirmation (`/checkout`, `/order-confirmation/:orderId`)**
  - React Hook Form + Zod validation across contact, shipping address, delivery tiers (*Standard*, *Express Air*, *Next-Day Priority*), and simulated payment methods (*Card*, *Express Wallet*, *Cash on Delivery*)
  - Saved address quick-fill for signed-in users and printable itemized order receipts
- **Mock Authentication & User Account Dashboard (`/login`, `/register`, `/forgot-password`, `/profile`, `/wishlist`)**
  - Login, Registration with password strength indicator, Forgot Password simulation, and password visibility toggles
  - One-click **Demo User (`demo@shopsphere.com` / `ShopSphere123!`)** with pre-seeded order history
  - Profile dashboard featuring **Recharts** monthly spending analytics, personal details editing, address book CRUD, order history (reorder & cancel), wishlist management, and light/dark theme controls

---

## Demo Promo Codes & Credentials

| Promo Code | Discount | Minimum Order |
| :--- | :--- | :--- |
| `WELCOME15` | 15% off subtotal | None |
| `SPHERE20` | 20% off subtotal | $200.00 |
| `SAVE25` | $25.00 off subtotal | $150.00 |
| `FREESHIP` | Free standard shipping | None |

**Demo Account:** `demo@shopsphere.com` / `ShopSphere123!` (or click **Continue as Demo User** on `/login` or `/profile`).

---

## Technology Stack

- **Framework & Build:** React 19, Vite 8, JavaScript (ES6+)
- **Styling & Animation:** Tailwind CSS v4 (`@tailwindcss/vite`), Framer Motion, Lucide React
- **Routing & State:** React Router DOM v7, Redux Toolkit, React Context API (`ThemeContext`, `ToastContext`)
- **Forms & Validation:** React Hook Form, Zod v4, `@hookform/resolvers`
- **Data Visualization:** Recharts v3
- **Persistence:** Browser `localStorage` (`src/services/storageService.js`)
- **Quality & Testing:** Vitest, React Testing Library, JSDOM, Oxlint

---

## Project Structure

```text
ShopSphere/
├── public/
│   └── favicon.svg
├── src/
│   ├── assets/
│   │   ├── hero-showcase.jpg
│   │   └── product-fallback.svg
│   ├── components/
│   │   ├── cart/          # CartDrawer, CartItem, CartSummary
│   │   ├── checkout/      # CheckoutForm, OrderSummary
│   │   ├── common/        # EmptyState, LoadingSkeleton, Modal, NewsletterForm, etc.
│   │   ├── layout/        # AnnouncementBar, Footer, HeroSection, MainLayout, Navbar
│   │   └── products/      # CategoryCard, ProductCard, ProductFilters, ProductGallery, etc.
│   ├── context/           # ThemeContext, ToastContext
│   ├── data/              # categories.js, coupons.js, products.js, testimonials.js
│   ├── hooks/             # useDebounce, useDocumentTitle, useLocalStorage, useTheme, useToast
│   ├── pages/             # Home, Products, ProductDetails, Cart, Checkout, Auth, Profile, Wishlist
│   ├── services/          # productService.js, storageService.js
│   ├── store/             # Redux store & slices (auth, cart, orders, reviews, wishlist)
│   ├── styles/            # index.css (Tailwind v4 theme & animations)
│   ├── test/              # Vitest setup, unit & integration tests
│   ├── utils/             # currency.js, filters.js, validators.js
│   ├── App.jsx
│   └── main.jsx
├── .env.example
├── index.html
├── package.json
├── vercel.json
├── vite.config.js
└── vitest.config.js
```

---

## Getting Started Locally

### Prerequisites
- Node.js 20+ (tested on Node 24)
- npm 10+

### Installation & Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Run unit and UI integration tests
npm test

# 4. Run linter
npm run lint

# 5. Build for production and preview
npm run build
npm run preview
```

> **Windows PowerShell Note:** If script execution policy blocks `npm` (`npm.ps1`), use `npm.cmd` (e.g., `npm.cmd run dev`).

---

## Screenshots & Visual Showcase

Hero visual showcase asset included at [`src/assets/hero-showcase.jpg`](src/assets/hero-showcase.jpg):

![ShopSphere Flagship Hero Showcase](src/assets/hero-showcase.jpg)

To capture live desktop and mobile screenshots across routes locally:
1. Run `npm run dev` and open `http://localhost:5173`.
2. Inspect key routes (`/`, `/products`, `/products/ss-elec-01`, `/cart`, `/checkout`, `/profile`) in both light and dark modes across `375px`, `768px`, and `1280px+` viewports.

---

## Deployment on Vercel

ShopSphere is pre-configured for zero-config deployment on Vercel:

- [`vercel.json`](vercel.json) includes a catch-all SPA rewrite (`"source": "/(.*)"` -> `"/index.html"`) so refreshing nested React Router routes (`/products/ss-elec-01`, `/checkout`, `/profile`) works without 404s.
- [`vite.config.js`](vite.config.js) splits heavy vendor bundles (`vendor`, `state`, `motion`, `charts`) and lazy-loads secondary routes via `React.lazy`.
- [`.env.example`](.env.example) documents optional client-side Vite variables (`VITE_APP_NAME`, `VITE_DEMO_MODE`); no private keys are required or stored.

### Deploy via Vercel CLI

```bash
npm install -g vercel
vercel --prod
```

Or connect the Git repository directly in the Vercel Dashboard with **Framework Preset: Vite**, **Build Command: `npm run build`**, and **Output Directory: `dist`**.

---

## Future Improvements

- Connect product catalog, cart, and order history to a REST/GraphQL backend (e.g., Supabase, Stripe Checkout, or Shopify Storefront API)
- Add server-side user authentication (OAuth / JWT sessions) and persistent cloud wishlist sync
- Expand test coverage with end-to-end Playwright visual regression snapshots across mobile/tablet/desktop viewports
- Add multi-currency localization and inventory reservation timers at checkout
