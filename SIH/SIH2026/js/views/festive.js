// =====================================================
// Festive Handcrafts View
// Full dedicated page at #/festive
// =====================================================

import { products, categories } from '../data.js';
import {
    festivals,
    festivalProducts,
    giftCategories,
    festivalArtisans,
    getActiveFestivals,
    getFestivalProducts,
    getFestivalCountdown,
    filterByGiftCategory,
    isFestivalExpired
} from '../festivalData.js';

export const renderFestive = (params) => {
    const container = document.createElement('div');
    container.className = 'container';

    // ─── State ────────────────────────────────────────
    const paramFestival = params ? params.get('festival') : null;
    const paramGift = params ? params.get('gift') : null;

    let state = {
        selectedFestival: paramFestival || festivals[0].id,
        giftCategory: paramGift || null,
        category: 'all',
        maxPrice: 10000,
        minDiscount: 0,
        minRating: 0,
        sortBy: 'recommended',
        filtersOpen: false
    };

    // ─── Countdown Timer Interval ─────────────────────
    let countdownInterval = null;

    // ─── Helper: Get Current Festival ─────────────────
    const getCurrentFestival = () => festivals.find(f => f.id === state.selectedFestival) || festivals[0];

    // ─── Helper: Product Card HTML ────────────────────
    const getFestivalProductCard = (fp) => {
        const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
        const isWishlisted = wishlist.includes(fp.id);

        return `
            <div class="product-card" style="position: relative;">
                <div class="festival-discount-badge">
                    <i class="ph-fill ph-percent"></i> ${fp.festivalDiscount}% OFF
                </div>
                <button class="product-card-wishlist wishlist-btn ${isWishlisted ? 'active' : ''}" data-id="${fp.id}" onclick="toggleWishlist('${fp.id}', event)" style="color: ${isWishlisted ? '#ef4444' : 'inherit'};">
                    <i class="${isWishlisted ? 'ph-fill ph-heart' : 'ph ph-heart'}"></i>
                </button>
                <a href="#/product?id=${fp.id}" style="display: block; color: inherit;">
                    ${fp.verified ? `<div class="product-badge" style="top: 44px;"><i class="ph-fill ph-check-circle"></i> Verified</div>` : ''}
                    <img src="${fp.image}" alt="${fp.title}" class="product-img">
                    <div class="product-info">
                        <div class="product-category">${fp.category}</div>
                        <h3 class="product-title">${fp.title}</h3>
                        <div class="festival-price-block">
                            <span class="festival-price-new">₹${fp.festivalPrice.toLocaleString('en-IN')}</span>
                            <span class="festival-price-old">₹${fp.price.toLocaleString('en-IN')}</span>
                        </div>
                        <div class="product-meta">
                            <span class="artisan-name"><i class="ph ph-user"></i> ${fp.artisan}</span>
                            <span style="display:flex; align-items:center; gap:4px; color: #f59e0b;">
                                <i class="ph-fill ph-star"></i> ${fp.rating}
                            </span>
                        </div>
                        <div class="festival-product-actions">
                            <button class="btn btn-primary festival-add-cart" data-id="${fp.id}" data-festival="${fp.festivalId}" data-price="${fp.festivalPrice}">
                                <i class="ph ph-shopping-cart"></i> Add to Cart
                            </button>
                            <a href="#/product?id=${fp.id}" class="btn btn-outline">
                                <i class="ph ph-eye"></i> View
                            </a>
                        </div>
                    </div>
                </a>
            </div>
        `;
    };

    // ─── Helper: Render Countdown ─────────────────────
    const renderCountdown = (festival) => {
        const cd = getFestivalCountdown(festival);
        if (cd.expired) {
            return `<div class="countdown-expired"><i class="ph ph-clock-countdown"></i> Festival Sale Ended</div>`;
        }
        return `
            <div class="countdown-timer">
                <div class="countdown-unit"><span class="cd-value" id="cd-days">${String(cd.days).padStart(2, '0')}</span><span class="cd-label">Days</span></div>
                <span class="countdown-separator">:</span>
                <div class="countdown-unit"><span class="cd-value" id="cd-hours">${String(cd.hours).padStart(2, '0')}</span><span class="cd-label">Hours</span></div>
                <span class="countdown-separator">:</span>
                <div class="countdown-unit"><span class="cd-value" id="cd-mins">${String(cd.minutes).padStart(2, '0')}</span><span class="cd-label">Minutes</span></div>
                <span class="countdown-separator">:</span>
                <div class="countdown-unit"><span class="cd-value" id="cd-secs">${String(cd.seconds).padStart(2, '0')}</span><span class="cd-label">Seconds</span></div>
            </div>
        `;
    };

    // ─── Main Render ──────────────────────────────────
    const renderPage = () => {
        const festival = getCurrentFestival();
        const expired = isFestivalExpired(festival);
        let festivalProds = getFestivalProducts(festival.id);

        // Apply gift category filter
        if (state.giftCategory) {
            festivalProds = filterByGiftCategory(festivalProds, state.giftCategory);
        }

        // Apply category filter
        if (state.category !== 'all') {
            festivalProds = festivalProds.filter(p => p.category === state.category);
        }

        // Apply price filter
        festivalProds = festivalProds.filter(p => (p.festivalPrice || p.price) <= state.maxPrice);

        // Apply discount filter
        if (state.minDiscount > 0) {
            festivalProds = festivalProds.filter(p => p.festivalDiscount >= state.minDiscount);
        }

        // Apply rating filter
        if (state.minRating > 0) {
            festivalProds = festivalProds.filter(p => p.rating >= state.minRating);
        }

        // Sorting
        switch (state.sortBy) {
            case 'price-low':
                festivalProds.sort((a, b) => a.festivalPrice - b.festivalPrice);
                break;
            case 'price-high':
                festivalProds.sort((a, b) => b.festivalPrice - a.festivalPrice);
                break;
            case 'discount':
                festivalProds.sort((a, b) => b.festivalDiscount - a.festivalDiscount);
                break;
            case 'rating':
                festivalProds.sort((a, b) => b.rating - a.rating);
                break;
            case 'newest':
                festivalProds.sort((a, b) => parseInt(b.id.replace('ART-', '')) - parseInt(a.id.replace('ART-', '')));
                break;
            default: // recommended
                festivalProds.sort((a, b) => b.festivalDiscount - a.festivalDiscount || b.rating - a.rating);
        }

        // Get unique categories from festival products for filter
        const allFestProds = getFestivalProducts(festival.id);
        const availableCategories = [...new Set(allFestProds.map(p => p.category))];

        container.innerHTML = `
            <!-- Festival Banner -->
            <div class="festival-banner" style="background: ${festival.bannerGradient};">
                <span class="festival-banner-emoji">${festival.emoji} FESTIVE HANDCRAFTS ${festival.emoji}</span>
                <h1>Celebrate ${festival.name} with Handmade India</h1>
                <p>Discover beautiful handcrafted products from local artisans. Up to ${festival.discountPercent}% off on curated festival collections.</p>
                <div class="festival-banner-actions">
                    <button class="btn btn-festival-primary" id="banner-shop-btn">
                        <i class="ph ph-shopping-bag"></i> Shop Festival Collection
                    </button>
                    <button class="btn btn-festival-outline" id="banner-offers-btn">
                        <i class="ph ph-tag"></i> View All Offers
                    </button>
                </div>
            </div>

            <!-- Festival Selection -->
            <div class="festival-section">
                <div class="festival-section-header">
                    <div>
                        <h2>🎊 Choose Your Festival</h2>
                        <p>Select a festival to explore its curated handcraft collection</p>
                    </div>
                </div>
                <div class="festival-cards-scroll" id="festival-cards">
                    ${festivals.map(f => `
                        <div class="festival-select-card ${f.id === state.selectedFestival ? 'active' : ''}" data-festival="${f.id}" style="--card-color: ${f.bannerGradient.split(',')[1] || '#D97757'};">
                            <div style="position:absolute; top:0; left:0; right:0; height:4px; background: ${f.bannerGradient};"></div>
                            <span class="festival-select-card-emoji">${f.emoji}</span>
                            <h4>${f.name}</h4>
                            <p>${f.description}</p>
                            <button class="btn btn-outline" style="font-size: 0.8rem; padding: 6px 14px;">
                                Explore Collection
                            </button>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Countdown Timer -->
            <div class="festival-countdown" id="countdown-section">
                <h3><i class="ph ph-timer"></i> ⏰ ${expired ? 'Festival Sale Status' : `${festival.name} Sale Ends In`}</h3>
                <div id="countdown-display">
                    ${renderCountdown(festival)}
                </div>
            </div>

            <!-- Gift Collections -->
            <div class="festival-section">
                <div class="festival-section-header">
                    <div>
                        <h2>🎁 Festival Gift Collections</h2>
                        <p>Find the perfect handcrafted gift for every budget and occasion</p>
                    </div>
                    ${state.giftCategory ? `<button class="btn btn-outline" id="clear-gift-filter" style="padding: 8px 16px; font-size: 0.85rem;"><i class="ph ph-x"></i> Clear Filter</button>` : ''}
                </div>
                <div class="gift-categories-grid">
                    ${giftCategories.map(gc => `
                        <div class="gift-category-card ${state.giftCategory === gc.id ? 'active' : ''}" data-gift="${gc.id}">
                            <i class="ph ${gc.icon}"></i>
                            <h4>${gc.name}</h4>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Main Products Layout with Filters -->
            <div class="festival-section">
                <div class="festival-section-header">
                    <div>
                        <h2>🔥 Featured Festival Products</h2>
                        <p>${festivalProds.length} products in the ${festival.name} collection</p>
                    </div>
                </div>

                <!-- Mobile filter toggle -->
                <button class="btn btn-outline festival-filter-toggle" id="toggle-filters">
                    <i class="ph ph-faders"></i> Filters & Sort
                </button>

                <div class="festival-main-layout">
                    <!-- Filters Sidebar -->
                    <aside class="festival-filter-sidebar ${state.filtersOpen ? 'open' : ''}" id="filter-sidebar">
                        <h3 style="margin-bottom: 20px; font-size: 1.2rem; display: flex; align-items: center; gap: 8px;">
                            <i class="ph ph-faders"></i> Filters
                        </h3>

                        <!-- Festival Filter -->
                        <div class="festival-filter-group">
                            <h4>Festival</h4>
                            ${festivals.map(f => `
                                <label>
                                    <input type="radio" name="filter-festival" value="${f.id}" ${state.selectedFestival === f.id ? 'checked' : ''}>
                                    ${f.emoji} ${f.name}
                                </label>
                            `).join('')}
                        </div>

                        <!-- Category Filter -->
                        <div class="festival-filter-group">
                            <h4>Category</h4>
                            <label><input type="radio" name="filter-category" value="all" ${state.category === 'all' ? 'checked' : ''}> All</label>
                            ${availableCategories.map(cat => `
                                <label><input type="radio" name="filter-category" value="${cat}" ${state.category === cat ? 'checked' : ''}> ${cat.charAt(0).toUpperCase() + cat.slice(1)}</label>
                            `).join('')}
                        </div>

                        <!-- Price Range -->
                        <div class="festival-filter-group">
                            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 8px;">
                                <h4 style="margin-bottom:0;">Price Range</h4>
                                <span style="font-size: 0.85rem; font-weight: 600; color: var(--primary);" id="price-label">₹${state.maxPrice.toLocaleString('en-IN')}</span>
                            </div>
                            <input type="range" id="price-filter" min="0" max="10000" step="250" value="${state.maxPrice}" style="width: 100%; accent-color: var(--primary);">
                        </div>

                        <!-- Discount Filter -->
                        <div class="festival-filter-group">
                            <h4>Minimum Discount</h4>
                            <label><input type="radio" name="filter-discount" value="0" ${state.minDiscount === 0 ? 'checked' : ''}> Any</label>
                            <label><input type="radio" name="filter-discount" value="10" ${state.minDiscount === 10 ? 'checked' : ''}> 10% or more</label>
                            <label><input type="radio" name="filter-discount" value="15" ${state.minDiscount === 15 ? 'checked' : ''}> 15% or more</label>
                            <label><input type="radio" name="filter-discount" value="20" ${state.minDiscount === 20 ? 'checked' : ''}> 20% or more</label>
                        </div>

                        <!-- Rating Filter -->
                        <div class="festival-filter-group">
                            <h4>Rating</h4>
                            <label><input type="radio" name="filter-rating" value="0" ${state.minRating === 0 ? 'checked' : ''}> Any</label>
                            <label><input type="radio" name="filter-rating" value="4" ${state.minRating === 4 ? 'checked' : ''}> ⭐ 4.0+</label>
                            <label><input type="radio" name="filter-rating" value="4.5" ${state.minRating === 4.5 ? 'checked' : ''}> ⭐ 4.5+</label>
                            <label><input type="radio" name="filter-rating" value="4.8" ${state.minRating === 4.8 ? 'checked' : ''}> ⭐ 4.8+</label>
                        </div>

                        <!-- Sorting -->
                        <div class="festival-filter-group">
                            <h4>Sort By</h4>
                            <select id="sort-filter" style="width: 100%; padding: 10px; border-radius: 8px; border: 1px solid var(--border); font-family: var(--font-sans); outline: none; cursor: pointer;">
                                <option value="recommended" ${state.sortBy === 'recommended' ? 'selected' : ''}>Recommended</option>
                                <option value="price-low" ${state.sortBy === 'price-low' ? 'selected' : ''}>Price: Low to High</option>
                                <option value="price-high" ${state.sortBy === 'price-high' ? 'selected' : ''}>Price: High to Low</option>
                                <option value="discount" ${state.sortBy === 'discount' ? 'selected' : ''}>Highest Discount</option>
                                <option value="rating" ${state.sortBy === 'rating' ? 'selected' : ''}>Highest Rated</option>
                                <option value="newest" ${state.sortBy === 'newest' ? 'selected' : ''}>Newest</option>
                            </select>
                        </div>
                    </aside>

                    <!-- Products Grid -->
                    <div>
                        ${festivalProds.length > 0 ? `
                            <div class="product-grid" style="grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));">
                                ${festivalProds.map(fp => getFestivalProductCard(fp)).join('')}
                            </div>
                        ` : `
                            <div style="text-align: center; padding: 64px 24px; background: var(--bg-card); border-radius: 16px; border: 1px dashed var(--border);">
                                <i class="ph ph-magnifying-glass" style="font-size: 3rem; color: var(--text-muted); margin-bottom: 16px; display: block;"></i>
                                <h3 style="margin-bottom: 8px;">No products match your filters</h3>
                                <p style="color: var(--text-muted); margin-bottom: 20px;">Try adjusting your filters or selecting a different festival.</p>
                                <button class="btn btn-primary" id="reset-filters-btn">Reset Filters</button>
                            </div>
                        `}

                        <!-- Gift Personalization (shown below products) -->
                        ${festivalProds.length > 0 ? `
                            <div class="festival-gift-panel" style="margin-top: 32px;">
                                <h4><i class="ph ph-gift"></i> 🎁 Gift Options</h4>
                                <p style="font-size: 0.88rem; color: var(--text-muted); margin-bottom: 16px;">
                                    Add personalized gift options to any product before adding to cart.
                                </p>
                                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
                                    <div class="festival-gift-field">
                                        <label>Recipient Name</label>
                                        <input type="text" id="gift-recipient" placeholder="Enter recipient's name">
                                    </div>
                                    <div class="festival-gift-field">
                                        <label>Personal Message</label>
                                        <input type="text" id="gift-message-input" placeholder="Add a heartfelt message">
                                    </div>
                                </div>
                                <label style="display: flex; align-items: center; gap: 8px; margin-top: 12px; cursor: pointer; font-size: 0.92rem;">
                                    <input type="checkbox" id="gift-wrap-check" style="accent-color: var(--primary);">
                                    <span>🎀 Add Festival Gift Wrapping (+₹50)</span>
                                </label>
                            </div>
                        ` : ''}
                    </div>
                </div>
            </div>

            <!-- Artisan Stories -->
            <div class="festival-section">
                <div class="festival-section-header">
                    <div>
                        <h2>👩‍🎨 Meet the Artisans Behind the Festival</h2>
                        <p>Your purchase directly supports these talented craftspeople</p>
                    </div>
                </div>
                <div class="festival-artisan-grid">
                    ${festivalArtisans.map(artisan => `
                        <div class="festival-artisan-card">
                            <div class="festival-artisan-header">
                                <div class="festival-artisan-avatar" style="background: ${artisan.color};">
                                    ${artisan.initials}
                                </div>
                                <div class="festival-artisan-info">
                                    <h4>${artisan.name}</h4>
                                    <span class="craft-type">${artisan.craft}</span>
                                    <span class="location"><i class="ph ph-map-pin"></i> ${artisan.location}</span>
                                </div>
                            </div>
                            <div class="festival-artisan-story">
                                "${artisan.story}"
                            </div>
                            <div class="festival-artisan-footer">
                                <span><i class="ph ph-package"></i> ${artisan.productCount} products</span>
                                <a href="#/search?q=${encodeURIComponent(artisan.name.split(' ')[0])}" class="btn btn-outline" style="padding: 8px 16px; font-size: 0.82rem;">
                                    View Products
                                </a>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Support Banner -->
            <div style="background: rgba(74,93,78,0.06); border: 1px solid rgba(74,93,78,0.15); border-radius: 16px; padding: 32px; text-align: center; margin-bottom: 48px;">
                <h3 style="color: var(--secondary); margin-bottom: 12px; display: flex; align-items: center; justify-content: center; gap: 8px;">
                    <i class="ph ph-heart"></i> ❤️ Your Purchase Supports Local Artisans
                </h3>
                <p style="color: var(--text-muted); max-width: 600px; margin: 0 auto; font-size: 0.95rem; line-height: 1.6;">
                    Every product you buy directly supports marginalized artisan communities across India.
                    ${festival.freeDeliveryAbove ? `Free delivery on orders above ₹${festival.freeDeliveryAbove.toLocaleString('en-IN')} during the ${festival.name} sale!` : ''}
                </p>
            </div>
        `;

        // ─── Attach Event Listeners ───────────────────
        attachEventListeners();
        startCountdown(festival);
    };

    // ─── Event Listeners ──────────────────────────────
    const attachEventListeners = () => {
        // Festival card selection
        container.querySelectorAll('.festival-select-card').forEach(card => {
            card.addEventListener('click', () => {
                state.selectedFestival = card.dataset.festival;
                state.giftCategory = null;
                state.category = 'all';
                renderPage();
            });
        });

        // Gift category selection
        container.querySelectorAll('.gift-category-card').forEach(card => {
            card.addEventListener('click', () => {
                const giftId = card.dataset.gift;
                state.giftCategory = state.giftCategory === giftId ? null : giftId;
                renderPage();
            });
        });

        // Clear gift filter
        const clearGiftBtn = container.querySelector('#clear-gift-filter');
        if (clearGiftBtn) {
            clearGiftBtn.addEventListener('click', () => {
                state.giftCategory = null;
                renderPage();
            });
        }

        // Filter sidebar toggle (mobile)
        const toggleBtn = container.querySelector('#toggle-filters');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                const sidebar = container.querySelector('#filter-sidebar');
                if (sidebar) {
                    sidebar.classList.toggle('open');
                    state.filtersOpen = sidebar.classList.contains('open');
                }
            });
        }

        // Festival radio filters
        container.querySelectorAll('input[name="filter-festival"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                state.selectedFestival = e.target.value;
                state.category = 'all';
                state.giftCategory = null;
                renderPage();
            });
        });

        // Category radio filters
        container.querySelectorAll('input[name="filter-category"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                state.category = e.target.value;
                renderPage();
            });
        });

        // Price range
        const priceFilter = container.querySelector('#price-filter');
        if (priceFilter) {
            priceFilter.addEventListener('input', (e) => {
                state.maxPrice = parseInt(e.target.value);
                const label = container.querySelector('#price-label');
                if (label) label.textContent = `₹${state.maxPrice.toLocaleString('en-IN')}`;
            });
            priceFilter.addEventListener('change', () => {
                renderPage();
            });
        }

        // Discount filter
        container.querySelectorAll('input[name="filter-discount"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                state.minDiscount = parseInt(e.target.value);
                renderPage();
            });
        });

        // Rating filter
        container.querySelectorAll('input[name="filter-rating"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                state.minRating = parseFloat(e.target.value);
                renderPage();
            });
        });

        // Sort
        const sortFilter = container.querySelector('#sort-filter');
        if (sortFilter) {
            sortFilter.addEventListener('change', (e) => {
                state.sortBy = e.target.value;
                renderPage();
            });
        }

        // Reset filters
        const resetBtn = container.querySelector('#reset-filters-btn');
        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                state.category = 'all';
                state.giftCategory = null;
                state.maxPrice = 10000;
                state.minDiscount = 0;
                state.minRating = 0;
                state.sortBy = 'recommended';
                renderPage();
            });
        }

        // Banner buttons
        const bannerShopBtn = container.querySelector('#banner-shop-btn');
        if (bannerShopBtn) {
            bannerShopBtn.addEventListener('click', () => {
                const productsSection = container.querySelector('.festival-main-layout');
                if (productsSection) productsSection.scrollIntoView({ behavior: 'smooth' });
            });
        }

        const bannerOffersBtn = container.querySelector('#banner-offers-btn');
        if (bannerOffersBtn) {
            bannerOffersBtn.addEventListener('click', () => {
                const giftSection = container.querySelector('.gift-categories-grid');
                if (giftSection) giftSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            });
        }

        // Add to Cart buttons
        container.querySelectorAll('.festival-add-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();

                const productId = btn.dataset.id;
                const festivalPrice = parseInt(btn.dataset.price);
                const giftRecipient = container.querySelector('#gift-recipient')?.value?.trim() || '';
                const giftMessage = container.querySelector('#gift-message-input')?.value?.trim() || '';
                const giftWrap = container.querySelector('#gift-wrap-check')?.checked || false;

                let cart = JSON.parse(localStorage.getItem('cart')) || [];
                let mappedCart = cart.map(item => typeof item === 'object' && item !== null ? item : { id: item, qty: 1, customization: {}, gift: {} });

                const newItem = {
                    id: productId,
                    qty: 1,
                    customization: {},
                    gift: {
                        wrap: giftWrap,
                        message: giftMessage || null,
                        recipient: giftRecipient || null
                    }
                };

                const matchIndex = mappedCart.findIndex(item =>
                    item.id === newItem.id &&
                    JSON.stringify(item.gift || {}) === JSON.stringify(newItem.gift)
                );

                if (matchIndex > -1) {
                    mappedCart[matchIndex].qty += 1;
                } else {
                    mappedCart.push(newItem);
                }

                localStorage.setItem('cart', JSON.stringify(mappedCart));
                if (window.updateCartBadge) window.updateCartBadge();

                // Toast
                const notif = document.createElement('div');
                notif.style.cssText = "position: fixed; bottom: 20px; right: 20px; background: var(--success); color: white; padding: 12px 24px; border-radius: 8px; box-shadow: var(--shadow-md); z-index: 1000; display: flex; align-items: center; gap: 8px; animation: fadeIn 0.3s ease;";
                notif.innerHTML = `<i class='ph-fill ph-check-circle'></i> Added to Cart`;
                document.body.appendChild(notif);
                setTimeout(() => notif.remove(), 2500);
            });
        });
    };

    // ─── Countdown Timer Logic ────────────────────────
    const startCountdown = (festival) => {
        if (countdownInterval) clearInterval(countdownInterval);

        countdownInterval = setInterval(() => {
            const cd = getFestivalCountdown(festival);
            const daysEl = container.querySelector('#cd-days');
            const hoursEl = container.querySelector('#cd-hours');
            const minsEl = container.querySelector('#cd-mins');
            const secsEl = container.querySelector('#cd-secs');

            if (cd.expired) {
                clearInterval(countdownInterval);
                const display = container.querySelector('#countdown-display');
                if (display) {
                    display.innerHTML = `<div class="countdown-expired"><i class="ph ph-clock-countdown"></i> Festival Sale Ended</div>`;
                }
                return;
            }

            if (daysEl) daysEl.textContent = String(cd.days).padStart(2, '0');
            if (hoursEl) hoursEl.textContent = String(cd.hours).padStart(2, '0');
            if (minsEl) minsEl.textContent = String(cd.minutes).padStart(2, '0');
            if (secsEl) secsEl.textContent = String(cd.seconds).padStart(2, '0');
        }, 1000);
    };

    // Initial render
    renderPage();

    // Clean up interval when navigating away
    const cleanup = () => {
        if (countdownInterval) clearInterval(countdownInterval);
        window.removeEventListener('hashchange', cleanup);
    };
    window.addEventListener('hashchange', cleanup);

    return container;
};
