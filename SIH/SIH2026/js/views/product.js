import { products } from '../data.js';
import { t } from '../i18n.js';
import { getProductFestivalInfo } from '../festivalData.js';
import { qrCertificatesList, artisanDetailsDB, getCertificateForProduct, getArtisanForProduct } from '../adminDataFallback.js';

// Mock database for specific artisan stories & making journeys
const MOCK_BUYER_METADATA = {
    handloom: {
        experience: '22 Years',
        location: 'Varanasi, Uttar Pradesh',
        story: 'Preserving Varanasi\'s legendary silk and cotton weaving heritage. She supports her family of five entirely through her traditional handloom loom and sources sustainable organic threads.',
        journey: [
            { title: 'Sourcing Yarn', desc: 'Sourcing organic local cotton and pure silk threads.' },
            { title: 'Spooling & Dyeing', desc: 'Winding the yarn on spools and dyeing with natural colors.' },
            { title: 'Warping the Loom', desc: 'Setting up over 5,000 parallel threads on the traditional wooden loom.' },
            { title: 'Handweaving', desc: 'Meticulously weaving the complex patterns shot by shot.' }
        ],
        fairPriceBreakdown: { materials: 30, labor: 50, logistics: 20 }
    },
    pottery: {
        experience: '15 Years',
        location: 'Alwar, Rajasthan',
        story: 'Ramesh is a third-generation potter using clay from local lake beds. He creates beautifully decorated lead-free terracotta pottery fired in traditional earthen kilns.',
        journey: [
            { title: 'Clay Kneading', desc: 'Collecting, refining, and manually kneading the natural clay.' },
            { title: 'Wheel Throwing', desc: 'Shaping the pot on a traditional manual potter\'s wheel.' },
            { title: 'Sun Drying', desc: 'Slowly drying the wet pottery under direct Rajasthan sun.' },
            { title: 'Kiln Firing', desc: 'Firing in a mud kiln at 800°C followed by natural hand-painting.' }
        ],
        fairPriceBreakdown: { materials: 15, labor: 65, logistics: 20 }
    },
    paintings: {
        experience: '25 Years',
        location: 'Raghurajpur & Thanjavur, India',
        story: 'Preserving legendary Indian painting traditions including Kalamkari, Tanjore 22K Gold Leaf, Boho Modern Canvas, and Pattachitra. Master artists use organic vegetable dyes, mineral pigments, and natural fine squirrel hair or bamboo brushes.',
        journey: [
            { title: 'Canvas & Paper Prep', desc: 'Preparing organic cotton cloth or Tasar silk with natural starches and tamarind paste.' },
            { title: 'Natural Color Extract', desc: 'Extracting rich pigments from indigo, turmeric, minerals, and authentic 22K gold leaf.' },
            { title: 'Freehand Sketching', desc: 'Hand-drawing intricate traditional motifs and divine figures using fine bamboo pens.' },
            { title: 'Fine Detailing & Gilding', desc: 'Meticulously hand painting motifs, applying gold leaf relief work, and sealing with natural varnish.' }
        ],
        fairPriceBreakdown: { materials: 35, labor: 45, logistics: 20 }
    },
    woodcraft: {
        experience: '18 Years',
        location: 'Saharanpur, Uttar Pradesh',
        story: 'Amit specializes in sustainable Sheesham and mango woodcarving. He employs local youth to teach them the ancient Indian wood chiseling art forms.',
        journey: [
            { title: 'Wood Selection', desc: 'Procuring certified, sustainably-sourced Sheesham wood blocks.' },
            { title: 'Rough Carving', desc: 'Drafting patterns and carving the rough shape using hand-chisels.' },
            { title: 'Detail Sanding', desc: 'Sanding the wood multiple times to achieve a flawless smooth feel.' },
            { title: 'Natural Oil Polish', desc: 'Applying natural linseed oil and beeswax coats to bring out grains.' }
        ],
        fairPriceBreakdown: { materials: 25, labor: 55, logistics: 20 }
    },
    default: {
        experience: '10 Years',
        location: 'India',
        story: 'Preserving traditional Indian craftsmanship by manufacturing each product 100% by hand using inherited manual techniques.',
        journey: [
            { title: 'Sourcing', desc: 'Finding local natural materials and preparing them.' },
            { title: 'Preparation', desc: 'Pre-processing raw components manually.' },
            { title: 'Crafting', desc: 'Assembling and hand-shaping each unique artifact.' },
            { title: 'Finishing', desc: 'Applying organic polish, sanding, and checking quality.' }
        ],
        fairPriceBreakdown: { materials: 20, labor: 60, logistics: 20 }
    }
};

