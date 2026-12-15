# Frontend Analysis Report - ArtisanConnect

This report provides a comprehensive analysis of the existing ArtisanConnect frontend architecture across the three portals (Artisan, Buyer, and Admin). It summarizes the structure, pages, forms, data storage, and future backend integration points.

## 1. Project Structure
The frontend consists of three distinct modules implemented with HTML, CSS (Tailwind via CDN), and JavaScript:
- **Admin Portal**: `admin.html` (React embedded in HTML via Babel).
- **Artisan Portal**: `artisan.html` (Single-page application layout using vanilla JavaScript and Tailwind).
- **Buyer Portal**: Inside the `SIH2026/` directory:
  - `index.html`: Main entry point.
  - `css/style.css`: Custom styling.
  - `js/app.js`: Hash-based router (`#/cart`, `#/dashboard`, etc.) and core logic.
  - `js/data.js`: Mock static product/category data.
  - `js/i18n.js`: Localization logic.
  - `js/views/`: Individual view modules (`home.js`, `search.js`, `product.js`, `cart.js`, `dashboard.js`, `b2b.js`, `wishlist.js`).

## 2. Artisan Pages and Purpose (`artisan.html`)
- **Dashboard**: High-level overview of revenue, products sold, pending payments, verifications, recent orders, and notifications.
- **My Products**: Catalog management displaying a grid of products with status (Active, Low Stock, Out of Stock), stock count, and price. Includes a filter/search interface.
- **Add Product Wizard**: A 5-step form to list new products:
  1. *Images*: Photo uploads and AI Image Studio mock.
  2. *Details*: Product Name, Category, Material.
  3. *Cost*: Production costs, Labor, AI Pricing Assistant, Final Price, Initial Stock.
  4. *Description*: Auto-generate description via AI or manual entry.
  5. *Preview*: Review product details before submission (Draft / Submit for Verification).
- **Orders & Sales**: List and status of customer orders.
- **Earnings & Analytics**: Revenue trends, pending payments, and withdrawable balance.

## 3. Buyer Pages and Purpose (`SIH2026/index.html`)
- **Home (`/`)**: Landing page with featured categories, new arrivals, and marketplace highlights.
- **Search (`/search`)**: Product search functionality with filters.
- **Product Details (`/product`)**: Detailed view of a single product.
- **B2B Bulk Ordering (`/b2b`, `/b2b-rfq`)**: Interfaces for wholesale buyers to request bulk quotations.
- **Verify (`/verify`)**: Placeholder page for authenticity verification.
- **Wishlist (`/wishlist`)**: Displays items saved by the buyer.
- **Shopping Cart (`/cart`)**: Checkout flow.
- **User Dashboard (`/dashboard`)**:
  - *My Orders*: Past order history and tracking.
  - *Settings*: Manage personal info, delivery addresses, payment methods (wallet/gift cards), notification preferences, and account deactivation.

## 4. Admin Pages and Purpose (`admin.html`)
- **Dashboard**: High-level system metrics (total artisans, products, verified items, total sales).
- **Artisan Management**: Directory of artisans to view profiles, crafts, and statuses. Allows admins to "Verify" or "Suspend".
- **Product Verification**: Review queue for pending products. Displays AI visual classification, EXIF/sensor data, fiber spectrometry, and loom signature. Actions to Approve, Reject, or Request Lab Test.
- **Physical Verification (Lab Center)**: Manages physical samples sent to labs. Displays incoming batches, microscopic views, and allows recording lab test results (Burn test, Micron count).
- **QR Certificate**: Cryptographic government tag generator linking physical handicrafts to digital profiles.
- **Product Management**: Global catalog view of all products on the platform.

## 5. Forms and Input Fields
- **Artisan Add Product**: File upload (images), Product Name (text), Category (select), Primary Material (text), Raw Materials Cost (number), Labor Value (number), Final Price (number), Stock Quantity (number), Description (textarea).
- **Buyer Profile Settings**: Full Name (text), Gender (select), Email (email), Mobile Number (text).
- **Buyer Add Address**: Pincode (text), City (text), State (text), Address Type (select: Home/Work), Street (text).
- **Buyer Wallet**: Gift Card Code (text).
- **Admin Lab Results Form**: Declared Material (readonly), Verification Officer (select), checkboxes for Microscopic Fiber Purity, Traditional Hand-Spun Technique, Color Fastness Test.

