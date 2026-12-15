import { products } from '../data.js';
import { t } from '../i18n.js';

export const renderWishlist = () => {
    const container = document.createElement('div');
    container.className = 'container';
    
    let wishlistRaw = localStorage.getItem('wishlist');
    let wishlistIds;
    
    // Seed default items only on the very first visit if key doesn't exist
    if (wishlistRaw === null) {
        wishlistIds = ['ART-000124', 'ART-000127'];
        localStorage.setItem('wishlist', JSON.stringify(wishlistIds));
    } else {
        wishlistIds = JSON.parse(wishlistRaw);
    }
    
    const wishlistProducts = wishlistIds.map(id => products.find(p => p.id === id)).filter(Boolean);
    
    const productCards = wishlistProducts.map(p => `
        <div class="product-card" style="position: relative;">
            ${p.verified ? `<div class="product-badge"><i class="ph-fill ph-check-circle"></i> ${t('verified')}</div>` : ''}
            <button class="product-card-wishlist wishlist-btn active" data-id="${p.id}" onclick="toggleWishlist('${p.id}', event)" style="color: #ef4444;">
                <i class="ph-fill ph-heart"></i>
            </button>
            <a href="#/product?id=${p.id}">
                <img src="${p.image}" alt="${p.title}" class="product-img">
            </a>
            <div class="product-info">
                <div class="product-category">${p.category}</div>
                <h3 class="product-title"><a href="#/product?id=${p.id}" style="color: inherit;">${p.title}</a></h3>
                <div class="product-price">₹${p.price.toLocaleString('en-IN')}</div>
                <div class="product-meta">
                    <span class="artisan-name"><i class="ph ph-user"></i> ${p.artisan}</span>
                    <span style="display:flex; align-items:center; gap:4px; color: #f59e0b;">
                        <i class="ph-fill ph-star"></i> ${p.rating}
                    </span>
                </div>
                <div style="margin-top: 16px; display: flex; gap: 8px;">
                    <button class="btn btn-primary add-cart-btn" data-id="${p.id}" style="flex: 1; padding: 10px; font-size: 0.9rem;">
                        <i class="ph ph-shopping-cart"></i> ${t('addToCart')}
                    </button>
                </div>
            </div>
        </div>
    `).join('');
    
    container.innerHTML = `
        <div class="page-header">
            <div style="display: flex; justify-content: space-between; align-items: flex-end;">
                <div>
                    <h2><i class="ph-fill ph-heart" style="color: #ef4444;"></i> ${t('myWishlist')}</h2>
                    <p>${wishlistProducts.length} ${t('savedItems')}</p>
                </div>
                ${wishlistProducts.length > 0 ? `
                    <button class="btn btn-outline" id="clear-wishlist" style="padding: 10px 20px; font-size: 0.9rem;">
                        <i class="ph ph-trash"></i> ${t('clearAll')}
                    </button>
                ` : ''}
            </div>
        </div>
        
        ${wishlistProducts.length > 0 ? `
            <div class="product-grid">
                ${productCards}
            </div>
        ` : `
            <div style="text-align:center; padding:100px 0;">
                <i class="ph ph-heart" style="font-size: 4rem; color: var(--text-muted); margin-bottom: 16px;"></i>
                <h2>${t('wishlistEmpty')}</h2>
                <p style="color: var(--text-muted); margin-bottom: 24px;">${t('wishlistEmptyMsg')}</p>
                <a href="#/search" class="btn btn-primary">${t('exploreProducts')}</a>
            </div>
        `}
    `;
    
    // Unified wishlist toggle helper manages removals reactively
    
    // Event: Add to cart from wishlist
    container.querySelectorAll('.add-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const id = btn.dataset.id;
            let cart = JSON.parse(localStorage.getItem('cart')) || [];
            cart.push(id);
            localStorage.setItem('cart', JSON.stringify(cart));
            if (window.updateCartBadge) window.updateCartBadge();
            
            const notif = document.createElement('div');
            notif.style.cssText = "position: fixed; bottom: 20px; right: 20px; background: var(--success); color: white; padding: 12px 24px; border-radius: 8px; box-shadow: 0 8px 24px rgba(0,0,0,0.15); z-index: 1000; display: flex; align-items: center; gap: 8px; animation: fadeIn 0.3s ease;";
            notif.innerHTML = `<i class='ph-fill ph-check-circle'></i> ${t('addedToCart')}`;
            document.body.appendChild(notif);
            setTimeout(() => notif.remove(), 2500);
        });
    });
    
    // Event: Clear all
    const clearBtn = container.querySelector('#clear-wishlist');
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            localStorage.setItem('wishlist', JSON.stringify([]));
            window.dispatchEvent(new Event('hashchange'));
        });
    }
    
    return container;
};