export const renderProduct = (params) => {
    const container = document.createElement('div');
    container.className = 'container';
    
    const productId = params ? params.get('id') : null;
    const product = products.find(p => p.id === productId);
    
    if (!product) {
        container.innerHTML = '<div style="text-align:center; padding:100px 0;"><h2>Product not found</h2><a href="#/" class="btn btn-primary" style="margin-top:20px;">Go Home</a></div>';
        return container;
    }
    
    const metadata = MOCK_BUYER_METADATA[product.category] || MOCK_BUYER_METADATA.default;
    const wishlist = JSON.parse(localStorage.getItem('wishlist')) || [];
    const isWishlisted = wishlist.includes(product.id);
    
    const followedArtisans = JSON.parse(localStorage.getItem('followed_artisans')) || [];
    const isFollowing = followedArtisans.includes(product.artisan);

    const getProductReviews = () => {
        const stored = localStorage.getItem(`product_reviews_${product.id}`);
        if (stored) return JSON.parse(stored);
        
        return [
            {
                user: 'Aarav Sharma',
                rating: 5,
                comment: 'The quality of the thread is outstanding. You can feel the weight of authentic handcrafting. Absolutely worth every rupee.',
                date: '14 Aug, 2026',
                photo: 'assets/saree.jpg',
                verified: true
            },
            {
                user: 'Neha Patel',
                rating: 4,
                comment: 'Beautiful craft, slightly delayed in delivery but that is expected from a made-to-order item. Excellent packing.',
                date: '20 Jul, 2026',
                verified: true
            }
        ];
    };

    let reviewsList = getProductReviews();

    let customSizeHtml = '';
    if (product.category === 'handloom') {
        customSizeHtml = `
            <div style="margin-bottom: 12px;">
                <label style="display:block; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">Color Palette</label>
                <input type="color" value="#000000" style="width:100%; height: 42px; padding: 4px; border: 1px solid var(--border); border-radius: 8px; outline:none; background:white; cursor:pointer;">
            </div>
            <div style="margin-bottom: 12px;">
                <label style="display:block; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">Custom Length (Meters)</label>
                <input type="number" min="5" max="10" step="0.5" placeholder="e.g. 5.5 mts" style="width:100%; padding: 12px; border: 1px solid var(--border); border-radius: 8px; outline:none; background:white; font-size:0.9rem;">
            </div>
            <div>
                <label style="display:block; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">Description / Note</label>
                <textarea placeholder="Any additional customization notes..." rows="2" style="width:100%; padding: 12px; border: 1px solid var(--border); border-radius: 8px; outline:none; background:white; font-size:0.9rem; font-family: inherit; resize: vertical;"></textarea>
            </div>
        `;
    } else if (product.category === 'pottery' || product.category === 'woodcraft') {
        customSizeHtml = `
            <div style="margin-bottom: 12px;">
                <label style="display:block; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">Color Palette</label>
                <input type="color" value="#8b4513" style="width:100%; height: 42px; padding: 4px; border: 1px solid var(--border); border-radius: 8px; outline:none; background:white; cursor:pointer;">
            </div>
            <div style="margin-bottom: 12px;">
                <label style="display:block; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">Custom Dimensions (Height x Width in cm)</label>
                <div style="display: flex; gap: 8px;">
                    <input type="number" placeholder="H (cm)" style="width:50%; padding: 12px; border: 1px solid var(--border); border-radius: 8px; outline:none; background:white; font-size:0.9rem;">
                    <input type="number" placeholder="W (cm)" style="width:50%; padding: 12px; border: 1px solid var(--border); border-radius: 8px; outline:none; background:white; font-size:0.9rem;">
                </div>
            </div>
            <div>
                <label style="display:block; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">Description / Note</label>
                <textarea placeholder="Any additional customization notes..." rows="2" style="width:100%; padding: 12px; border: 1px solid var(--border); border-radius: 8px; outline:none; background:white; font-size:0.9rem; font-family: inherit; resize: vertical;"></textarea>
            </div>
        `;
    } else {
        customSizeHtml = `
            <div style="margin-bottom: 12px;">
                <label style="display:block; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">Color Palette</label>
                <input type="color" value="#000000" style="width:100%; height: 42px; padding: 4px; border: 1px solid var(--border); border-radius: 8px; outline:none; background:white; cursor:pointer;">
            </div>
            <div style="margin-bottom: 12px;">
                <label style="display:block; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">Custom Size</label>
                <input type="text" placeholder="Enter custom requirements" style="width:100%; padding: 12px; border: 1px solid var(--border); border-radius: 8px; outline:none; background:white; font-size:0.9rem;">
            </div>
            <div>
                <label style="display:block; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 6px;">Description / Note</label>
                <textarea placeholder="Any additional customization notes..." rows="2" style="width:100%; padding: 12px; border: 1px solid var(--border); border-radius: 8px; outline:none; background:white; font-size:0.9rem; font-family: inherit; resize: vertical;"></textarea>
            </div>
        `;
    }

    container.innerHTML = `
        <div style="margin-bottom: 24px;">
            <a href="#/search" style="color: var(--text-muted); display: flex; align-items: center; gap: 8px;"><i class="ph ph-arrow-left"></i> ${t('backToSearch')}</a>
        </div>
        
        <!-- Top Half: side-by-side product overview -->
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 60px; align-items: start; margin-bottom: 60px;">
            <!-- Left Column: Product Image (Unchanged) -->
            <div style="position: relative; border-radius: 24px; overflow: hidden; box-shadow: var(--shadow-md); background: linear-gradient(135deg, #fdfbf7 0%, #f4ede4 100%);">
                <img src="${product.image}" alt="${product.title}" style="width: 100%; max-height: 520px; object-fit: contain; padding: 16px; display: block; margin: 0 auto;" onerror="this.onerror=null; this.src='assets/painting.jpg';">
                ${product.verified ? `
                    <div style="position: absolute; top: 20px; left: 20px; background: rgba(255,255,255,0.9); backdrop-filter: blur(8px); padding: 8px 16px; border-radius: 24px; color: var(--success); font-weight: 600; display: flex; align-items: center; gap: 8px; box-shadow: var(--shadow-sm); cursor: pointer;" onclick="window.location.hash='#/verify?id=${product.id}'">
                        <i class="ph-fill ph-shield-check"></i> ${t('physicallyVerified')}
                    </div>
                ` : ''}
            </div>
            
            <!-- Right Column: Product Details & Purchase Actions (Unchanged) -->
            <div class="product-details">
                <div style="text-transform: uppercase; letter-spacing: 2px; font-size: 0.85rem; color: var(--text-muted); margin-bottom: 12px;">${product.category}</div>
                <h1 style="font-size: 2.5rem; margin-bottom: 16px;">${product.title}</h1>
                
                <div style="display: flex; align-items: center; gap: 24px; margin-bottom: 24px; padding-bottom: 24px; border-bottom: 1px solid var(--border);">
                    <div style="font-size: 2rem; font-weight: 700; color: var(--primary);">₹${product.price.toLocaleString('en-IN')}</div>
                    <div style="display: flex; align-items: center; gap: 6px; color: #f59e0b; font-weight: 600;">
                        <i class="ph-fill ph-star"></i> ${product.rating} <span style="color: var(--text-muted); font-weight: 400; font-size: 0.9rem;">(${product.reviews} ${t('reviews')})</span>
                    </div>
                </div>

                ${(() => {
                    const festivalInfo = getProductFestivalInfo(product.id);
                    if (!festivalInfo) return '';
                    return `
                    <div class="festival-offer-box">
                        <h4>${festivalInfo.festivalEmoji} Special ${festivalInfo.festivalName} Offer</h4>
                        <div class="festival-offer-grid">
                            <div class="festival-offer-item">
                                <span class="label">Original Price</span>
                                <span class="value" style="text-decoration: line-through;">₹${festivalInfo.originalPrice.toLocaleString('en-IN')}</span>
                            </div>
                            <div class="festival-offer-item">
                                <span class="label">Festival Price</span>
                                <span class="value" style="color: var(--primary);">₹${festivalInfo.festivalPrice.toLocaleString('en-IN')}</span>
                            </div>
                            <div class="festival-offer-item">
                                <span class="label">You Save</span>
                                <span class="value savings">₹${festivalInfo.savings.toLocaleString('en-IN')}</span>
                            </div>
                            <div class="festival-offer-item">
                                <span class="label">Discount</span>
                                <span class="value discount">${festivalInfo.discountPercent}% OFF</span>
                            </div>
                        </div>
                        <div class="festival-offer-badges">
                            <span class="festival-offer-badge gift"><i class="ph ph-gift"></i> 🎁 Festival Gift Eligible</span>
                            <span class="festival-offer-badge artisan"><i class="ph ph-heart"></i> ❤️ Supports Local Artisans</span>
                        </div>
                        ${festivalInfo.freeDeliveryAbove ? `<p style="margin-top: 12px; font-size: 0.85rem; color: var(--success);"><i class="ph ph-truck"></i> Free delivery on orders above ₹${festivalInfo.freeDeliveryAbove.toLocaleString('en-IN')}</p>` : ''}
                    </div>
                    `;
                })()}
                
                <div style="margin-bottom: 32px;">
                    <h3 style="font-size: 1.1rem; margin-bottom: 16px;">${t('productSpecs')}</h3>
                    <div style="display: grid; grid-template-columns: 120px 1fr; gap: 12px; font-size: 1rem;">
                        <span style="color: var(--text-muted);">${t('artisan')}:</span>
                        <span style="font-weight: 500; display: flex; align-items: center; gap: 6px;"><i class="ph ph-user-circle"></i> ${product.artisan}</span>
                        
                        <span style="color: var(--text-muted);">${t('material')}:</span>
                        <span>${product.material}</span>
                        
                        <span style="color: var(--text-muted);">${t('craft')}:</span>
                        <span>${product.craft}</span>
                    </div>
                </div>
                
                <div style="display: flex; flex-direction: column; gap: 16px; margin-bottom: 24px;">
                    <div style="display: flex; gap: 16px;">
                        <button class="btn btn-primary" style="flex: 1; font-size: 1.1rem; padding: 16px;" onclick="addToCart('${product.id}')">
                            <i class="ph ph-shopping-cart"></i> ${t('addToCart')}
                        </button>
                        <button class="btn btn-outline wishlist-btn ${isWishlisted ? 'active' : ''}" data-id="${product.id}" onclick="toggleWishlist('${product.id}')" id="wishlist-btn" style="padding: 16px 24px; color: ${isWishlisted ? '#ef4444' : 'inherit'};">
                            <i class="${isWishlisted ? 'ph-fill ph-heart' : 'ph ph-heart'}" style="font-size: 1.25rem;"></i>
                        </button>
                    </div>
                    
                    <div style="display: flex; gap: 16px;">
                        <a href="#/b2b?product=${product.id}" class="btn btn-secondary" style="flex: 1; font-size: 1.1rem; padding: 16px; display: flex; justify-content: center; align-items: center;">
                            <i class="ph ph-buildings"></i> ${t('requestBulkOrder')}
                        </a>
                        <button class="btn btn-outline" style="flex: 1; font-size: 1.1rem; padding: 16px; display: flex; align-items: center; justify-content: center; gap: 8px; background: white;" onclick="document.getElementById('customization-panel').style.display = document.getElementById('customization-panel').style.display === 'none' ? 'block' : 'none'">
                            <i class="ph ph-paint-brush"></i> Customize Product
                        </button>
                    </div>
                    
                    <!-- Customization Panel -->
                    <div id="customization-panel" style="display: none; padding: 20px; border: 1px solid var(--primary); border-radius: 12px; background: rgba(139, 92, 246, 0.05);">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
                            <h4 style="color: var(--primary); margin: 0; display: flex; align-items: center; gap: 8px;"><i class="ph-fill ph-paint-brush"></i> Customized Product Details</h4>
                            <button style="background: none; border: none; cursor: pointer; color: var(--text-muted);" onclick="document.getElementById('customization-panel').style.display='none'"><i class="ph ph-x" style="font-size: 1.2rem;"></i></button>
                        </div>
                        ${customSizeHtml}
                        <button class="btn btn-primary" style="width: 100%; margin-top: 16px; padding: 12px;" onclick="alert('Customization saved for your order!')">Save Customization</button>
                    </div>
                </div>
                
                ${product.verified ? `
                    <div style="padding: 20px; background: rgba(40, 167, 69, 0.05); border: 1px solid rgba(40, 167, 69, 0.2); border-radius: 12px; margin-bottom: 16px;">
                        <h4 style="color: var(--success); margin-bottom: 8px; display: flex; align-items: center; gap: 8px;">
                            <i class="ph-fill ph-certificate"></i> ${t('authenticityGuaranteed')}
                        </h4>
                        <p style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 0;">${t('verifiedByTeam')} ${product.verificationDate}.</p>
                    </div>
                ` : ''}
                
                <div style="display: flex; gap: 16px; margin-bottom: 24px;">
                    ${(window.CERTIFICATE_CONFIG && window.CERTIFICATE_CONFIG.isCertified(product.artisan)) ? `<button id="view-cert-btn" class="btn btn-outline" style="padding: 8px 16px; font-size: 0.85rem; color: var(--success); border-color: var(--success);"><i class="ph-fill ph-certificate"></i> ${t('viewCertificate')}</button>` : ''}
                    <button id="view-artisan-btn" class="btn btn-outline" style="padding: 8px 16px; font-size: 0.85rem; border-color: var(--primary); color: var(--primary);"><i class="ph ph-user-circle"></i> Know More About the Artisan</button>
                </div>
            </div>
        </div>

        <!-- =====================================================
             Bottom Half: Full Width Container for 7 Buyer Features
             Occupying the entire width of the page, stacked vertically
             ===================================================== -->
        <div style="border-top: 1px solid var(--border); padding-top: 48px; display: flex; flex-direction: column; gap: 36px;">
            
            <!-- 1. 🎥 CRAFT JOURNEY -->
            <div style="background: var(--bg-card); border: 1px solid var(--border); border-radius: 16px; padding: 32px;">
                <h3 title="CRAFT JOURNEY — See how your product was made." style="font-size: 1.25rem; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
                    <i class="ph ph-map-trifold"></i> 1. Craft Making Journey
                </h3>
                <div style="display: flex; justify-content: space-between; margin-bottom: 20px; font-size:0.9rem;">
                    ${metadata.journey.map((step, idx) => `
                        <button class="craft-step-tab-btn" data-index="${idx}" style="background:none; border:none; color:${idx === 0 ? 'var(--primary)' : 'var(--text-muted)'}; font-weight:${idx === 0 ? '700' : '400'}; cursor:pointer; text-decoration: underline; padding: 6px;">
                            Step ${idx+1}: ${step.title}
                        </button>
                    `).join(' <i class="ph ph-caret-right" style="color:var(--border); font-size:0.85rem; align-self:center;"></i> ')}
                </div>
                <div id="craft-step-description" style="padding: 16px 20px; background: rgba(0,0,0,0.02); border-radius: 8px; font-size: 0.95rem; color: var(--text-main); line-height: 1.6;">
                    ${metadata.journey[0].desc}
                </div>
                
                <!-- Watch Video Option -->
                <div style="margin-top: 24px; padding-top: 24px; border-top: 1px dashed var(--border); display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <h4 style="font-size: 1rem; margin-bottom: 4px; display: flex; align-items: center; gap: 6px;"><i class="ph-fill ph-video-camera" style="color: var(--primary);"></i> Watch Crafting Video</h4>
                        <p style="font-size: 0.85rem; color: var(--text-muted);">See this exact piece being crafted, sent directly by the seller through portal.</p>
                    </div>
                    <button class="btn btn-outline" style="display: flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 20px;" onclick="document.getElementById('product-video-container').style.display='block'">
                        <i class="ph-fill ph-play-circle" style="font-size: 1.25rem;"></i> Play Video
                    </button>
                </div>
                <div id="product-video-container" style="display: none; margin-top: 20px; border-radius: 12px; overflow: hidden; background: #000; aspect-ratio: 16/9; position: relative; border: 1px solid var(--border);">
                    <div style="position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.7); flex-direction: column; gap: 12px;">
                        <i class="ph ph-spinner ph-spin" style="font-size: 2rem;"></i>
                        <span style="font-size: 0.9rem;">Loading seller video from portal...</span>
                    </div>
                    <button style="position: absolute; top: 12px; right: 12px; background: rgba(0,0,0,0.5); color: white; border: none; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; cursor: pointer;" onclick="document.getElementById('product-video-container').style.display='none'"><i class="ph ph-x"></i></button>
                </div>
            </div>

            <!-- 2. 📦 TRANSPARENT DELIVERY -->
            <div style="background: var(--bg-card); padding: 32px; border-radius: 16px; border: 1px solid var(--border);">
                <h3 title="TRANSPARENT DELIVERY — Understand delivery estimates and process." style="font-size: 1.25rem; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
                    <i class="ph ph-truck"></i> 2. Transparent Delivery Estimates & Process
                </h3>
                <div style="display: flex; gap: 12px; margin-bottom: 20px; max-width: 480px;">
                    <input type="text" id="delivery-pincode" placeholder="Enter Pincode (e.g. 221001)" style="flex: 1; padding: 12px; border: 1px solid var(--border); border-radius: 8px; outline:none; font-size:0.9rem;">
                    <button type="button" id="delivery-lookup-btn" class="btn btn-outline" style="padding: 12px 24px; font-size:0.9rem;">Check Delivery</button>
                </div>
                <div id="delivery-est-result" style="font-size: 0.9rem; margin-bottom: 16px; color: var(--success); font-weight: 500;">
                    Delivery Estimate: Ready to Ship (Delivered within 4-6 days)
                </div>
                <div style="font-size: 0.82rem; color: var(--text-muted); margin-bottom: 24px;">
                    * 🛠️ <strong>Crafting Note:</strong> Handwoven textiles are made-to-order. Crafting queue is active.
                </div>
                
                <!-- Stepper -->
                <div style="display: flex; align-items: center; justify-content: space-between; font-size: 0.8rem; color: var(--text-muted); position: relative; max-width: 600px; margin: 0 auto;">
                    <div style="position: absolute; top: 14px; left: 10px; right: 10px; height: 2px; background: var(--border); z-index: 1;"></div>
                    <div style="position: absolute; top: 14px; left: 10px; width: 40%; height: 2px; background: var(--primary); z-index: 2;" id="delivery-step-line"></div>
                    
                    <div style="text-align: center; z-index: 3;">
                        <div style="width: 28px; height: 28px; border-radius: 50%; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; margin: 0 auto 8px; font-weight: 700; font-size:0.85rem;">1</div>
                        <span>Confirmed</span>
                    </div>
                    <div style="text-align: center; z-index: 3;">
                        <div style="width: 28px; height: 28px; border-radius: 50%; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; margin: 0 auto 8px; font-weight: 700; font-size:0.85rem;" id="delivery-step-2">2</div>
                        <span>Crafting</span>
                    </div>
                    <div style="text-align: center; z-index: 3;">
                        <div style="width: 28px; height: 28px; border-radius: 50%; background: var(--border); color: var(--text-muted); display: flex; align-items: center; justify-content: center; margin: 0 auto 8px; font-size:0.85rem;" id="delivery-step-3">3</div>
                        <span>Ready</span>
                    </div>
                    <div style="text-align: center; z-index: 3;">
                        <div style="width: 28px; height: 28px; border-radius: 50%; background: var(--border); color: var(--text-muted); display: flex; align-items: center; justify-content: center; margin: 0 auto 8px; font-size:0.85rem;" id="delivery-step-4">4</div>
                        <span>Shipped</span>
                    </div>
                </div>
            </div>


            <!-- 3. ❤️ FOLLOW ARTISAN -->
            <div style="background: var(--bg-card); padding: 32px; border-radius: 16px; border: 1px solid var(--border);">
                <h3 title="FOLLOW ARTISAN — Stay updated with this artisan's latest work." style="font-size: 1.25rem; margin-bottom: 18px; display: flex; align-items: center; justify-content: space-between;">
                    <span style="display:flex; align-items:center; gap:8px;"><i class="ph ph-heart"></i> 3. Follow Artisan</span>
                    <button id="follow-artisan-btn" class="btn ${isFollowing ? 'btn-outline' : 'btn-primary'}" style="padding: 10px 24px; font-size:0.9rem; border-radius: 20px;">
                        <i class="ph ${isFollowing ? 'ph-check' : 'ph-plus'}"></i> 
                        <span>${isFollowing ? 'Following Maker' : 'Follow Artisan'}</span>
                    </button>
                </h3>
                
                <div id="follow-restock-alert" style="display: ${isFollowing ? 'flex' : 'none'}; align-items: center; gap: 8px; padding: 12px 16px; background: rgba(217,119,87,0.06); border: 1px solid rgba(217,119,87,0.15); border-radius: 8px; font-size: 0.9rem; color: var(--primary);">
                    <i class="ph ph-bell-ringing" style="font-size: 1.25rem;"></i>
                    <span><strong>Restock Alert:</strong> Only 3 items left! Next batch scheduled for late September.</span>
                </div>
            </div>

            <!-- 4. ⭐ VERIFIED PURCHASE + PHOTO REVIEWS -->
            <div style="background: var(--bg-card); padding: 32px; border-radius: 16px; border: 1px solid var(--border);">
                <h3 title="VERIFIED PURCHASE + PHOTO REVIEWS — Read experiences from real buyers." style="font-size: 1.25rem; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
                    <i class="ph ph-star"></i> 4. Buyer Reviews & Photos
                </h3>
                
                <!-- Review Form -->
                <form id="photo-review-form" style="margin-bottom: 32px; padding-bottom: 24px; border-bottom: 1px solid var(--border); display: flex; flex-direction: column; gap: 16px;">
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px;">
                        <input type="text" id="review-user" placeholder="Your Name" required style="padding: 12px; border: 1px solid var(--border); border-radius: 8px; font-family: var(--font-sans); outline: none; font-size:0.9rem;">
                        <select id="review-rating" style="padding: 12px; border: 1px solid var(--border); border-radius: 8px; outline: none; font-size:0.9rem; background:white;">
                            <option value="5">⭐⭐⭐⭐⭐ (5/5)</option>
                            <option value="4">⭐⭐⭐⭐ (4/5)</option>
                            <option value="3">⭐⭐⭐ (3/5)</option>
                            <option value="2">⭐⭐ (2/5)</option>
                            <option value="1">⭐ (1/5)</option>
                        </select>
                    </div>
                    <textarea id="review-comment" placeholder="Describe the quality and your experience..." rows="3" required style="width: 100%; padding: 12px; border: 1px solid var(--border); border-radius: 8px; font-family: var(--font-sans); outline: none; resize: vertical; font-size:0.9rem;"></textarea>
                    
                    <div style="display: flex; align-items: center; justify-content: space-between; background: rgba(0,0,0,0.02); padding: 10px 16px; border-radius: 8px; border: 1px dashed var(--border);">
                        <span style="font-size: 0.88rem; color: var(--text-muted);"><i class="ph ph-image"></i> Add product photo (Mock)</span>
                        <button type="button" id="review-mock-photo-btn" class="btn btn-outline" style="padding: 8px 16px; font-size: 0.82rem;">Attach Demo Photo</button>
                        <input type="hidden" id="review-photo-val" value="">
                    </div>
                    <div id="mock-photo-preview" style="display:none; align-items:center; gap:8px; font-size:0.88rem; color:var(--success);">
                        <i class="ph ph-check-circle"></i> Photo attached successfully!
                    </div>

                    <button type="submit" class="btn btn-primary" style="padding: 12px; font-size: 0.95rem; align-self: flex-start; min-width: 180px;"><i class="ph ph-paper-plane"></i> Submit Review</button>
                </form>

                <!-- Reviews List -->
                <div id="reviews-container" style="display: flex; flex-direction: column; gap: 24px;">
                    ${reviewsList.map(r => `
                        <div>
                            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
                                <div style="font-weight: 600; display:flex; align-items:center; gap:8px; font-size:0.95rem;">
                                    ${r.user}
                                    ${r.verified ? `
                                        <span style="display:inline-flex; align-items:center; gap:3px; background: rgba(40,167,69,0.08); color: var(--success); font-size:0.7rem; padding: 2px 8px; border-radius:12px; font-weight:600;">
                                            <i class="ph-fill ph-check-circle"></i> Verified Purchase
                                        </span>
                                    ` : ''}
                                </div>
                                <span style="font-size: 0.85rem; color: var(--text-muted);">${r.date}</span>
                            </div>
                            <div style="color: #f59e0b; margin-bottom: 8px; font-size:0.9rem;">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
                            <p style="color: var(--text-muted); font-size: 0.92rem; line-height: 1.5; margin-bottom: 10px;">${r.comment}</p>
                            ${r.photo ? `
                                <img src="${r.photo}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 1px solid var(--border);" alt="User Photo">
                            ` : ''}
                        </div>
                    `).join('<hr style="border:0; border-top:1px solid var(--border); margin: 16px 0;">')}
                </div>
            </div>

            <!-- 5. 🎁 GIFT & PERSONALIZATION -->
            <div style="background: var(--bg-card); padding: 32px; border-radius: 16px; border: 1px solid var(--border);">
                <h3 title="GIFT & PERSONALIZATION — Add wrapping and personalized greeting cards." style="font-size: 1.25rem; margin-bottom: 16px; display: flex; align-items: center; gap: 8px;">
                    <i class="ph ph-gift"></i> 5. Gift Wrapping & Personalized Greeting Card
                </h3>
                <div style="display: flex; flex-direction: column; gap: 12px; font-size: 0.92rem;">
                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                        <input type="checkbox" id="gift-wrap-check" style="accent-color: var(--primary);">
                        <span>Add Eco-friendly Earthen Gift Wrapping (+₹50)</span>
                    </label>
                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                        <input type="checkbox" id="gift-msg-check" style="accent-color: var(--primary);">
                        <span>Add Personalized Handmade Greeting Card (+₹20)</span>
                    </label>
                    <div id="gift-msg-container" style="display: none; margin-top: 8px;">
                        <input type="text" id="gift-message" placeholder="Type your personalized message here..." style="width:100%; padding: 12px; border: 1px solid var(--border); border-radius: 8px; outline:none; font-size:0.9rem;">
                    </div>
                </div>
            </div>

            <!-- 6. 🧵 ARTISAN STORY -->
            <div style="background: rgba(74,93,78,0.04); border: 1px solid rgba(74,93,78,0.15); border-radius: 16px; padding: 32px;">
                <h3 title="ARTISAN STORY — Know who made your product." style="font-size: 1.25rem; margin-bottom: 18px; color: var(--secondary); display: flex; align-items: center; gap: 8px;">
                    <i class="ph ph-yarn"></i> 6. Artisan Story
                </h3>
                <div style="display: flex; gap: 24px; align-items: start;">
                    <div style="width: 64px; height: 64px; background: var(--secondary); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.5rem; font-weight: 700; flex-shrink: 0;">
                        ${product.artisan.split(' ').map(n=>n[0]).join('')}
                    </div>
                    <div>
                        <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 6px;">
                            <strong style="font-size:1.15rem;">${product.artisan}</strong>
                            <span style="background: rgba(40,167,69,0.1); color: var(--success); font-size: 0.75rem; padding: 4px 12px; border-radius: 20px; font-weight: 600; display:flex; align-items:center; gap:4px;">
                                <i class="ph-fill ph-check-circle"></i> Verified Maker
                            </span>
                        </div>
                        <div style="font-size: 0.9rem; color: var(--text-muted); margin-bottom: 12px;">
                            📍 ${metadata.location} &middot; 💼 ${metadata.experience} Experience
                        </div>
                        <p style="font-size: 0.95rem; line-height: 1.6; color: var(--text-main); font-style: italic;">
                            "${metadata.story}"
                        </p>
                    </div>
                </div>
            </div>
            
        </div>

    `;
    
    // Cache elements for dynamic updates
    const giftWrapCheck = container.querySelector('#gift-wrap-check');
    const giftMsgCheck = container.querySelector('#gift-msg-check');
    const giftMsgContainer = container.querySelector('#gift-msg-container');
    const giftMessageInput = container.querySelector('#gift-message');
    
    const deliveryPincodeInput = container.querySelector('#delivery-pincode');
    const deliveryLookupBtn = container.querySelector('#delivery-lookup-btn');
    const deliveryEstResult = container.querySelector('#delivery-est-result');
    const deliveryStep2 = container.querySelector('#delivery-step-2');
    const deliveryStep3 = container.querySelector('#delivery-step-3');
    const deliveryStepLine = container.querySelector('#delivery-step-line');

    const followArtisanBtn = container.querySelector('#follow-artisan-btn');
    const followRestockAlert = container.querySelector('#follow-restock-alert');

    // Follow Artisan trigger
    if (followArtisanBtn) {
        followArtisanBtn.addEventListener('click', () => {
            let followed = JSON.parse(localStorage.getItem('followed_artisans')) || [];
            const index = followed.indexOf(product.artisan);
            let nowFollowing = false;
            
            if (index > -1) {
                followed.splice(index, 1);
            } else {
                followed.push(product.artisan);
                nowFollowing = true;
            }
            
            localStorage.setItem('followed_artisans', JSON.stringify(followed));
            
            if (nowFollowing) {
                followArtisanBtn.className = 'btn btn-outline';
                followArtisanBtn.innerHTML = '<i class="ph ph-check"></i> <span>Following Maker</span>';
                followRestockAlert.style.display = 'flex';
            } else {
                followArtisanBtn.className = 'btn btn-primary';
                followArtisanBtn.innerHTML = '<i class="ph ph-plus"></i> <span>Follow Artisan</span>';
                followRestockAlert.style.display = 'none';
            }
        });
    }


    // Gift Message field toggle
    giftMsgCheck.addEventListener('change', (e) => {
        if (e.target.checked) {
            giftMsgContainer.style.display = 'block';
        } else {
            giftMsgContainer.style.display = 'none';
            giftMessageInput.value = '';
        }
    });

    // Pincode lookup estimate
    deliveryLookupBtn.addEventListener('click', () => {
        const pincode = deliveryPincodeInput.value.trim();
        if (/^\d{6}$/.test(pincode)) {
            deliveryEstResult.textContent = `Pincode Checked: Delivery expected within 3-5 days.`;
            deliveryStep2.style.background = 'var(--primary)';
            deliveryStep2.style.color = 'white';
            deliveryStep3.style.background = 'var(--primary)';
            deliveryStep3.style.color = 'white';
            deliveryStepLine.style.width = '70%';
        } else {
            deliveryEstResult.textContent = `Invalid pincode. Enter 6-digit number.`;
            deliveryEstResult.style.color = '#ef4444';
            setTimeout(() => { deliveryEstResult.style.color = 'var(--success)'; }, 2000);
        }
    });

    // Stepper tab selection for Craft Journey
    container.querySelectorAll('.craft-step-tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            container.querySelectorAll('.craft-step-tab-btn').forEach(b => {
                b.style.color = 'var(--text-muted)';
                b.style.fontWeight = '400';
            });
            btn.style.color = 'var(--primary)';
            btn.style.fontWeight = '700';
            
            const index = parseInt(btn.dataset.index);
            container.querySelector('#craft-step-description').textContent = metadata.journey[index].desc;
        });
    });

    // Review Form submit
    const reviewForm = container.querySelector('#photo-review-form');
    const mockPhotoBtn = container.querySelector('#review-mock-photo-btn');
    const mockPhotoPreview = container.querySelector('#mock-photo-preview');
    const reviewPhotoVal = container.querySelector('#review-photo-val');

    mockPhotoBtn.addEventListener('click', () => {
        reviewPhotoVal.value = product.image;
        mockPhotoPreview.style.display = 'flex';
    });

    reviewForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const userName = container.querySelector('#review-user').value.trim();
        const ratingVal = parseInt(container.querySelector('#review-rating').value);
        const commentText = container.querySelector('#review-comment').value.trim();
        const photoUrl = reviewPhotoVal.value || null;

        const newReview = {
            user: userName,
            rating: ratingVal,
            comment: commentText,
            date: 'Today',
            photo: photoUrl,
            verified: true
        };

        reviewsList.unshift(newReview);
        localStorage.setItem(`product_reviews_${product.id}`, JSON.stringify(reviewsList));

        // Re-render reviews in list
        const reviewsContainer = container.querySelector('#reviews-container');
        reviewsContainer.innerHTML = reviewsList.map(r => `
            <div>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
                    <div style="font-weight: 600; display:flex; align-items:center; gap:6px; font-size:0.95rem;">
                        ${r.user}
                        ${r.verified ? `
                            <span style="display:inline-flex; align-items:center; gap:2px; background: rgba(40,167,69,0.08); color: var(--success); font-size:0.7rem; padding: 2px 8px; border-radius:12px; font-weight:600;">
                                <i class="ph-fill ph-check-circle"></i> Verified Purchase
                            </span>
                        ` : ''}
                    </div>
                    <span style="font-size: 0.85rem; color: var(--text-muted);">${r.date}</span>
                </div>
                <div style="color: #f59e0b; margin-bottom: 8px; font-size:0.9rem;">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
                <p style="color: var(--text-muted); font-size: 0.92rem; line-height: 1.5; margin-bottom: 10px;">${r.comment}</p>
                ${r.photo ? `
                    <img src="${r.photo}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 1px solid var(--border);" alt="User Photo">
                ` : ''}
            </div>
        `).join('<hr style="border:0; border-top:1px solid var(--border); margin: 16px 0;">');

        reviewForm.reset();
        reviewPhotoVal.value = '';
        mockPhotoPreview.style.display = 'none';
        
        alert('Review submitted successfully!');
    });

    // Override global addToCart to gather customization/gift details
    window.addToCart = (id) => {
        let cart = JSON.parse(localStorage.getItem('cart')) || [];
        let mappedCart = cart.map(item => typeof item === 'object' && item !== null ? item : { id: item, qty: 1, customization: {}, gift: {} });

        const customColor = customColorSelect.value;
        const customSize = customSizeSelect.value;
        const customNotes = customNotesInput.value.trim();
        
        const giftWrap = giftWrapCheck.checked;
        const giftMsg = giftMsgCheck.checked ? giftMessageInput.value.trim() : '';

        const newCartItem = {
            id: id,
            qty: 1,
            customization: {
                color: customColor || null,
                size: customSize || null,
                notes: customNotes || null
            },
            gift: {
                wrap: giftWrap,
                message: giftMsg || null
            }
        };

        const matchIndex = mappedCart.findIndex(item => 
            item.id === newCartItem.id &&
            JSON.stringify(item.customization) === JSON.stringify(newCartItem.customization) &&
            JSON.stringify(item.gift) === JSON.stringify(newCartItem.gift)
        );

        if (matchIndex > -1) {
            mappedCart[matchIndex].qty += 1;
        } else {
            mappedCart.push(newCartItem);
        }

        localStorage.setItem('cart', JSON.stringify(mappedCart));
        
        if (window.updateCartBadge) window.updateCartBadge();
        
        const notif = document.createElement('div');
        notif.style.cssText = "position: fixed; bottom: 20px; right: 20px; background: var(--success); color: white; padding: 12px 24px; border-radius: 8px; box-shadow: var(--shadow-md); z-index: 1000;";
        notif.innerHTML = `<i class='ph ph-check-circle'></i> ${t('addedToCart')}`;
        document.body.appendChild(notif);
        setTimeout(() => notif.remove(), 2500);
    };
    
    // Shared Modal Logic - Append to body to avoid CSS transform stacking issues
    let modal = document.getElementById('buyer-info-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'buyer-info-modal';
        modal.style.cssText = 'display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.6); z-index: 99999; align-items: center; justify-content: center; backdrop-filter: blur(4px);';
        modal.innerHTML = `
            <div style="background: white; border-radius: 16px; width: 90%; max-width: 600px; max-height: 90vh; overflow-y: auto; padding: 32px; position: relative; box-shadow: 0 20px 40px rgba(0,0,0,0.2);">
                <button id="close-buyer-modal" style="position: absolute; top: 16px; right: 16px; background: rgba(0,0,0,0.05); border: none; font-size: 1.25rem; cursor: pointer; color: var(--text-muted); border-radius: 50%; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center; transition: background 0.2s;"><i class="ph ph-x"></i></button>
                <div id="buyer-modal-content"></div>
            </div>
        `;
        document.body.appendChild(modal);
        
        modal.addEventListener('click', (e) => {
            if (e.target.closest('#close-buyer-modal') || e.target === modal) {
                modal.style.display = 'none';
            }
        });
    }
    const modalContent = modal.querySelector('#buyer-modal-content');

    // Event delegation on container
    container.addEventListener('click', (e) => {
        const viewCertBtn = e.target.closest('#view-cert-btn');
        const viewArtisanBtn = e.target.closest('#view-artisan-btn');

        if (viewCertBtn) {
            e.preventDefault();
            
                        const certUrl = window.CERTIFICATE_CONFIG ? window.CERTIFICATE_CONFIG.getCertificateUrl(product.artisan, '../assets/') : null;
            
            if (certUrl) {
                modalContent.innerHTML = `
                    <h3 style="font-size: 1.5rem; color: var(--success); margin-bottom: 24px; display: flex; align-items: center; gap: 8px;">
                        <i class="ph-fill ph-certificate"></i> Official Product Certificate
                    </h3>
                    <div style="width: 100%; aspect-ratio: 1.414; background: #f3f4f6; border-radius: 8px; overflow: hidden; position: relative; box-shadow: inset 0 2px 4px rgba(0,0,0,0.05);">
                        <iframe src="${certUrl}" style="width: 100%; height: 100%; border: none;"></iframe>
                    </div>
                `;
            } else {
                modalContent.innerHTML = `
                    <h3 style="font-size: 1.5rem; margin-bottom: 16px; display: flex; align-items: center; gap: 8px; color: #ef4444;">
                        <i class="ph ph-warning-circle"></i> Certificate Not Available
                    </h3>
                    <p style="color: var(--text-muted); line-height: 1.6;">Certificate not available for this product.</p>
                `;
            }
            modal.style.display = 'flex';
        }

        if (viewArtisanBtn) {
            e.preventDefault();
            
            console.log("Selected product:", product.name);
            console.log("Selected artisan:", product.artisan);

            let artisanProfile = null;
            if (window.lookupArtisanProfile) {
                artisanProfile = window.lookupArtisanProfile(product.artisan);
            }

            if (!artisanProfile) {
                const seed = product.artisan.length + product.artisan.charCodeAt(0) + (product.artisan.charCodeAt(product.artisan.length-1) || 0);
                const exps = ['12+ Years', '8+ Years', '15+ Years', '20+ Years', '5+ Years'];
                const exp = exps[seed % exps.length];
                const locs = ['Andhra Pradesh', 'Varanasi', 'Rajasthan', 'Gujarat', 'Odisha'];
                const loc = locs[seed % locs.length];
                const langs = ['Hindi, Local Dialect', 'Hindi, English', 'Telugu, Hindi', 'Gujarati, Hindi', 'Odia, Hindi'];
                const lang = langs[seed % langs.length];
                const schemeId = 'AC-IA-' + (2000 + (seed % 30)) + '-' + (1000 + (seed * 17 % 8999));
                
                artisanProfile = {
                    full_name: product.artisan,
                    craft: product.category ? product.category.charAt(0).toUpperCase() + product.category.slice(1) : 'Handloom & Weaving',
                    specialization: 'Traditional Handcraft',
                    experience: exp,
                    location: loc,
                    languages: lang,
                    story: metadata.story || 'A highly skilled traditional artisan committed to preserving the heritage of Indian handicrafts.',
                    scheme_name: 'PM Vishwakarma',
                    scheme_id: schemeId,
                    scheme_status: 'Active',
                    avatar_b64: null,
                    email: product.artisan.toLowerCase().replace(/[^a-z0-9]/g, '') + '@artisan.local',
                    phone: '+91 98' + String(seed % 99).padStart(2, '0') + ' 55' + String((seed * 3) % 99).padStart(2, '0') + ' 12',
                };
            }
            
            console.log("Resolved profile:", artisanProfile.full_name);
            
            const journey = artisanProfile.journey || metadata.journey;
            
            const otherProducts = products.filter(p => p.artisan === product.artisan && p.id !== product.id).slice(0, 3);
            let otherProductsHtml = '';
            if (otherProducts.length > 0) {
                otherProductsHtml = `
                    <div style="margin-top: 24px; padding-top: 24px; border-top: 1px dashed var(--border);">
                        <h5 style="font-size: 1.05rem; margin-bottom: 16px; color: var(--text-main);"><i class="ph ph-shopping-bag"></i> Other Products by ${artisanProfile.full_name}</h5>
                        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr)); gap: 12px;">
                            ${otherProducts.map(p => `
                                <a href="#/product?id=${p.id}" style="display: block; text-decoration: none; border: 1px solid var(--border); border-radius: 8px; overflow: hidden; background: white; transition: transform 0.2s;">
                                    <img src="${p.image}" style="width: 100%; aspect-ratio: 1; object-fit: cover; border-bottom: 1px solid var(--border);" alt="${p.name}">
                                    <div style="padding: 8px;">
                                        <div style="font-size: 0.8rem; font-weight: 600; color: var(--text-main); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${p.name}</div>
                                        <div style="font-size: 0.8rem; color: var(--primary); font-weight: 700; margin-top: 4px;">₹${p.price}</div>
                                    </div>
                                </a>
                            `).join('')}
                        </div>
                    </div>
                `;
            } else {
                otherProductsHtml = `
                    <div style="margin-top: 24px; padding-top: 24px; border-top: 1px dashed var(--border);">
                        <h5 style="font-size: 1.05rem; margin-bottom: 8px; color: var(--text-main);"><i class="ph ph-shopping-bag"></i> Other Products by ${artisanProfile.full_name}</h5>
                        <p style="font-size: 0.9rem; color: var(--text-muted); font-style: italic;">This artisan's other products will appear here as they become available.</p>
                    </div>
                `;
            }
            
            let journeyHtml = '';
            if (journey && journey.length > 0) {
                journeyHtml = `
                    <div style="margin-top: 24px; padding-top: 24px; border-top: 1px dashed var(--border);">
                        <h5 style="font-size: 1.05rem; margin-bottom: 16px; color: var(--text-main);"><i class="ph ph-path"></i> Their Journey</h5>
                        <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 12px;">
                            ${journey.map((step, idx) => `
                                <li style="display: flex; gap: 12px; align-items: flex-start;">
                                    <div style="width: 24px; height: 24px; border-radius: 50%; background: rgba(217,119,87,0.1); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 0.8rem; font-weight: 700; flex-shrink: 0;">${idx+1}</div>
                                    <div>
                                        <strong style="display: block; font-size: 0.95rem; color: var(--text-main); margin-bottom: 2px;">${step.title}</strong>
                                        <span style="font-size: 0.85rem; color: var(--text-muted); line-height: 1.4;">${step.desc}</span>
                                    </div>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `;
            }

            modalContent.innerHTML = `
                <h3 style="font-size: 1.5rem; margin-bottom: 24px; display: flex; align-items: center; gap: 8px; color: var(--primary);">
                    <i class="ph ph-identification-card"></i> Artisan Profile
                </h3>
                <div style="display: flex; gap: 24px; align-items: start; margin-bottom: 28px;">
                    ${artisanProfile.avatar_b64 ? `<img src="${artisanProfile.avatar_b64}" style="width: 110px; height: 110px; object-fit: cover; border-radius: 50%; border: 3px solid var(--primary); box-shadow: var(--shadow-sm);">` : `<div style="width: 110px; height: 110px; background: var(--primary); color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 2.5rem; box-shadow: var(--shadow-sm);">${artisanProfile.full_name ? artisanProfile.full_name[0] : '?'}</div>`}
                    <div style="flex: 1;">
                        <h4 style="font-size: 1.4rem; font-weight: 700; margin-bottom: 6px; color: var(--text-main);">${artisanProfile.full_name || 'Unknown'}</h4>
                        <p style="color: var(--primary); font-weight: 600; font-size: 1rem; margin-bottom: 8px;">${artisanProfile.craft || ''} ${artisanProfile.specialization ? '- ' + artisanProfile.specialization : ''}</p>
                        <p style="font-size: 0.95rem; color: var(--text-muted); display: flex; align-items: center; gap: 4px; margin-bottom: 4px;"><i class="ph ph-map-pin"></i> ${artisanProfile.location || 'India'}</p>
                        <p style="font-size: 0.95rem; color: var(--text-muted); display: flex; align-items: center; gap: 4px; margin-bottom: 4px;"><i class="ph ph-envelope"></i> ${artisanProfile.email || 'N/A'}</p>
                        <p style="font-size: 0.95rem; color: var(--text-muted); display: flex; align-items: center; gap: 4px;"><i class="ph ph-phone"></i> ${artisanProfile.phone || 'N/A'}</p>
                        
                        ${artisanProfile.scheme_status === 'Active' ? `<div style="display: inline-flex; align-items: center; gap: 6px; background: rgba(40,167,69,0.08); color: var(--success); font-size: 0.85rem; padding: 6px 12px; border-radius: 16px; font-weight: 600; margin-top: 12px; border: 1px solid rgba(40,167,69,0.2);"><i class="ph-fill ph-shield-check"></i> Verified (${artisanProfile.scheme_name || 'Artisan Registry'})</div>` : ''}
                    </div>
                </div>
                <div style="background: rgba(217,119,87,0.03); padding: 24px; border-radius: 12px; border: 1px solid rgba(217,119,87,0.1);">
                    <h5 style="font-size: 1.05rem; margin-bottom: 12px; color: var(--text-main);"><i class="ph ph-info"></i> About the Artisan</h5>
                    <p style="font-size: 0.95rem; color: var(--text-main); line-height: 1.7;">${artisanProfile.story || 'A highly skilled traditional artisan committed to preserving the heritage of Indian handicrafts.'}</p>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-top: 20px; padding-top: 20px; border-top: 1px dashed var(--border);">
                        <div>
                            <span style="color: var(--text-muted); display: block; font-size: 0.85rem; margin-bottom: 4px;">Experience</span>
                            <strong style="font-size: 1.1rem; color: var(--text-main);">${artisanProfile.experience || 'N/A'}</strong>
                        </div>
                        <div>
                            <span style="color: var(--text-muted); display: block; font-size: 0.85rem; margin-bottom: 4px;">Languages Known</span>
                            <strong style="font-size: 1.1rem; color: var(--text-main);">${artisanProfile.languages || 'N/A'}</strong>
                        </div>
                        ${artisanProfile.scheme_id ? `
                        <div style="grid-column: span 2;">
                            <span style="color: var(--text-muted); display: block; font-size: 0.85rem; margin-bottom: 4px;">Beneficiary ID</span>
                            <strong style="font-size: 1.1rem; color: var(--text-main);">${artisanProfile.scheme_id}</strong>
                        </div>
                        ` : ''}
                    </div>
                    
                    ${journeyHtml}
                    ${otherProductsHtml}
                </div>
            `;
            modal.style.display = 'flex';
        }
    });

    return container;
};

