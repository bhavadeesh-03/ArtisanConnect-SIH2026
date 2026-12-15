import { products } from '../data.js';
import { t } from '../i18n.js';

export const renderCart = () => {
    const container = document.createElement('div');
    container.className = 'container';

    let rawCart = JSON.parse(localStorage.getItem('cart')) || [];

    if (rawCart.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; padding:100px 0;">
                <i class="ph ph-shopping-cart" style="font-size: 4rem; color: var(--text-muted); margin-bottom: 16px;"></i>
                <h2>${t('cartEmpty')}</h2>
                <p style="color: var(--text-muted); margin-bottom: 24px;">${t('cartEmptyMsg')}</p>
                <a href="#/search" class="btn btn-primary">${t('startShopping')}</a>
            </div>
        `;
        return container;
    }

    // Group items that are identical
    let grouped = [];
    rawCart.forEach(item => {
        let obj = typeof item === 'object' && item !== null ? item : { id: item, qty: 1, customization: {}, gift: {} };
        
        let match = grouped.find(g => 
            g.id === obj.id &&
            JSON.stringify(g.customization || {}) === JSON.stringify(obj.customization || {}) &&
            JSON.stringify(g.gift || {}) === JSON.stringify(obj.gift || {})
        );
        
        if (match) {
            match.qty += (obj.qty || 1);
        } else {
            grouped.push(JSON.parse(JSON.stringify(obj)));
        }
    });

    let subtotal = 0;

    const itemsHtml = grouped.map(item => {
        const product = products.find(p => p.id === item.id);
        if (!product) return '';

        // Calculate base and custom costs
        const basePrice = (typeof item.price === 'number' && !isNaN(item.price)) ? item.price : product.price;
        const hasCustomization = item.customization && (item.customization.color || item.customization.size || item.customization.notes);
        const customCost = hasCustomization ? Math.round(product.price * 0.15) : 0;
        const wrapCost = (item.gift && item.gift.wrap) ? 50 : 0;
        const messageCost = (item.gift && item.gift.message) ? 20 : 0;
        
        const unitPrice = basePrice + customCost + wrapCost + messageCost;
        const itemTotal = unitPrice * item.qty;
        subtotal += itemTotal;

        // Generate unique key for identification
        const uniqueKey = `${item.id}-${item.customization?.color || ''}-${item.customization?.size || ''}-${item.customization?.notes || ''}-${item.gift?.wrap || ''}-${item.gift?.message || ''}`;

        return `
            <div style="display: flex; gap: 20px; padding: 24px; border: 1px solid var(--border); border-radius: 12px; margin-bottom: 16px; background: var(--bg-card); align-items: center;">
                <img src="${product.image}" style="width: 100px; height: 100px; object-fit: cover; border-radius: 8px;">
                <div style="flex: 1;">
                    <h3 style="margin-bottom: 4px; font-size: 1.1rem;">${product.title}</h3>
                    <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 4px;">${t('artisan')}: ${product.artisan}</p>
                    
                    ${item.appliedCoupon ? `
                        <div style="font-size: 0.82rem; color: #047857; font-weight: 600; margin-bottom: 4px; display: flex; align-items: center; gap: 4px;">
                            <i class="ph-fill ph-ticket"></i>
                            <span>Coupon <strong>${item.appliedCoupon}</strong> Applied (Amount Deducted)</span>
                        </div>
                    ` : ''}

                    <!-- Customization details -->
                    ${hasCustomization ? `
                        <div style="font-size: 0.85rem; color: var(--primary); margin-bottom: 4px; display: flex; align-items: center; gap: 4px;">
                            <i class="ph ph-scissors" style="font-size: 0.95rem;"></i>
                            <span><strong>Customization (+15%):</strong> ${item.customization.color || 'Default'}, ${item.customization.size || 'Standard'} ${item.customization.notes ? `(${item.customization.notes})` : ''}</span>
                        </div>
                    ` : ''}
                    
                    <!-- Gift options details -->
                    ${item.gift && (item.gift.wrap || item.gift.message) ? `
                        <div style="font-size: 0.85rem; color: var(--success); margin-bottom: 4px; display: flex; align-items: center; gap: 4px;">
                            <i class="ph ph-gift" style="font-size: 0.95rem;"></i>
                            <span><strong>Gift:</strong> ${item.gift.wrap ? 'Wrapper (+₹50) ' : ''} ${item.gift.message ? `Message (+₹20): "${item.gift.message}"` : ''}</span>
                        </div>
                    ` : ''}

                    <div style="font-weight: 600; color: var(--primary); margin-top: 6px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap;">
                        <span>₹${unitPrice.toLocaleString('en-IN')}</span>
                        ${basePrice < product.price ? `
                            <span style="font-size:0.82rem; text-decoration:line-through; color:var(--text-muted); font-weight:400;">
                                ₹${(product.price + customCost + wrapCost + messageCost).toLocaleString('en-IN')}
                            </span>
                            <span style="font-size: 0.75rem; color: #047857; font-weight: 700; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 2px 6px; border-radius: 4px;">
                                Deal / Coupon Price
                            </span>
                        ` : ''}
                        <span style="font-size:0.8rem; font-weight:400; color:var(--text-muted);">/ unit</span>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 16px;">
                    <div style="display: flex; align-items: center; border: 1px solid var(--border); border-radius: 8px; padding: 4px 8px;">
                        <button style="border:none; background:transparent; cursor:pointer; padding:4px;" onclick="updateQty('${uniqueKey}', -1)"><i class="ph ph-minus"></i></button>
                        <span style="padding: 0 12px; font-weight: 500;">${item.qty}</span>
                        <button style="border:none; background:transparent; cursor:pointer; padding:4px;" onclick="updateQty('${uniqueKey}', 1)"><i class="ph ph-plus"></i></button>
                    </div>
                    <div style="font-weight: 600; width: 90px; text-align: right;">₹${itemTotal.toLocaleString('en-IN')}</div>
                    <button style="border:none; background:transparent; color:#ef4444; cursor:pointer; padding:8px; font-size:1.2rem;" onclick="removeFromCart('${uniqueKey}')"><i class="ph ph-trash"></i></button>
                </div>
            </div>
        `;
    }).join('');

    const gst = subtotal * 0.12; // 12% GST example
    const total = subtotal + gst;

    container.innerHTML = `
        <div class="page-header">
            <h2>${t('shoppingCart')}</h2>
            <p>${t('reviewItems')}</p>
        </div>
        
        <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 40px; align-items: start;">
            <div>
                ${itemsHtml}
            </div>
            
            <div style="background: var(--bg-card); padding: 24px; border-radius: 16px; border: 1px solid var(--border); position: sticky; top: 100px;">
                <h3 style="margin-bottom: 24px;">${t('orderSummary')}</h3>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 12px; color: var(--text-muted);">
                    <span>${t('subtotal')}</span>
                    <span>₹${subtotal.toLocaleString('en-IN')}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 12px; color: var(--text-muted);">
                    <span>${t('shipping')}</span>
                    <span style="color: var(--success);">${t('free')}</span>
                </div>
                <div style="display: flex; justify-content: space-between; margin-bottom: 24px; color: var(--text-muted); padding-bottom: 24px; border-bottom: 1px solid var(--border);">
                    <span>${t('estimatedGST')}</span>
                    <span>₹${gst.toLocaleString('en-IN')}</span>
                </div>
                
                <div style="display: flex; justify-content: space-between; margin-bottom: 24px; font-size: 1.2rem; font-weight: 700;">
                    <span>${t('total')}</span>
                    <span style="color: var(--primary);">₹${total.toLocaleString('en-IN')}</span>
                </div>
                
                <button class="btn btn-primary" style="width: 100%; padding: 16px; font-size: 1.1rem;" onclick="checkout()">
                    ${t('proceedCheckout')}
                </button>
                
                <div style="text-align: center; margin-top: 16px; font-size: 0.85rem; color: var(--text-muted); display: flex; align-items: center; justify-content: center; gap: 4px;">
                    <i class="ph-fill ph-lock-key"></i> ${t('secureCheckout')}
                </div>
            </div>
        </div>
    `;

    // Add global functions for inline handlers
    window.updateQty = (uniqueKey, change) => {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        let mappedCart = cart.map(item => typeof item === 'object' && item !== null ? item : { id: item, qty: 1, customization: {}, gift: {} });
        
        const matchIndex = mappedCart.findIndex(item => {
            const key = `${item.id}-${item.customization?.color || ''}-${item.customization?.size || ''}-${item.customization?.notes || ''}-${item.gift?.wrap || ''}-${item.gift?.message || ''}`;
            return key === uniqueKey;
        });
        
        if (matchIndex > -1) {
            if (change === 1) {
                mappedCart[matchIndex].qty = (mappedCart[matchIndex].qty || 1) + 1;
            } else {
                mappedCart[matchIndex].qty = (mappedCart[matchIndex].qty || 1) - 1;
                if (mappedCart[matchIndex].qty <= 0) {
                    mappedCart.splice(matchIndex, 1);
                }
            }
        }
        localStorage.setItem('cart', JSON.stringify(mappedCart));
        window.updateCartBadge();
        window.dispatchEvent(new Event('hashchange')); // re-render
    };

    window.removeFromCart = (uniqueKey) => {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        let mappedCart = cart.map(item => typeof item === 'object' && item !== null ? item : { id: item, qty: 1, customization: {}, gift: {} });
        
        const filteredCart = mappedCart.filter(item => {
            const key = `${item.id}-${item.customization?.color || ''}-${item.customization?.size || ''}-${item.customization?.notes || ''}-${item.gift?.wrap || ''}-${item.gift?.message || ''}`;
            return key !== uniqueKey;
        });
        
        localStorage.setItem('cart', JSON.stringify(filteredCart));
        window.updateCartBadge();
        window.dispatchEvent(new Event('hashchange'));
    };

    window.checkout = () => {
        alert("Checkout functionality would connect to a payment gateway here!");
        localStorage.removeItem('cart');
        window.updateCartBadge();
        window.location.hash = '#/dashboard';
    };

    return container;
};