## 6. Product-Related Fields
Throughout the application, a product typically consists of:
- `id` (e.g., ART-000124)
- `title` / `name`
- `price` (production cost, retail price)
- `category` (Handloom, Pottery, Woodcraft, etc.)
- `artisan` (name/ID)
- `material`
- `craft` (technique)
- `rating` & `reviews`
- `verified` (boolean/status)
- `verificationDate`
- `image` (URL / Array of URLs)
- `stock` (quantity)
- `description`

## 7. User/Login-Related Fields
User profiles currently store:
- **Buyer**: Name, Email, Mobile, Gender, Addresses (array of objects), Wallet Balance, Notification Toggles (SMS, Email, WhatsApp, Restocks).
- **Artisan**: Name, Craft, Location (State), Phone, Profile Image, Status (Verified/Pending/Suspended), Revenue metrics.
*Note: Currently, authentication state is mocked via static objects or local storage. There are no actual login/signup forms present in the provided files, but the UI assumes the user is already authenticated.*

## 8. Image/File Upload Functionality
- **Artisan Portal**: Implements a native file input `<input type="file" id="wp-file-upload" accept="image/*" multiple>` in the "Add Product" wizard for uploading product images.

## 9. Local Storage and Static Data Usage
- **Static Arrays**: `data.js` contains a mock `products` array and `categories` array. `admin.html` and `artisan.html` use hardcoded arrays within their components.
- **LocalStorage (Buyer Portal)**: Heavily utilized to maintain state across the SPA:
  - `cart`: Array of product IDs / cart items.
  - `wishlist`: Array of saved product IDs.
  - `user_profile`: Buyer's personal details.
  - `user_addresses`: Array of delivery addresses.
  - `user_notifications`: Object of boolean toggles.
  - `user_wallet_balance`: Float value of available balance.
  - `profile_edit_history`: Array of timestamps to mock the "3 edits per month" limit.

## 10. Actions Requiring Future Backend APIs
- **Authentication**: Login, Signup, Session management, Role verification (Buyer vs. Artisan vs. Admin).
- **Data Fetching**: Loading user profiles, dashboards, product catalogs, order history, and notifications.
- **Product Management**: Creating, updating, deleting products, uploading images to Supabase Storage.
- **AI Integrations**: "AI Image Studio" background removal/enhancement, "Auto-Generate Description", "AI Pricing Assistant".
- **E-commerce Core**: Adding to cart, checkout processing, payment gateway integration, B2B RFQ submission.
- **Admin Workflow**: Approving/rejecting artisans and products, saving lab results, generating and storing QR certificates.

## 11. Existing Navigation
- **Buyer Portal**: Custom hash-based router in `app.js` mapping URLs like `#/cart` to specific view rendering functions.
- **Artisan Portal**: DOM manipulation toggling `.hidden` classes on different `screen-*` `<div>` containers.
- **Admin Portal**: React-based conditional rendering (simulated via state hooks, though mostly displaying separate components in the current file structure).

## 12. Frontend Errors or Structural Notes
- **React/Babel CDN**: `admin.html` uses Babel standalone and React from CDNs to compile JSX in the browser. This is acceptable for prototyping but will be extremely slow and unoptimized for production.
- **Tailwind CDN**: All portals use the Tailwind CSS script tag (`<script src="https://cdn.tailwindcss.com"></script>`). This is fine for development but should eventually be replaced by a proper build step for performance.
- **Mock Handlers**: Functions like `runAIPricingAssistant()`, `runAICatalogueGeneration()`, and `logout()` are currently stubbed in the HTML/JS.
- **Missing Pages**: The Buyer Portal has a `/verify` route that currently just renders a "Coming Soon" placeholder.
