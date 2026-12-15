import { renderHome } from './views/home.js';
import { renderSearch } from './views/search.js';
import { renderProduct } from './views/product.js';
import { renderCart } from './views/cart.js';
import { renderDashboard } from './views/dashboard.js';
import { renderB2B } from './views/b2b.js';
import { renderWishlist } from './views/wishlist.js';
import { renderLogin } from './views/login.js';
import { renderFestive } from './views/festive.js';
import { renderDeals } from './views/deals.js';
import { LANGUAGES, getLang, setLang, t, initLanguage } from './i18n.js';

const app = document.getElementById('app');

// Router logic
const routes = {
    '/': renderHome,
    '/search': renderSearch,
    '/product': renderProduct,
    '/b2b': renderB2B,
    '/b2b-rfq': renderB2B,
    '/cart': renderCart,
    '/dashboard': renderDashboard,
    '/verify': () => { app.innerHTML = '<h2>Authenticity Verification (Coming Soon)</h2>'; },
    '/wishlist': renderWishlist,
    '/login': renderLogin,
    '/festive': renderFestive,
    '/deals': renderDeals,
};

const router = () => {
    // Parse the URL hash
    let path = window.location.hash.slice(1).split('?')[0] || '/';
    
    // Find matching route or 404
    const renderFunction = routes[path] || (() => { app.innerHTML = '<h2>404 - Page Not Found</h2>'; });
    
    // Fade out
    app.style.opacity = 0;
    
    setTimeout(() => {
        // Render content
        const params = new URLSearchParams(window.location.hash.split('?')[1]);
        app.innerHTML = '';
        const view = renderFunction(params);
        if (view instanceof HTMLElement) {
            app.appendChild(view);
        } else if (typeof view === 'string') {
            app.innerHTML = view;
        }
        
        // Focus mode: Hide navbar, mega menu, and footer for product page
        const navbar = document.querySelector('.navbar');
        const megaMenu = document.getElementById('mega-menu-bar');
        const footer = document.querySelector('.footer');
        if (path === '/product') {
            if (navbar) navbar.style.display = 'none';
            if (megaMenu) megaMenu.style.display = 'none';
            if (footer) footer.style.display = 'none';
        } else {
            if (navbar) navbar.style.display = '';
            if (megaMenu) megaMenu.style.display = '';
            if (footer) footer.style.display = '';
        }

        // Fade in
        app.style.opacity = 1;
        window.scrollTo(0, 0);
        
        // Translate static navbar/footer elements after render
        translateStaticElements();
    }, 200);
};

// Listen to hash changes
window.addEventListener('hashchange', router);

// Listen to load event
window.addEventListener('DOMContentLoaded', async () => {
    // Authenticated user check
    const token = sessionStorage.getItem('jwt_token');
    if (!token) {
        localStorage.removeItem('user_profile');
    }
    // Initialize i18n
    initLanguage();
    setupLanguageSelector();
    translateStaticElements();
    
    router();
    
    // Global search bar functionality
    const searchInput = document.getElementById('global-search');
    if (searchInput) {
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const query = searchInput.value.trim();
                if (query) {
                    window.location.hash = `#/search?q=${encodeURIComponent(query)}`;
                } else {
                    window.location.hash = '#/search';
                }
            }
        });
    }
});

// Update Cart Badge
export const updateCartBadge = () => {
    const badge = document.getElementById('cart-count');
    if (!badge) return;
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    badge.innerText = cart.length;
    if(cart.length > 0) {
        badge.style.display = 'block';
    } else {
        badge.style.display = 'none';
    }
};

window.updateCartBadge = updateCartBadge;

updateCartBadge();

// =====================================================
// Language Selector Logic
// =====================================================

