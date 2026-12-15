import { products, categories } from '../data.js';
import { t } from '../i18n.js';

const catTranslationKeys = {
    handloom: 'catHandloom',
    paintings: 'catPaintings',
    pottery: 'catPottery',
    woodcraft: 'catWoodcraft',
    jewellery: 'catJewellery',
    handicrafts: 'catHandicrafts',
};

export const renderSearch = (params) => {
    const container = document.createElement('div');
    container.className = 'container';
    
    // Get initial values from URL params
    const catQuery = params ? params.get('cat') : null;
    const textQuery = params ? params.get('q') : null;
    const subcatQuery = params ? params.get('subcat') : null;
    
    // UI State
    let state = {
        category: catQuery || 'all',
        subcategory: subcatQuery || 'all',
        searchQuery: textQuery || '',
        maxPrice: 10000,
        verifiedOnly: false, // Default to false to show more products, user can toggle
        sortBy: 'recommended'
    };

    // Helper: generate single product card HTML
    const getProductCardHtml = (p) => {
        const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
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
                        <div class="product-category">${t(catTranslationKeys[p.category] || p.category)}</div>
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

    // Render the initial main structure
    container.innerHTML = `
        <div class="page-header">
            <h2 id="search-title">${t('exploreHandicrafts')}</h2>
            <p id="search-count"></p>
        </div>
        
        <div style="display: grid; grid-template-columns: 250px 1fr; gap: 40px; align-items: start;">
            <!-- Filters Sidebar -->
            <aside class="filters-sidebar" style="background: var(--bg-card); padding: 24px; border-radius: 16px; border: 1px solid var(--border); position: sticky; top: 100px;">
                <h3 style="margin-bottom: 20px; font-size: 1.2rem; display: flex; align-items: center; gap: 8px;">
                    <i class="ph ph-faders"></i> ${t('filters')}
                </h3>
                
                <!-- Categories filter -->
                <div class="filter-group" style="margin-bottom: 24px;">
                    <h4 style="margin-bottom: 12px; font-size: 0.95rem; color: var(--text-muted);">${t('categories')}</h4>
                    <div style="display: flex; flex-direction: column; gap: 8px;">
                        <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
                            <input type="radio" name="category" value="all" ${state.category === 'all' ? 'checked' : ''}> ${t('all')}
                        </label>
                        ${categories.map(c => `
                            <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
                                <input type="radio" name="category" value="${c.id}" ${state.category === c.id ? 'checked' : ''}> ${t(catTranslationKeys[c.id] || c.name)}
                            </label>
                        `).join('')}
                    </div>
                </div>
                
                <!-- Subcategory filter placeholder -->
                <div id="subcategory-container"></div>
                
                <!-- Price range filter -->
                <div class="filter-group" style="margin-bottom: 24px;">
                    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 12px;">
                        <h4 style="font-size: 0.95rem; color: var(--text-muted);">${t('priceRange')}</h4>
                        <span id="price-limit-label" style="font-size: 0.85rem; font-weight: 600; color: var(--primary);">₹10,000</span>
                    </div>
                    <input type="range" id="price-range" min="0" max="10000" step="250" value="${state.maxPrice}" style="width: 100%; accent-color: var(--primary);">
                    <div style="display:flex; justify-content:space-between; font-size:0.85rem; color:var(--text-muted); margin-top:8px;">
                        <span>₹0</span>
                        <span>₹10,000+</span>
                    </div>
                </div>
                
                <!-- Verified toggle -->
                <div class="filter-group">
                    <label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-weight: 500;">
                        <input type="checkbox" id="verified-only" ${state.verifiedOnly ? 'checked' : ''} style="accent-color: var(--primary);"> ${t('verifiedOnly')}
                    </label>
                </div>
            </aside>
            
            <!-- Results Pane -->
            <div class="search-results">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 24px;">
                    <p id="results-summary"></p>
                    <select id="sort-select" style="padding: 8px 16px; border-radius: 8px; border: 1px solid var(--border); outline: none; background: white; cursor: pointer; font-family: var(--font-sans);">
                        <option value="recommended">${t('sortRecommended')}</option>
                        <option value="price-low">${t('sortPriceLow')}</option>
                        <option value="price-high">${t('sortPriceHigh')}</option>
                        <option value="newest">${t('sortNewest')}</option>
                    </select>
                </div>
                <div id="product-grid" class="product-grid" style="grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));">
                    <!-- Dynamic product cards will be injected here -->
                </div>
            </div>
        </div>
    `;

    // Cache elements for dynamic updates
    const productGrid = container.querySelector('#product-grid');
    const searchTitle = container.querySelector('#search-title');
    const searchCount = container.querySelector('#search-count');
    const resultsSummary = container.querySelector('#results-summary');
    const priceRange = container.querySelector('#price-range');
    const priceLimitLabel = container.querySelector('#price-limit-label');
    const verifiedOnlyCheckbox = container.querySelector('#verified-only');
    const sortSelect = container.querySelector('#sort-select');
    const subCategoryContainer = container.querySelector('#subcategory-container');

    // Function to filter, sort, and render products
    const updateUI = () => {
        // Render Subcategory UI
        if (state.category !== 'all') {
            const selectedCategory = categories.find(c => c.id === state.category);
            if (selectedCategory && selectedCategory.subcategories && selectedCategory.subcategories.length > 0) {
                subCategoryContainer.innerHTML = `
                    <div class="filter-group" style="margin-bottom: 24px;">
                        <h4 style="margin-bottom: 12px; font-size: 0.95rem; color: var(--text-muted);">Type of ${t(catTranslationKeys[selectedCategory.id] || selectedCategory.name)}</h4>
                        <div style="display: flex; flex-direction: column; gap: 8px;">
                            <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
                                <input type="radio" name="subcategory" value="all" ${state.subcategory === 'all' ? 'checked' : ''}> ${t('all')}
                            </label>
                            ${selectedCategory.subcategories.map(sub => `
                                <label style="display:flex; align-items:center; gap:8px; cursor:pointer;">
                                    <input type="radio" name="subcategory" value="${sub.id}" ${state.subcategory === sub.id ? 'checked' : ''}> ${sub.name}
                                </label>
                            `).join('')}
                        </div>
                    </div>
                `;
                
                // Attach event listeners to new subcategory radios
                subCategoryContainer.querySelectorAll('input[name="subcategory"]').forEach(radio => {
                    radio.addEventListener('change', (e) => {
                        state.subcategory = e.target.value;
                        // Update URL
                        const hash = window.location.hash.split('?')[0];
                        const queryParams = new URLSearchParams(window.location.hash.split('?')[1] || '');
                        if (state.subcategory === 'all') {
                            queryParams.delete('subcat');
                        } else {
                            queryParams.set('subcat', state.subcategory);
                        }
                        const newQueryStr = queryParams.toString();
                        history.replaceState(null, '', `${hash}${newQueryStr ? '?' + newQueryStr : ''}`);
                        updateUI();
                    });
                });
            } else {
                subCategoryContainer.innerHTML = '';
            }
        } else {
            subCategoryContainer.innerHTML = '';
        }

        // 1. Filtering
        let list = [...products];

        // Filter by category and subcategory
        if (state.category !== 'all') {
            list = list.filter(p => p.category === state.category);
            if (state.subcategory !== 'all') {
                list = list.filter(p => p.subcategory === state.subcategory);
            }
        }

        // Filter by search query
        if (state.searchQuery) {
            const query = state.searchQuery.toLowerCase();
            list = list.filter(p =>
                p.title.toLowerCase().includes(query) ||
                p.category.toLowerCase().includes(query) ||
                p.artisan.toLowerCase().includes(query) ||
                p.material.toLowerCase().includes(query) ||
                p.craft.toLowerCase().includes(query)
            );
        }

        // Filter by price range
        list = list.filter(p => p.price <= state.maxPrice);

        // Filter by verification status
        if (state.verifiedOnly) {
            list = list.filter(p => p.verified);
        }

        // 2. Sorting
        if (state.sortBy === 'recommended') {
            // Sort by rating descending (highest rating first)
            list.sort((a, b) => b.rating - a.rating);
        } else if (state.sortBy === 'price-low') {
            // Price: Low to High
            list.sort((a, b) => a.price - b.price);
        } else if (state.sortBy === 'price-high') {
            // Price: High to Low
            list.sort((a, b) => b.price - a.price);
        } else if (state.sortBy === 'newest') {
            // Newest Arrivals (based on ID number portion)
            list.sort((a, b) => {
                const idA = parseInt(a.id.replace('ART-', '')) || 0;
                const idB = parseInt(b.id.replace('ART-', '')) || 0;
                return idB - idA;
            });
        }

        // 3. Render list
        if (list.length === 0) {
            productGrid.innerHTML = `
                <div style="grid-column: 1 / -1; text-align: center; padding: 48px; color: var(--text-muted); background: var(--bg-card); border-radius: 16px; border: 1px dashed var(--border);">
                    <i class="ph-fill ph-clock-countdown" style="font-size: 3.5rem; display: block; margin-bottom: 16px; color: #f59e0b; opacity: 0.9;"></i>
                    <h3 style="font-size: 1.4rem; font-weight: 600; margin-bottom: 8px;">Coming Soon!</h3>
                    <p style="font-size: 1rem; margin-top: 8px;">We're currently working with our artisans to bring you these products.</p>
                    <button class="btn btn-outline" style="margin-top: 24px;" onclick="window.location.hash = '#/search?cat=' + ('${state.category}' === 'all' ? '' : '${state.category}')">View available products</button>
                </div>
            `;
        } else {
            productGrid.innerHTML = list.map(getProductCardHtml).join('');
        }

        // 4. Update Header labels and summary texts
        const categoryLabel = state.category !== 'all' ? ` - ${t(catTranslationKeys[state.category] || state.category)}` : '';
        const searchLabel = state.searchQuery ? ` — "${state.searchQuery}"` : '';
        searchTitle.textContent = `${t('exploreHandicrafts')}${categoryLabel}${searchLabel}`;
        
        const countText = `${list.length} ${t('productsFound')}`;
        searchCount.textContent = state.searchQuery ? `${countText} ${t('resultsFound')} "${state.searchQuery}"` : countText;
        resultsSummary.textContent = `${list.length} ${t('resultsFound')}`;
    };

    // --- Attach event listeners ---

    // Category radios change
    container.querySelectorAll('input[name="category"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            state.category = e.target.value;
            state.subcategory = 'all'; // Reset subcategory when category changes
            
            // Update page URL parameter without full reload
            const hash = window.location.hash.split('?')[0];
            const queryParams = new URLSearchParams(window.location.hash.split('?')[1] || '');
            if (state.category === 'all') {
                queryParams.delete('cat');
            } else {
                queryParams.set('cat', state.category);
            }
            queryParams.delete('subcat'); // Clear subcat from URL
            
            const newQueryStr = queryParams.toString();
            history.replaceState(null, '', `${hash}${newQueryStr ? '?' + newQueryStr : ''}`);
            updateUI();
        });
    });

    // Price range slider change
    priceRange.addEventListener('input', (e) => {
        state.maxPrice = parseInt(e.target.value);
        priceLimitLabel.textContent = `₹${state.maxPrice.toLocaleString('en-IN')}`;
        updateUI();
    });

    // Verified checkbox toggle
    verifiedOnlyCheckbox.addEventListener('change', (e) => {
        state.verifiedOnly = e.target.checked;
        updateUI();
    });

    // Sort select change
    sortSelect.addEventListener('change', (e) => {
        state.sortBy = e.target.value;
        updateUI();
    });

    // Initial render call
    updateUI();

    return container;
};
