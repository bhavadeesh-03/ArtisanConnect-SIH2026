import { products } from '../data.js';
import { t } from '../i18n.js';

// Discount tiers based on bulk quantity — platform absorbs the discount, artisan profit unchanged
const DISCOUNT_TIERS = [
    { minQty: 50,   maxDiscount: 2,  label: 'Starter Bulk' },
    { minQty: 100,  maxDiscount: 4,  label: 'Small Bulk' },
    { minQty: 250,  maxDiscount: 7,  label: 'Medium Bulk' },
    { minQty: 500,  maxDiscount: 10, label: 'Large Bulk' },
    { minQty: 750,  maxDiscount: 15, label: 'Premium Bulk' },
    { minQty: 1000, maxDiscount: 20, label: 'Enterprise Bulk' },
];

function getDiscountForQty(qty) {
    let discount = 0;
    let tierLabel = 'No Discount';
    for (const tier of DISCOUNT_TIERS) {
        if (qty >= tier.minQty) {
            discount = tier.maxDiscount;
            tierLabel = tier.label;
        }
    }
    return { discount, tierLabel };
}

function getActiveRequests() {
    return JSON.parse(localStorage.getItem('b2b_requests')) || [];
}

function saveActiveRequests(requests) {
    localStorage.setItem('b2b_requests', JSON.stringify(requests));
}