function setupLanguageSelector() {
    const toggle = document.getElementById('lang-toggle');
    const dropdown = document.getElementById('lang-dropdown');
    const langLabel = document.getElementById('current-lang-label');
    
    if (!toggle || !dropdown) return;
    
    // Build the dropdown content
    const currentLang = getLang();
    langLabel.textContent = currentLang.toUpperCase();
    
    let gridHtml = `<div class="lang-dropdown-title"><i class="ph ph-translate"></i> ${t('selectLanguage')}</div><div class="lang-grid">`;
    
    LANGUAGES.forEach(lang => {
        const isActive = lang.code === currentLang;
        gridHtml += `
            <div class="lang-option ${isActive ? 'active' : ''}" data-lang="${lang.code}">
                <span class="lang-flag">${lang.flag}</span>
                <div class="lang-info">
                    <span class="lang-native">${lang.nativeName}</span>
                    <span class="lang-name">${lang.name}</span>
                </div>
            </div>
        `;
    });
    
    gridHtml += '</div>';
    dropdown.innerHTML = gridHtml;
    
    // Toggle dropdown
    toggle.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!toggle.contains(e.target) && !dropdown.contains(e.target)) {
            dropdown.classList.remove('open');
        }
    });
    
    // Language selection
    dropdown.querySelectorAll('.lang-option').forEach(option => {
        option.addEventListener('click', () => {
            const langCode = option.dataset.lang;
            setLang(langCode);
            
            // Update the label
            langLabel.textContent = langCode.toUpperCase();
            
            // Update active state
            dropdown.querySelectorAll('.lang-option').forEach(o => o.classList.remove('active'));
            option.classList.add('active');
            
            // Update dropdown title
            const titleEl = dropdown.querySelector('.lang-dropdown-title');
            if (titleEl) {
                titleEl.innerHTML = `<i class="ph ph-translate"></i> ${t('selectLanguage')}`;
            }
            
            // Close dropdown
            dropdown.classList.remove('open');
            
            // Translate static elements
            translateStaticElements();
            
            // Re-render current view
            router();
        });
    });
}

function translateStaticElements() {
    // Search placeholder
    const searchInput = document.getElementById('global-search');
    if (searchInput) searchInput.placeholder = t('searchPlaceholder');
    
    // Footer
    const footerTagline = document.getElementById('footer-tagline');
    if (footerTagline) footerTagline.textContent = t('footerTagline');
    
    const footerShop = document.getElementById('footer-shop');
    if (footerShop) footerShop.textContent = t('shop');
    
    const footerBusiness = document.getElementById('footer-business');
    if (footerBusiness) footerBusiness.textContent = t('business');
    
    const footerHandloom = document.getElementById('footer-handloom');
    if (footerHandloom) footerHandloom.textContent = t('catHandloom');
    
    const footerPottery = document.getElementById('footer-pottery');
    if (footerPottery) footerPottery.textContent = t('catPottery');
    
    const footerWoodcraft = document.getElementById('footer-woodcraft');
    if (footerWoodcraft) footerWoodcraft.textContent = t('catWoodcraft');
    
    const footerBulk = document.getElementById('footer-bulk');
    if (footerBulk) footerBulk.textContent = t('bulkOrdering');
    
    const footerRfq = document.getElementById('footer-rfq');
    if (footerRfq) footerRfq.textContent = t('requestQuotation');
    
    const footerVerify = document.getElementById('footer-verify');
    if (footerVerify) footerVerify.textContent = t('verifyAuthenticity');
    
    const footerCopyright = document.getElementById('footer-copyright');
    if (footerCopyright) footerCopyright.textContent = t('copyright');
}

// Global Wishlist Toggle Helper
window.toggleWishlist = (id, event) => {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    
    let wl = JSON.parse(localStorage.getItem('wishlist')) || [];
    const index = wl.indexOf(id);
    let added = false;
    
    if (index > -1) {
        wl.splice(index, 1);
    } else {
        wl.push(id);
        added = true;
    }
    
    localStorage.setItem('wishlist', JSON.stringify(wl));
    
    // Update all matching wishlist buttons across the page
    document.querySelectorAll(`.wishlist-btn[data-id="${id}"]`).forEach(btn => {
        const icon = btn.querySelector('i');
        if (icon) {
            if (added) {
                icon.className = 'ph-fill ph-heart';
                btn.classList.add('active');
                btn.style.color = '#ef4444';
            } else {
                icon.className = 'ph ph-heart';
                btn.classList.remove('active');
                btn.style.color = 'inherit';
            }
        }
    });
    
    // Show toast notification
    const notif = document.createElement('div');
    notif.style.cssText = "position: fixed; bottom: 20px; right: 20px; background: " + (added ? "var(--primary)" : "var(--accent)") + "; color: white; padding: 12px 24px; border-radius: 8px; box-shadow: var(--shadow-md); z-index: 1000; animation: fadeIn 0.3s ease; display: flex; align-items: center; gap: 8px;";
    notif.innerHTML = added 
        ? `<i class='ph-fill ph-heart' style='color: #ef4444;'></i> ${t('addedToWishlist')}`
        : `<i class='ph ph-heart'></i> ${t('removedFromWishlist')}`;
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 2000);
    
    // If on wishlist page, trigger re-render
    if (window.location.hash.split('?')[0] === '#/wishlist') {
        window.dispatchEvent(new Event('hashchange'));
    }
};

// Export for other modules
export { t };
