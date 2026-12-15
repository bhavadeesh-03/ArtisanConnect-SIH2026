// =====================================================
// Monthly Deals / Sales View
// Amazon-style Marketplace Layout with In-Place DOM Updates:
// - Top Horizontal Scrollable Pill Bar
// - Left Sidebar Filters
// - Right Product Grid with Instant Filter Updates
// - Live Real-Time Countdown Timers
// =====================================================

import { categories } from '../data.js';
import {
    getCampaign,
    getDealsProducts,
    getEndingSoonDeals,
    getCountdown,
    claimLightningDeal,
    toggleCoupon,
    getAppliedCoupons,
    getDealFinalPrice
} from '../dealsData.js';
import { t } from '../i18n.js';

export const renderDeals = (params) => {
    const container = document.createElement('div');
    container.className = 'deals-view-wrapper';

    // ─── Initial Filter State ─────────────────────────
    let state = {
        dealType: (params && params.get('type')) || 'all',
        category: (params && params.get('cat')) || 'all',
        priceRange: 'all',
        minDiscount: 0,
        minRating: 0,
        availability: 'all',
        sortBy: 'recommended',
        sidebarOpen: false
    };

    let timerInterval = null;
    const campaign = getCampaign();

    // Top Navigation Items (Exact requested Amazon-style pill hierarchy)
    const topNavItems = [
        { id: 'all', label: 'All Deals', icon: 'ph-tag', type: 'type' },
        { id: 'coupons', label: 'Coupons', icon: 'ph-ticket', type: 'type' },
        { id: 'dotd', label: 'Deal of the Day', icon: 'ph-lightning', type: 'type' },
        { id: 'lightning', label: 'Lightning Deals', icon: 'ph-fire', type: 'type' },
        { id: 'handloom', label: 'Handloom & Textiles', icon: 'ph-yarn', type: 'cat' },
        { id: 'paintings', label: 'Paintings', icon: 'ph-palette', type: 'cat' },
        { id: 'jewellery', label: 'Jewellery', icon: 'ph-gem-stone', type: 'cat' },
        { id: 'pottery', label: 'Pottery & Ceramics', icon: 'ph-paint-brush', type: 'cat' },
        { id: 'woodcraft', label: 'Wood Crafts', icon: 'ph-tree', type: 'cat' },
        { id: 'handicrafts', label: 'Home Décor & Crafts', icon: 'ph-bag', type: 'cat' }
    ];

    // ─── Filtering & Sorting Logic ───────────────────
    const getFilteredDeals = () => {
        let items = getDealsProducts();

        // 1. Deal Type Filter
        if (state.dealType !== 'all') {
            if (state.dealType === 'coupons') {
                items = items.filter(i => !!i.couponCode);
            } else if (state.dealType === 'dotd') {
                items = items.filter(i => i.dealType === 'dotd' || i.isFeaturedDotd);
            } else if (state.dealType === 'lightning') {
                items = items.filter(i => i.dealType === 'lightning');
            }
        }

        // 2. Category Filter
        if (state.category !== 'all') {
            items = items.filter(i => {
                const catLower = (i.category || '').toLowerCase();
                const subLower = (i.subcategory || '').toLowerCase();
                const target = state.category.toLowerCase();
                return catLower.includes(target) || subLower.includes(target) || target.includes(catLower);
            });
        }

        // 3. Price Filter
        if (state.priceRange !== 'all') {
            if (state.priceRange === 'under500') items = items.filter(i => i.dealPrice < 500);
            else if (state.priceRange === '500to1000') items = items.filter(i => i.dealPrice >= 500 && i.dealPrice <= 1000);
            else if (state.priceRange === '1000to2500') items = items.filter(i => i.dealPrice >= 1000 && i.dealPrice <= 2500);
            else if (state.priceRange === '2500to5000') items = items.filter(i => i.dealPrice >= 2500 && i.dealPrice <= 5000);
            else if (state.priceRange === 'above5000') items = items.filter(i => i.dealPrice > 5000);
        }

        // 4. Discount Filter
        if (state.minDiscount > 0) {
            items = items.filter(i => i.discountPercent >= state.minDiscount);
        }

        // 5. Rating Filter
        if (state.minRating > 0) {
            items = items.filter(i => i.rating >= state.minRating);
        }

        // 6. Availability Filter
        if (state.availability === 'in_stock') {
            items = items.filter(i => !i.isSoldOut);
        }

        // 7. Sorting
        switch (state.sortBy) {
            case 'discount_desc':
                items.sort((a, b) => b.discountPercent - a.discountPercent);
                break;
            case 'price_asc':
                items.sort((a, b) => a.dealPrice - b.dealPrice);
                break;
            case 'price_desc':
                items.sort((a, b) => b.dealPrice - a.dealPrice);
                break;
            case 'rating_desc':
                items.sort((a, b) => b.rating - a.rating);
                break;
            case 'ending_soon':
                items.sort((a, b) => {
                    const cdA = getCountdown(a.endTime).totalMs || 999999999;
                    const cdB = getCountdown(b.endTime).totalMs || 999999999;
                    return cdA - cdB;
                });
                break;
            case 'recommended':
            default:
                items.sort((a, b) => (b.isFeaturedDotd ? 1 : 0) - (a.isFeaturedDotd ? 1 : 0));
                break;
        }

        return items;
    };

    // ─── Build Base Shell HTML ────────────────────────
    const buildShell = () => {
        const mainCd = getCountdown(campaign.endDate);

        container.innerHTML = `
            <!-- Top Horizontal Scrollable Bar (Reference Image Style) -->
            <div class="deals-top-nav-bar">
                <div class="deals-top-nav-container" id="deals-top-nav-container">
                    ${topNavItems.map(item => `
                        <button class="deals-nav-pill" data-type="${item.type}" data-id="${item.id}" id="top-pill-${item.id}">
                            <i class="ph ${item.icon}"></i> ${item.label}
                        </button>
                    `).join('')}
                </div>
            </div>

            <div class="container">
                <!-- Compact Monthly Sale Header -->
                <div style="background: ${campaign.bannerGradient}; color: white; border-radius: 16px; padding: 24px 28px; margin-top: 20px; box-shadow: var(--shadow-md); display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 16px;">
                    <div>
                        <div style="display: flex; align-items: center; gap: 8px; font-size: 0.8rem; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #FFB74D; margin-bottom: 4px;">
                            <i class="ph-fill ph-sparkle"></i> 🛍️ MONTHLY ARTISAN SALE
                        </div>
                        <h1 style="color: white; font-size: 1.8rem; font-weight: 700; margin-bottom: 4px;">${campaign.title}</h1>
                        <p style="color: rgba(255,255,255,0.85); font-size: 0.92rem; max-width: 600px;">${campaign.subtitle}</p>
                    </div>

                    <!-- Main Live Timer -->
                    <div style="background: rgba(255,255,255,0.12); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.25); padding: 12px 20px; border-radius: 12px; text-align: center;">
                        <div style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 1px; color: rgba(255,255,255,0.85); margin-bottom: 2px; font-weight: 600;">
                            <i class="ph ph-clock"></i> Sale Ends In
                        </div>
                        <div style="font-family: monospace; font-size: 1.3rem; font-weight: 700; color: #FFB74D;" id="main-campaign-timer">
                            ${mainCd.expired ? 'DEAL ENDED' : `${mainCd.hours}h : ${mainCd.minutes}m : ${mainCd.seconds}s`}
                        </div>
                    </div>
                </div>

                <!-- Main Marketplace Layout: Left Sidebar + Right Product Grid -->
                <div class="deals-marketplace-layout">
                    <!-- Mobile Filter Trigger Button -->
                    <div style="display: none;" class="mobile-filter-bar">
                        <button class="btn btn-outline" id="toggle-sidebar-btn" style="width: 100%; display: flex; align-items: center; justify-content: center; gap: 8px;">
                            <i class="ph ph-funnel"></i> ☰ Filters & Categories
                        </button>
                    </div>

                    <!-- Overlay for Mobile Sidebar Drawer -->
                    <div class="deals-sidebar-overlay" id="sidebar-overlay"></div>

                    <!-- Left Sidebar Filters -->
                    <aside class="deals-sidebar" id="deals-sidebar">
                        <div class="deals-sidebar-header">
                            <h3 style="font-size: 1.1rem; display: flex; align-items: center; gap: 8px;">
                                <i class="ph ph-funnel"></i> Filters
                            </h3>
                            <button id="reset-filters-btn" style="background: none; border: none; color: var(--primary); font-size: 0.85rem; cursor: pointer; font-weight: 600;">Clear All</button>
                        </div>

                        <!-- 1. Deal Type -->
                        <div class="deals-filter-section">
                            <div class="deals-filter-title"><i class="ph ph-tag"></i> Deal Type</div>
                            ${[
                                { id: 'all', label: 'All Active Deals' },
                                { id: 'coupons', label: 'Coupons Available' },
                                { id: 'dotd', label: 'Deal of the Day' },
                                { id: 'lightning', label: 'Lightning Deals' }
                            ].map(dt => `
                                <label class="deals-filter-option">
                                    <input type="radio" name="dealType" value="${dt.id}" ${state.dealType === dt.id ? 'checked' : ''}>
                                    <span>${dt.label}</span>
                                </label>
                            `).join('')}
                        </div>

                        <!-- 2. Category -->
                        <div class="deals-filter-section">
                            <div class="deals-filter-title"><i class="ph ph-squares-four"></i> Category</div>
                            ${[
                                { id: 'all', label: 'All Categories' },
                                { id: 'handloom', label: 'Handloom & Textiles' },
                                { id: 'pottery', label: 'Pottery & Ceramics' },
                                { id: 'woodcraft', label: 'Wood Crafts' },
                                { id: 'jewellery', label: 'Jewellery' },
                                { id: 'handicrafts', label: 'Home Décor & Crafts' }
                            ].map(cat => `
                                <label class="deals-filter-option">
                                    <input type="radio" name="category" value="${cat.id}" ${state.category === cat.id ? 'checked' : ''}>
                                    <span>${cat.label}</span>
                                </label>
                            `).join('')}
                        </div>

                        <!-- 3. Price Range -->
                        <div class="deals-filter-section">
                            <div class="deals-filter-title"><i class="ph ph-currency-inr"></i> Price</div>
                            ${[
                                { id: 'all', label: 'All Prices' },
                                { id: 'under500', label: 'Under ₹500' },
                                { id: '500to1000', label: '₹500 – ₹1,000' },
                                { id: '1000to2500', label: '₹1,000 – ₹2,500' },
                                { id: '2500to5000', label: '₹2,500 – ₹5,000' },
                                { id: 'above5000', label: 'Above ₹5,000' }
                            ].map(pr => `
                                <label class="deals-filter-option">
                                    <input type="radio" name="priceRange" value="${pr.id}" ${state.priceRange === pr.id ? 'checked' : ''}>
                                    <span>${pr.label}</span>
                                </label>
                            `).join('')}
                        </div>

                        <!-- 4. Minimum Discount % -->
                        <div class="deals-filter-section">
                            <div class="deals-filter-title"><i class="ph ph-percent"></i> Discount</div>
                            ${[
                                { val: 0, label: 'All Discounts' },
                                { val: 10, label: '10% or more' },
                                { val: 20, label: '20% or more' },
                                { val: 30, label: '30% or more' },
                                { val: 40, label: '40% or more' },
                                { val: 50, label: '50% or more' }
                            ].map(d => `
                                <label class="deals-filter-option">
                                    <input type="radio" name="minDiscount" value="${d.val}" ${state.minDiscount === d.val ? 'checked' : ''}>
                                    <span>${d.label}</span>
                                </label>
                            `).join('')}
                        </div>

                        <!-- 5. Minimum Rating -->
                        <div class="deals-filter-section">
                            <div class="deals-filter-title"><i class="ph ph-star"></i> Customer Rating</div>
                            ${[
                                { val: 0, label: 'All Ratings' },
                                { val: 4.0, label: '4★ & above' },
                                { val: 3.0, label: '3★ & above' }
                            ].map(r => `
                                <label class="deals-filter-option">
                                    <input type="radio" name="minRating" value="${r.val}" ${state.minRating === r.val ? 'checked' : ''}>
                                    <span>${r.label}</span>
                                </label>
                            `).join('')}
                        </div>

                        <!-- 6. Availability -->
                        <div class="deals-filter-section">
                            <div class="deals-filter-title"><i class="ph ph-check-circle"></i> Availability</div>
                            <label class="deals-filter-option">
                                <input type="checkbox" id="availability-checkbox">
                                <span>In Stock (Exclude Sold Out)</span>
                            </label>
                        </div>
                    </aside>

                    <!-- Right Main Content Area -->
                    <main class="deals-main-content">
                        <!-- Header Bar: Result Count & Sort Dropdown -->
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; flex-wrap: wrap; gap: 12px;">
                            <div>
                                <h2 style="font-size: 1.3rem; text-transform: capitalize;" id="deals-title-heading">
                                    All Monthly Deals
                                </h2>
                                <p style="color: var(--text-muted); font-size: 0.9rem;" id="deals-result-count">Showing deals</p>
                            </div>

                            <!-- Sort Dropdown -->
                            <div style="display: flex; align-items: center; gap: 8px;">
                                <label style="font-size: 0.88rem; color: var(--text-muted); font-weight: 500;">Sort by:</label>
                                <select id="sort-select" style="padding: 8px 14px; border: 1px solid var(--border); border-radius: 8px; background: white; font-size: 0.9rem; outline: none; cursor: pointer;">
                                    <option value="recommended">Recommended</option>
                                    <option value="discount_desc">Highest Discount</option>
                                    <option value="price_asc">Price: Low to High</option>
                                    <option value="price_desc">Price: High to Low</option>
                                    <option value="rating_desc">Highest Rated</option>
                                    <option value="ending_soon">Ending Soon</option>
                                </select>
                            </div>
                        </div>

                        <!-- Products Container -->
                        <div id="deals-products-container" style="width: 100%;"></div>
                    </main>
                </div>
            </div>
        `;
    };

    // ─── Update Products & Active Pills In-Place ──────
    const updateView = () => {
        // 1. Update Top Nav Active Classes without re-rendering HTML
        container.querySelectorAll('.deals-nav-pill').forEach(pill => {
            const type = pill.dataset.type;
            const id = pill.dataset.id;
            const isActive = (type === 'type' && state.dealType === id && state.category === 'all') ||
                             (type === 'cat' && state.category === id);
            if (isActive) pill.classList.add('active');
            else pill.classList.remove('active');
        });

        // 2. Update Sidebar Checked Inputs
        container.querySelectorAll('input[name="dealType"]').forEach(r => {
            r.checked = (r.value === state.dealType);
        });
        container.querySelectorAll('input[name="category"]').forEach(r => {
            r.checked = (r.value === state.category);
        });
        container.querySelectorAll('input[name="priceRange"]').forEach(r => {
            r.checked = (r.value === state.priceRange);
        });
        container.querySelectorAll('input[name="minDiscount"]').forEach(r => {
            r.checked = (parseInt(r.value, 10) === state.minDiscount);
        });
        container.querySelectorAll('input[name="minRating"]').forEach(r => {
            r.checked = (parseFloat(r.value) === state.minRating);
        });

        // 3. Update Title & Result Count
        const titleHeading = container.querySelector('#deals-title-heading');
        const resultCountEl = container.querySelector('#deals-result-count');
        const activeDeals = getFilteredDeals();

        if (titleHeading) {
            let label = 'All Monthly Deals';
            if (state.dealType !== 'all') {
                const found = topNavItems.find(i => i.id === state.dealType);
                if (found) label = found.label;
            } else if (state.category !== 'all') {
                const found = topNavItems.find(i => i.id === state.category);
                if (found) label = found.label;
            }
            titleHeading.textContent = label;
        }

        if (resultCountEl) {
            resultCountEl.textContent = `Showing ${activeDeals.length} active deal items matching your selection`;
        }

        // 4. Render Product Grid HTML In-Place
        const prodContainer = container.querySelector('#deals-products-container');
        if (!prodContainer) return;

        const appliedCoupons = getAppliedCoupons();
        const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

        if (activeDeals.length === 0) {
            prodContainer.innerHTML = `
                <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: 16px; padding: 60px 20px; text-align: center;">
                    <i class="ph ph-tag" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 12px;"></i>
                    <h3 style="margin-bottom: 8px;">No matching deals found</h3>
                    <p style="color: var(--text-muted); margin-bottom: 20px;">Try adjusting your search criteria or clearing filters.</p>
                    <button class="btn btn-primary" id="reset-deals-search-btn">Reset All Filters</button>
                </div>
            `;
            const resetSearchBtn = prodContainer.querySelector('#reset-deals-search-btn');
            if (resetSearchBtn) {
                resetSearchBtn.addEventListener('click', resetAllFilters);
            }
            return;
        }

        prodContainer.innerHTML = `
            <div class="deals-product-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 22px; width: 100%;">
                ${activeDeals.map(item => {
                    const isWishlisted = wishlist.includes(item.id);
                    const itemCd = getCountdown(item.endTime);
                    const priceInfo = getDealFinalPrice(item);
                    const { dealPrice, finalPrice, couponDeduction, isCouponApplied } = priceInfo;

                    return `
                        <div class="product-card" style="position: relative; display: flex; flex-direction: column;">
                            <!-- Sold Out Overlay -->
                            ${item.isSoldOut ? `
                                <div class="deals-sold-out-overlay">
                                    <div class="deals-sold-out-stamp">100% Claimed / SOLD OUT</div>
                                </div>
                            ` : ''}

                            <!-- Discount Badge -->
                            <div style="position: absolute; top: 12px; left: 12px; background: #ef4444; color: white; padding: 4px 10px; border-radius: 6px; font-weight: 700; font-size: 0.8rem; z-index: 2; box-shadow: var(--shadow-sm);">
                                ${item.discountPercent}% OFF
                            </div>

                            <!-- Wishlist Button -->
                            <button class="product-card-wishlist wishlist-btn ${isWishlisted ? 'active' : ''}" data-id="${item.id}" onclick="toggleWishlist('${item.id}', event)" style="color: ${isWishlisted ? '#ef4444' : 'inherit'}; z-index: 3;">
                                <i class="${isWishlisted ? 'ph-fill ph-heart' : 'ph ph-heart'}"></i>
                            </button>

                            <!-- Card Image & Body -->
                            <a href="#/product?id=${item.id}" style="display: block; color: inherit; text-decoration: none;">
                                <img src="${item.image}" alt="${item.title}" class="product-img" style="height: 240px; object-fit: contain; background: linear-gradient(135deg, #fdfbf7 0%, #f4ede4 100%); padding: 8px; width: 100%;" loading="lazy" onerror="this.onerror=null; this.src='assets/painting.jpg';">
                            </a>

                            <div style="padding: 16px; display: flex; flex-direction: column; flex: 1; justify-content: space-between;">
                                <div>
                                    <div style="font-size: 0.78rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 4px;">
                                        ${item.category}
                                    </div>
                                    <h3 style="font-size: 1.02rem; font-weight: 600; margin-bottom: 6px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; height: 2.6em;">
                                        <a href="#/product?id=${item.id}" style="color: inherit;">${item.title}</a>
                                    </h3>
                                    
                                    <!-- Artisan & Rating -->
                                    <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.85rem; margin-bottom: 10px;">
                                        <span style="color: var(--text-muted);"><i class="ph ph-user"></i> ${item.artisan}</span>
                                        <span style="color: #f59e0b; font-weight: 600; display: flex; align-items: center; gap: 3px;">
                                            <i class="ph-fill ph-star"></i> ${item.rating} (${item.reviews})
                                        </span>
                                    </div>

                                    <!-- Prices (Original strikethrough vs Deal / Coupon Deducted price) -->
                                    <div style="display: flex; align-items: baseline; gap: 8px; margin-bottom: 10px; flex-wrap: wrap;">
                                        <span style="font-size: 1.25rem; font-weight: 700; color: ${isCouponApplied ? '#047857' : 'var(--primary)'};">
                                            ₹${finalPrice.toLocaleString('en-IN')}
                                        </span>
                                        ${isCouponApplied ? `
                                            <span style="font-size: 0.88rem; text-decoration: line-through; color: var(--text-muted);">
                                                ₹${dealPrice.toLocaleString('en-IN')}
                                            </span>
                                            <span style="font-size: 0.75rem; font-weight: 700; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 8px; border-radius: 4px;">
                                                Saved ₹${couponDeduction.toLocaleString('en-IN')}
                                            </span>
                                        ` : `
                                            <span style="font-size: 0.88rem; text-decoration: line-through; color: var(--text-muted);">
                                                ₹${item.originalPrice.toLocaleString('en-IN')}
                                            </span>
                                        `}
                                    </div>

                                    <!-- Live Countdown Badge -->
                                    ${(item.dealType === 'dotd' || item.dealType === 'lightning' || item.isFeaturedDotd) ? `
                                        <div class="deals-timer-badge" style="margin-bottom: 10px; width: 100%; justify-content: space-between;">
                                            <span><i class="ph ph-clock-countdown"></i> ${item.dealType === 'dotd' ? '🔥 Deal of Day' : '⚡ Lightning'}</span>
                                            <span class="deals-timer-nums card-timer" data-endtime="${item.endTime}">
                                                ${itemCd.expired ? 'Deal Ended' : `${itemCd.hours}:${itemCd.minutes}:${itemCd.seconds}`}
                                            </span>
                                        </div>
                                    ` : ''}

                                    <!-- Lightning Progress Bar (% claimed) -->
                                    ${item.dealType === 'lightning' ? `
                                        <div class="deals-progress-bar-container">
                                            <div class="deals-progress-track">
                                                <div class="deals-progress-fill" style="width: ${item.claimedPercent}%;"></div>
                                            </div>
                                            <div class="deals-progress-text">
                                                <span>⚡ ${item.claimedPercent}% claimed</span>
                                                <span>${item.lightningTotal - item.lightningClaimed} left</span>
                                            </div>
                                        </div>
                                    ` : ''}

                                    <!-- Coupon Badge & Apply Button -->
                                    ${item.couponCode ? `
                                        <div style="margin-top: 8px; margin-bottom: 12px; background: ${isCouponApplied ? '#ecfdf5' : 'rgba(16, 185, 129, 0.08)'}; border: 1px ${isCouponApplied ? 'solid #10b981' : 'dashed #10b981'}; border-radius: 8px; padding: 8px 12px; display: flex; align-items: center; justify-content: space-between;">
                                            <div>
                                                <div style="font-size: 0.78rem; font-weight: 700; color: #047857;">🎟️ EXTRA ${item.couponDiscount ? `₹${item.couponDiscount}` : `${item.couponDiscountPercent}%`} OFF</div>
                                                <div style="font-size: 0.72rem; color: #065f46;">Code: <strong>${item.couponCode}</strong> ${isCouponApplied ? '• <span style="font-weight:700; color:#047857;">Amount Deducted!</span>' : ''}</div>
                                            </div>
                                            <button class="apply-coupon-btn" data-id="${item.id}" data-code="${item.couponCode}" style="border: none; background: ${isCouponApplied ? '#10b981' : 'var(--accent)'}; color: white; font-size: 0.75rem; font-weight: 600; padding: 6px 12px; border-radius: 6px; cursor: pointer;">
                                                ${isCouponApplied ? '✓ Applied' : 'Apply Coupon'}
                                            </button>
                                        </div>
                                    ` : ''}
                                </div>

                                <!-- Action Buttons -->
                                <div style="display: flex; gap: 8px; margin-top: 12px;">
                                    <button class="btn btn-primary add-deal-cart-btn" data-id="${item.id}" data-price="${finalPrice}" data-coupon="${isCouponApplied ? item.couponCode : ''}" ${item.isSoldOut ? 'disabled' : ''} style="flex: 1; padding: 10px 12px; font-size: 0.88rem; display: flex; align-items: center; justify-content: center; gap: 6px;">
                                        <i class="ph ph-shopping-cart"></i> ${item.isSoldOut ? 'SOLD OUT' : (isCouponApplied ? `Add to Cart (₹${finalPrice.toLocaleString('en-IN')})` : 'Add to Cart')}
                                    </button>
                                    <a href="#/product?id=${item.id}" class="btn btn-outline" style="padding: 10px 12px; font-size: 0.88rem;">
                                        <i class="ph ph-eye"></i>
                                    </a>
                                </div>
                            </div>
                        </div>
                    `;
                }).join('')}
            </div>
        `;

        attachGridActions();
    };

    const resetAllFilters = () => {
        state.dealType = 'all';
        state.category = 'all';
        state.priceRange = 'all';
        state.minDiscount = 0;
        state.minRating = 0;
        state.availability = 'all';
        updateView();
    };

    // ─── Attach Event Listeners to Static Shell ───────
    const attachShellListeners = () => {
        // 1. Top Nav Bar Pill Clicks (Updates state & product grid without replacing top bar)
        container.querySelectorAll('.deals-nav-pill').forEach(pill => {
            pill.addEventListener('click', () => {
                const type = pill.dataset.type;
                const id = pill.dataset.id;

                if (type === 'type') {
                    state.dealType = id;
                    state.category = 'all';
                } else if (type === 'cat') {
                    state.category = id;
                }
                updateView();
            });
        });

        // 2. Sidebar Filters Input Listeners
        container.querySelectorAll('input[name="dealType"]').forEach(r => {
            r.addEventListener('change', (e) => {
                state.dealType = e.target.value;
                updateView();
            });
        });

        container.querySelectorAll('input[name="category"]').forEach(r => {
            r.addEventListener('change', (e) => {
                state.category = e.target.value;
                updateView();
            });
        });

        container.querySelectorAll('input[name="priceRange"]').forEach(r => {
            r.addEventListener('change', (e) => {
                state.priceRange = e.target.value;
                updateView();
            });
        });

        container.querySelectorAll('input[name="minDiscount"]').forEach(r => {
            r.addEventListener('change', (e) => {
                state.minDiscount = parseInt(e.target.value, 10);
                updateView();
            });
        });

        container.querySelectorAll('input[name="minRating"]').forEach(r => {
            r.addEventListener('change', (e) => {
                state.minRating = parseFloat(e.target.value);
                updateView();
            });
        });

        const availCheckbox = container.querySelector('#availability-checkbox');
        if (availCheckbox) {
            availCheckbox.addEventListener('change', (e) => {
                state.availability = e.target.checked ? 'in_stock' : 'all';
                updateView();
            });
        }

        const resetBtn = container.querySelector('#reset-filters-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', resetAllFilters);
        }

        // 3. Sort Select Listener
        const sortSelect = container.querySelector('#sort-select');
        if (sortSelect) {
            sortSelect.addEventListener('change', (e) => {
                state.sortBy = e.target.value;
                updateView();
            });
        }

        // 4. Mobile Drawer Listeners
        const toggleSidebarBtn = container.querySelector('#toggle-sidebar-btn');
        const sidebar = container.querySelector('#deals-sidebar');
        const overlay = container.querySelector('#sidebar-overlay');

        if (toggleSidebarBtn && sidebar && overlay) {
            toggleSidebarBtn.addEventListener('click', () => {
                sidebar.classList.toggle('open');
                overlay.classList.toggle('open');
            });
            overlay.addEventListener('click', () => {
                sidebar.classList.remove('open');
                overlay.classList.remove('open');
            });
        }
    };

    // ─── Attach Product Grid Item Event Listeners ─────
    const attachGridActions = () => {
        // Coupon Toggle Action
        container.querySelectorAll('.apply-coupon-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const pid = btn.dataset.id;
                const code = btn.dataset.code;
                const isNowApplied = toggleCoupon(pid, code);

                const deals = getDealsProducts();
                const targetItem = deals.find(d => d.id === pid);
                const { finalPrice, couponDeduction } = getDealFinalPrice(targetItem);

                const notif = document.createElement('div');
                notif.style.cssText = "position: fixed; bottom: 20px; right: 20px; background: " + (isNowApplied ? "#10b981" : "var(--accent)") + "; color: white; padding: 12px 24px; border-radius: 8px; box-shadow: var(--shadow-md); z-index: 1000; animation: fadeIn 0.3s ease; display: flex; align-items: center; gap: 8px;";
                notif.innerHTML = isNowApplied
                    ? `<i class='ph-fill ph-ticket'></i> Coupon ${code} applied! Saved ₹${couponDeduction.toLocaleString('en-IN')}. Amount deducted!`
                    : `<i class='ph ph-x-circle'></i> Coupon ${code} removed`;
                document.body.appendChild(notif);
                setTimeout(() => notif.remove(), 2500);

                updateView();
            });
        });

        // Add to Cart at Deal / Coupon Price Action
        container.querySelectorAll('.add-deal-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const id = btn.dataset.id;
                const price = parseFloat(btn.dataset.price);
                const couponCode = btn.dataset.coupon;

                const deals = getDealsProducts();
                const targetDeal = deals.find(d => d.id === id);
                if (targetDeal && targetDeal.dealType === 'lightning') {
                    claimLightningDeal(id);
                }

                let cart = JSON.parse(localStorage.getItem('cart')) || [];
                cart.push({
                    id: id,
                    price: price,
                    qty: 1,
                    isDeal: true,
                    appliedCoupon: couponCode || null
                });
                localStorage.setItem('cart', JSON.stringify(cart));

                if (window.updateCartBadge) window.updateCartBadge();

                const notif = document.createElement('div');
                notif.style.cssText = "position: fixed; bottom: 20px; right: 20px; background: var(--primary); color: white; padding: 12px 24px; border-radius: 8px; box-shadow: var(--shadow-md); z-index: 1000; animation: fadeIn 0.3s ease; display: flex; align-items: center; gap: 8px;";
                notif.innerHTML = `<i class='ph-fill ph-check-circle'></i> ${t('addedToCart')}`;
                document.body.appendChild(notif);
                setTimeout(() => notif.remove(), 2000);

                updateView();
            });
        });
    };

    // ─── Real Time Countdown Ticker ───────────────────
    const startCountdownTicks = () => {
        if (timerInterval) clearInterval(timerInterval);

        timerInterval = setInterval(() => {
            const mainTimerEl = container.querySelector('#main-campaign-timer');
            if (mainTimerEl) {
                const cd = getCountdown(campaign.endDate);
                mainTimerEl.textContent = cd.expired ? 'DEAL ENDED' : `${cd.hours}h : ${cd.minutes}m : ${cd.seconds}s`;
            }

            container.querySelectorAll('.card-timer').forEach(el => {
                const endTime = el.dataset.endtime;
                const cd = getCountdown(endTime);
                el.textContent = cd.expired ? 'Deal Ended' : `${cd.hours}:${cd.minutes}:${cd.seconds}`;
            });
        }, 1000);
    };

    // Initialize Layout & Bindings
    buildShell();
    attachShellListeners();
    updateView();
    startCountdownTicks();

    return container;
};