function formatDate(dateStr) {
    const d = new Date(dateStr);
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${d.getDate()} ${months[d.getMonth()]}`;
}

export const renderB2B = (params) => {
    const container = document.createElement('div');
    container.className = 'container';
    
    const productId = params ? params.get('product') : null;
    const product = productId ? products.find(p => p.id === productId) : null;
    
    const initialQty = 500;
    const initialProduct = product || products[0];
    const initialDiscount = getDiscountForQty(initialQty);
    const discountedPrice = Math.round(initialProduct.price * (1 - initialDiscount.discount / 100));
    
    const activeRequests = getActiveRequests();

    container.innerHTML = `
        <div class="page-header">
            <h2><i class="ph ph-buildings" style="color: var(--primary);"></i> ${t('b2bTitle')}</h2>
            <p>${t('b2bSubtitle')}</p>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: start;">
            <!-- Bulk Order Form -->
            <div style="background: var(--bg-card); border-radius: 16px; border: 1px solid var(--border); padding: 32px;">
                <h3 style="margin-bottom: 24px; font-size: 1.3rem; display: flex; align-items: center; gap: 8px;">
                    <i class="ph ph-package"></i> ${t('requestBulk')}
                </h3>
                
                <form id="bulk-order-form" style="display: flex; flex-direction: column; gap: 20px;">
                    <div>
                        <label style="display: block; margin-bottom: 8px; font-weight: 500; color: var(--text-muted); font-size: 0.9rem;">${t('productName')}</label>
                        <select id="bulk-product" style="width: 100%; padding: 12px 16px; border: 1px solid var(--border); border-radius: 8px; font-family: var(--font-sans); font-size: 1rem; background: white; outline: none;">
                            ${products.map(p => `<option value="${p.id}" ${p.id === productId ? 'selected' : ''}>${p.title} — ₹${p.price.toLocaleString('en-IN')}/unit</option>`).join('')}
                        </select>
                    </div>
                    
                    <div>
                        <label style="display: block; margin-bottom: 8px; font-weight: 500; color: var(--text-muted); font-size: 0.9rem;">${t('requiredQty')}</label>
                        <input type="number" id="bulk-qty" placeholder="e.g. 500" min="10" value="500" style="width: 100%; padding: 12px 16px; border: 1px solid var(--border); border-radius: 8px; font-family: var(--font-sans); font-size: 1rem; outline: none;">
                    </div>
                    
                    <!-- Predicted Discount Card -->
                    <div id="discount-preview" style="background: linear-gradient(135deg, rgba(40,167,69,0.06) 0%, rgba(217,119,87,0.06) 100%); border: 1px solid rgba(40,167,69,0.2); border-radius: 12px; padding: 20px; transition: all 0.3s ease;">
                        <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
                            <div style="display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--success);">
                                <i class="ph-fill ph-tag"></i> ${t('predictedDiscount')}
                            </div>
                            <span id="discount-tier-badge" style="padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; background: rgba(40,167,69,0.1); color: var(--success);">${initialDiscount.tierLabel}</span>
                        </div>
                        
                        <div style="display: flex; align-items: baseline; gap: 8px; margin-bottom: 8px;">
                            <span id="discount-percentage" style="font-size: 2rem; font-weight: 800; color: var(--success);">${initialDiscount.discount}%</span>
                            <span style="color: var(--text-muted); font-size: 0.9rem;">${t('offPerUnit')}</span>
                        </div>
                        
                        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                            <span style="color: var(--text-muted); font-size: 0.9rem; text-decoration: line-through;">₹${initialProduct.price.toLocaleString('en-IN')}</span>
                            <span id="discounted-price" style="font-weight: 700; color: var(--primary); font-size: 1.2rem;">₹${discountedPrice.toLocaleString('en-IN')}/unit</span>
                        </div>
                        
                        <!-- Discount tiers progress -->
                        <div style="margin-top: 12px;">
                            <div style="display: flex; justify-content: space-between; font-size: 0.75rem; color: var(--text-muted); margin-bottom: 6px;">
                                <span>50 units (2%)</span>
                                <span>1000+ units (20%)</span>
                            </div>
                            <div style="height: 6px; background: var(--border); border-radius: 3px; overflow: hidden;">
                                <div id="discount-progress" style="height: 100%; background: linear-gradient(90deg, var(--success), var(--primary)); border-radius: 3px; transition: width 0.4s ease; width: ${Math.min((initialQty / 1000) * 100, 100)}%;"></div>
                            </div>
                        </div>
                        
                        <div style="margin-top: 12px; padding: 10px 12px; background: rgba(255,255,255,0.7); border-radius: 8px; display: flex; align-items: center; gap: 8px; font-size: 0.82rem; color: var(--text-muted);">
                            <i class="ph ph-shield-check" style="color: var(--success); font-size: 1rem;"></i>
                            ${t('artisanFullPrice')}
                        </div>
                    </div>
                    
                    <div>
                        <label style="display: block; margin-bottom: 8px; font-weight: 500; color: var(--text-muted); font-size: 0.9rem;">${t('deliveryBy')}</label>
                        <input type="date" id="bulk-date" value="2026-10-15" style="width: 100%; padding: 12px 16px; border: 1px solid var(--border); border-radius: 8px; font-family: var(--font-sans); font-size: 1rem; outline: none;">
                    </div>
                    
                    <div>
                        <label style="display: block; margin-bottom: 8px; font-weight: 500; color: var(--text-muted); font-size: 0.9rem;">${t('companyName')}</label>
                        <input type="text" id="bulk-company" placeholder="${t('companyPlaceholder')}" style="width: 100%; padding: 12px 16px; border: 1px solid var(--border); border-radius: 8px; font-family: var(--font-sans); font-size: 1rem; outline: none;">
                    </div>
                    
                    <div>
                        <label style="display: block; margin-bottom: 8px; font-weight: 500; color: var(--text-muted); font-size: 0.9rem;">${t('additionalNotes')}</label>
                        <textarea id="bulk-notes" rows="3" placeholder="${t('notesPlaceholder')}" style="width: 100%; padding: 12px 16px; border: 1px solid var(--border); border-radius: 8px; font-family: var(--font-sans); font-size: 1rem; outline: none; resize: vertical;"></textarea>
                    </div>
                    
                    <button type="submit" class="btn btn-primary" style="padding: 16px; font-size: 1.1rem; margin-top: 8px;">
                        <i class="ph ph-paper-plane-tilt"></i> ${t('sendBulkRequest')}
                    </button>
                </form>
            </div>
            
            <!-- RFQ / Compare Quotes + Active Requests -->
            <div>
                <div style="background: var(--bg-card); border-radius: 16px; border: 1px solid var(--border); padding: 32px; margin-bottom: 24px;">
                    <h3 style="margin-bottom: 8px; font-size: 1.3rem; display: flex; align-items: center; gap: 8px;">
                        <i class="ph ph-scales"></i> ${t('compareQuotations')}
                    </h3>
                    <p style="color: var(--text-muted); margin-bottom: 24px; font-size: 0.95rem;">${t('rfqSubtitle')}</p>
                    
                    <div style="background: rgba(217, 119, 87, 0.05); border: 1px solid rgba(217, 119, 87, 0.15); border-radius: 12px; padding: 16px; margin-bottom: 16px;">
                        <div style="font-weight: 500; margin-bottom: 8px; color: var(--accent);">RFQ: 500 Handwoven Bags</div>
                        <div style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 16px;">3 ${t('respondedArtisans')}</div>
                        
                        <div style="display: flex; flex-direction: column; gap: 12px;">
                            <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: white; border-radius: 8px; border: 1px solid var(--border);">
                                <div style="display: flex; align-items: center; gap: 12px;">
                                    <div style="width: 36px; height: 36px; background: var(--secondary); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.85rem;">SA</div>
                                    <div>
                                        <div style="font-weight: 500;">Sita Artisans Co.</div>
                                        <div style="font-size: 0.8rem; color: var(--text-muted);">Rajasthan · ⭐ 4.8</div>
                                    </div>
                                </div>
                                <div style="text-align: right;">
                                    <div style="font-weight: 700; color: var(--primary); font-size: 1.1rem;">₹390/unit</div>
                                    <div style="font-size: 0.8rem; color: var(--success);">${t('bestPrice')}</div>
                                </div>
                            </div>
                            
                            <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: white; border-radius: 8px; border: 1px solid var(--border);">
                                <div style="display: flex; align-items: center; gap: 12px;">
                                    <div style="width: 36px; height: 36px; background: #8b5cf6; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.85rem;">RW</div>
                                    <div>
                                        <div style="font-weight: 500;">Ravi Weavers</div>
                                        <div style="font-size: 0.8rem; color: var(--text-muted);">Gujarat · ⭐ 4.6</div>
                                    </div>
                                </div>
                                <div style="text-align: right;">
                                    <div style="font-weight: 700; color: var(--accent); font-size: 1.1rem;">₹420/unit</div>
                                </div>
                            </div>
                            
                            <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; background: white; border-radius: 8px; border: 1px solid var(--border);">
                                <div style="display: flex; align-items: center; gap: 12px;">
                                    <div style="width: 36px; height: 36px; background: #f59e0b; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 600; font-size: 0.85rem;">MH</div>
                                    <div>
                                        <div style="font-weight: 500;">Meera Handicrafts</div>
                                        <div style="font-size: 0.8rem; color: var(--text-muted);">UP · ⭐ 4.5</div>
                                    </div>
                                </div>
                                <div style="text-align: right;">
                                    <div style="font-weight: 700; color: var(--accent); font-size: 1.1rem;">₹450/unit</div>
                                </div>
                            </div>
                        </div>
                        
                        <button class="btn btn-secondary" style="width: 100%; margin-top: 16px; padding: 12px;" onclick="selectSupplier()">
                            <i class="ph ph-check-circle"></i> ${t('selectBestSupplier')}
                        </button>
                    </div>
                </div>
                
                <!-- Active B2B Requests -->
                <div style="background: var(--bg-card); border-radius: 16px; border: 1px solid var(--border); padding: 32px;">
                    <h3 style="margin-bottom: 16px; font-size: 1.1rem; display: flex; align-items: center; gap: 8px;">
                        <i class="ph ph-clock-countdown"></i> ${t('yourActiveRequests')}
                    </h3>
                    
                    <div id="active-requests-list">
                        ${activeRequests.length === 0 ? `
                            <div id="no-requests-placeholder" style="text-align: center; padding: 24px; color: var(--text-muted);">
                                <i class="ph ph-tray" style="font-size: 2rem; display: block; margin-bottom: 8px; opacity: 0.4;"></i>
                                <p style="font-size: 0.9rem;">${t('noActiveRequests')}</p>
                            </div>
                        ` : activeRequests.map(req => `
                            <div class="active-request-item" style="padding: 16px; border: 1px solid var(--border); border-radius: 8px; margin-bottom: 12px; animation: fadeIn 0.4s ease;">
                                <div style="display: flex; justify-content: space-between; align-items: center;">
                                    <div>
                                        <div style="font-weight: 500;">${req.productTitle} × ${parseInt(req.qty).toLocaleString('en-IN')}</div>
                                        <div style="font-size: 0.85rem; color: var(--text-muted);">${t('discount')}: ${req.discount}% · ₹${parseInt(req.discountedPrice).toLocaleString('en-IN')}/unit · ${t('delivery')}: ${req.deliveryDate}</div>
                                    </div>
                                    <span style="padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; background: rgba(245, 158, 11, 0.1); color: #f59e0b;">${t('pending')}</span>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // === Dynamic discount preview on quantity/product change ===
    const qtyInput = container.querySelector('#bulk-qty');
    const productSelect = container.querySelector('#bulk-product');
    
    const updateDiscountPreview = () => {
        const qty = parseInt(qtyInput.value) || 0;
        const selectedProduct = products.find(p => p.id === productSelect.value);
        if (!selectedProduct) return;
        
        const { discount, tierLabel } = getDiscountForQty(qty);
        const newDiscountedPrice = Math.round(selectedProduct.price * (1 - discount / 100));
        
        const percentageEl = container.querySelector('#discount-percentage');
        const priceEl = container.querySelector('#discounted-price');
        const tierBadge = container.querySelector('#discount-tier-badge');
        const progressBar = container.querySelector('#discount-progress');
        const previewCard = container.querySelector('#discount-preview');
        
        // Update values with a subtle pulse animation
        percentageEl.style.transform = 'scale(1.1)';
        setTimeout(() => { percentageEl.style.transform = 'scale(1)'; }, 200);
        
        percentageEl.textContent = `${discount}%`;
        priceEl.textContent = `₹${newDiscountedPrice.toLocaleString('en-IN')}/unit`;
        tierBadge.textContent = tierLabel;
        progressBar.style.width = `${Math.min((qty / 1000) * 100, 100)}%`;
        
        // Update original price display
        const strikePriceEl = priceEl.previousElementSibling;
        if (strikePriceEl) {
            strikePriceEl.textContent = `₹${selectedProduct.price.toLocaleString('en-IN')}`;
        }
        
        // Color feedback based on discount level
        if (discount >= 15) {
            previewCard.style.borderColor = 'rgba(40,167,69,0.4)';
            previewCard.style.background = 'linear-gradient(135deg, rgba(40,167,69,0.1) 0%, rgba(217,119,87,0.06) 100%)';
        } else if (discount >= 7) {
            previewCard.style.borderColor = 'rgba(40,167,69,0.25)';
            previewCard.style.background = 'linear-gradient(135deg, rgba(40,167,69,0.06) 0%, rgba(217,119,87,0.06) 100%)';
        } else {
            previewCard.style.borderColor = 'rgba(40,167,69,0.15)';
            previewCard.style.background = 'linear-gradient(135deg, rgba(40,167,69,0.04) 0%, rgba(217,119,87,0.04) 100%)';
        }
    };
    
    qtyInput.addEventListener('input', updateDiscountPreview);
    productSelect.addEventListener('change', updateDiscountPreview);
    
    // === Form submission handler ===
    const form = container.querySelector('#bulk-order-form');
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const selectedProduct = products.find(p => p.id === productSelect.value);
        const qty = parseInt(qtyInput.value) || 0;
        const date = container.querySelector('#bulk-date').value;
        const company = container.querySelector('#bulk-company').value;
        const { discount, tierLabel } = getDiscountForQty(qty);
        const finalDiscountedPrice = Math.round(selectedProduct.price * (1 - discount / 100));
        
        // Build request object
        const newRequest = {
            id: 'REQ-' + Date.now(),
            productId: selectedProduct.id,
            productTitle: selectedProduct.title,
            qty: qty,
            originalPrice: selectedProduct.price,
            discount: discount,
            discountedPrice: finalDiscountedPrice,
            deliveryDate: formatDate(date),
            company: company,
            status: 'Pending',
            createdAt: new Date().toISOString()
        };
        
        // Persist to localStorage
        const currentRequests = getActiveRequests();
        currentRequests.unshift(newRequest);
        saveActiveRequests(currentRequests);
        
        // Add to the DOM immediately
        const requestsList = container.querySelector('#active-requests-list');
        const placeholder = requestsList.querySelector('#no-requests-placeholder');
        if (placeholder) placeholder.remove();
        
        const newRequestEl = document.createElement('div');
        newRequestEl.className = 'active-request-item';
        newRequestEl.style.cssText = 'padding: 16px; border: 1px solid var(--border); border-radius: 8px; margin-bottom: 12px; animation: fadeIn 0.4s ease; opacity: 0;';
        newRequestEl.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <div style="font-weight: 500;">${selectedProduct.title} × ${qty.toLocaleString('en-IN')}</div>
                    <div style="font-size: 0.85rem; color: var(--text-muted);">${t('discount')}: ${discount}% · ₹${finalDiscountedPrice.toLocaleString('en-IN')}/unit · ${t('delivery')}: ${formatDate(date)}</div>
                </div>
                <span style="padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 600; background: rgba(245, 158, 11, 0.1); color: #f59e0b;">${t('pending')}</span>
            </div>
        `;
        requestsList.prepend(newRequestEl);
        
        // Trigger animation
        requestAnimationFrame(() => {
            newRequestEl.style.opacity = '1';
        });
        
        // Show success notification
        const overlay = document.createElement('div');
        overlay.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;";
        overlay.innerHTML = `
            <div style="background: white; border-radius: 20px; padding: 48px; text-align: center; max-width: 420px; animation: fadeIn 0.3s ease;">
                <div style="width: 72px; height: 72px; background: rgba(40,167,69,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px;">
                    <i class="ph-fill ph-check-circle" style="font-size: 2.5rem; color: var(--success);"></i>
                </div>
                <h3 style="margin-bottom: 12px; font-size: 1.4rem;">${t('bulkRequestSent')}</h3>
                <p style="color: var(--text-muted); margin-bottom: 8px;">${selectedProduct.title} × ${qty.toLocaleString('en-IN')} units</p>
                <p style="color: var(--text-muted); margin-bottom: 8px;">
                    <span style="font-weight: 600; color: var(--success);">${discount}% ${t('discountApplied')}</span> — ₹${finalDiscountedPrice.toLocaleString('en-IN')}/unit
                </p>
                <p style="color: var(--text-muted); margin-bottom: 24px;">${t('requiredBy')}: ${formatDate(date)}</p>
                <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 8px;">${t('artisanNotified')}</p>
                <p style="font-size: 0.82rem; color: var(--success); margin-bottom: 24px; display: flex; align-items: center; gap: 6px; justify-content: center;">
                    <i class="ph ph-shield-check"></i> Artisan receives full ₹${selectedProduct.price.toLocaleString('en-IN')}/unit — discount covered by platform
                </p>
                <button class="btn btn-primary" style="padding: 12px 32px;" onclick="this.closest('div[style*=fixed]').remove()">${t('done')}</button>
            </div>
        `;
        document.body.appendChild(overlay);
        overlay.addEventListener('click', (ev) => { if(ev.target === overlay) overlay.remove(); });
    });
    
    // Select supplier handler
    window.selectSupplier = () => {
        const overlay = document.createElement('div');
        overlay.style.cssText = "position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;";
        overlay.innerHTML = `
            <div style="background: white; border-radius: 20px; padding: 48px; text-align: center; max-width: 420px; animation: fadeIn 0.3s ease;">
                <div style="width: 72px; height: 72px; background: rgba(40,167,69,0.1); border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 24px;">
                    <i class="ph-fill ph-handshake" style="font-size: 2.5rem; color: var(--success);"></i>
                </div>
                <h3 style="margin-bottom: 12px; font-size: 1.4rem;">${t('supplierSelected')}</h3>
                <p style="color: var(--text-muted); margin-bottom: 8px;"><strong>Sita Artisans Co.</strong> at ₹390/unit</p>
                <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 24px;">${t('orderConfirmation')}</p>
                <button class="btn btn-primary" style="padding: 12px 32px;" onclick="this.closest('div[style*=fixed]').remove()">${t('done')}</button>
            </div>
        `;
        document.body.appendChild(overlay);
        overlay.addEventListener('click', (ev) => { if(ev.target === overlay) overlay.remove(); });
    };
    
    return container;
};
