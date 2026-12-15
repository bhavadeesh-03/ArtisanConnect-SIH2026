import { products, categories } from '../data.js';
import { getCampaign, getDealsProducts, getCountdown } from '../dealsData.js';
import { t } from '../i18n.js';

const catTranslationKeys = {
    handloom: 'catHandloom',
    paintings: 'catPaintings',
    pottery: 'catPottery',
    woodcraft: 'catWoodcraft',
    jewellery: 'catJewellery',
    handicrafts: 'catHandicrafts',
};

export const renderHome = () => {
    const container = document.createElement('div');
    container.className = 'container';

    // Hero Section
    const hero = `
        <div class="hero-section" style="text-align: center; padding: 60px 0; background: linear-gradient(to right, rgba(217,119,87,0.1), rgba(74,93,78,0.1)); border-radius: 24px; margin-bottom: 60px;">
            <h1 style="font-size: 3rem; margin-bottom: 20px;">${t('heroTitle')}</h1>
            <p style="font-size: 1.2rem; color: var(--text-muted); max-width: 600px; margin: 0 auto 30px;">
                ${t('heroSubtitle')}
            </p>
            <div style="display: flex; gap: 16px; justify-content: center; flex-wrap: wrap;">
                <a href="#/search" class="btn btn-primary" style="font-size: 1.1rem; padding: 14px 32px;">
                    <i class="ph ph-shopping-bag"></i> ${t('shopNow')}
                </a>
            </div>
        </div>
    `;

    // Wishlist cache
    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];

    // Helper card renderer
    const renderCard = (p) => {
        const isWishlisted = wishlist.includes(p.id);
        return `
            <div class="product-card" style="position: relative;">
                <button class="product-card-wishlist wishlist-btn ${isWishlisted ? 'active' : ''}" data-id="${p.id}" onclick="toggleWishlist('${p.id}', event)" style="color: ${isWishlisted ? '#ef4444' : 'inherit'};">
                    <i class="${isWishlisted ? 'ph-fill ph-heart' : 'ph ph-heart'}"></i>
                </button>
                <a href="#/product?id=${p.id}" style="display: block; color: inherit;">
                    ${p.verified ? `<div class="product-badge"><i class="ph-fill ph-check-circle"></i> ${t('verified')}</div>` : ''}
                    <img src="${p.image}" alt="${p.title}" class="product-img" loading="lazy" onerror="this.onerror=null; this.src='assets/painting.jpg';">
                    <div class="product-info">
                        <div class="product-category">${p.category}</div>
                        <h3 class="product-title">${p.title}</h3>
                        <div class="product-price">₹${p.price.toLocaleString('en-IN')}</div>
                        <div class="product-meta">
                            <span class="artisan-name"><i class="ph ph-user"></i> ${p.artisan}</span>
                            <span style="display:flex; align-items:center; gap:4px; color: #f59e0b;">
                                <i class="ph-fill ph-star"></i> ${p.rating}
                            </span>
                        </div>
                    </div>
                </a>
            </div>
        `;
    };

    // 1st Feature: Discover Authentic Handicrafts (General Showcase)
    const featuredHtml = products.slice(0, 6).map(renderCard).join('');
    const featuredSection = `
        <div class="section">
            <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px;">
                <div>
                    <h2 style="font-size: 1.8rem; margin-bottom: 8px;">${t('recommendedForYou')} <i class="ph-fill ph-sparkle" style="color: #8b5cf6;"></i></h2>
                    <p style="color: var(--text-muted);">${t('basedOnSearches')}</p>
                </div>
                <a href="#/search" class="btn btn-outline">${t('viewAll')}</a>
            </div>
            <div class="product-grid">
                ${featuredHtml}
            </div>
        </div>
    `;


    // 2nd Feature: Monthly Artisan Deals Section
    const campaign = getCampaign();
    const allDeals = getDealsProducts();
    // Prioritize showing woodcraft and painting deal products along with other deals
    const dealProducts = [
        ...allDeals.filter(dp => dp.category === 'woodcraft'),
        ...allDeals.filter(dp => dp.category === 'paintings'),
        ...allDeals.filter(dp => dp.category !== 'paintings' && dp.category !== 'woodcraft')
    ].slice(0, 8);

    const monthlyDealsSection = `
        <div class="section" style="margin-top: 48px; background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%); padding: 36px 32px; border-radius: 20px; color: white; box-shadow: var(--shadow-md);">
            <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 24px; flex-wrap: wrap; gap: 16px;">
                <div>
                    <div style="display: flex; align-items: center; gap: 8px; font-size: 0.85rem; font-weight: 700; color: #FFB74D; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 6px;">
                        <i class="ph-fill ph-tag"></i> 🛍️ MONTHLY ARTISAN SALE & MARGINAL DEALS
                    </div>
                    <h2 style="font-size: 2rem; color: white; font-weight: 700; margin-bottom: 6px;">${campaign.title}</h2>
                    <p style="color: rgba(255,255,255,0.8);">${campaign.subtitle}</p>
                </div>
                <a href="#/deals" class="btn btn-primary" style="padding: 12px 24px; font-size: 1rem; background: var(--primary); border: none;">
                    <i class="ph ph-lightning"></i> Explore All Monthly Deals
                </a>
            </div>

            <div class="product-grid" style="grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 20px;">
                ${dealProducts.map(dp => `
                    <div style="background: white; color: var(--text-main); border-radius: 12px; overflow: hidden; position: relative; display: flex; flex-direction: column; justify-content: space-between;">
                        <div style="position: absolute; top: 10px; left: 10px; background: #ef4444; color: white; padding: 4px 8px; border-radius: 6px; font-weight: 700; font-size: 0.78rem; z-index: 2;">
                            ${dp.discountPercent}% OFF
                        </div>
                        <a href="#/product?id=${dp.id}" style="display: block; color: inherit; text-decoration: none;">
                            <img src="${dp.image}" alt="${dp.title}" style="width: 100%; height: 220px; object-fit: contain; background: #fbf9f5; padding: 6px;" loading="lazy" onerror="this.onerror=null; this.src='assets/painting.jpg';">
                            <div style="padding: 14px;">
                                <div style="font-size: 0.75rem; color: var(--text-muted); text-transform: uppercase;">${dp.category}</div>
                                <h3 style="font-size: 0.95rem; font-weight: 600; margin-bottom: 6px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${dp.title}</h3>
                                <div style="display: flex; align-items: baseline; gap: 8px; margin-bottom: 6px;">
                                    <span style="font-size: 1.1rem; font-weight: 700; color: var(--primary);">₹${dp.dealPrice.toLocaleString('en-IN')}</span>
                                    <span style="font-size: 0.82rem; text-decoration: line-through; color: var(--text-muted);">₹${dp.originalPrice.toLocaleString('en-IN')}</span>
                                </div>
                                ${dp.couponCode ? `<div style="font-size: 0.75rem; color: #047857; font-weight: 600;">🎟️ Extra ${dp.couponDiscount ? `₹${dp.couponDiscount}` : `${dp.couponDiscountPercent}%`} OFF</div>` : ''}
                            </div>
                        </a>
                        <div style="padding: 0 14px 14px 14px;">
                            <a href="#/deals" class="btn btn-outline" style="width: 100%; padding: 8px; font-size: 0.82rem; text-align: center; display: block;">View Deal</a>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;

    container.innerHTML = hero + featuredSection + monthlyDealsSection;

    return container;
};
