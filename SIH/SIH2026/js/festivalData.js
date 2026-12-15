// =====================================================
// Festival Data Module
// All festival-related data and helper functions
// Original product prices are NEVER modified.
// =====================================================

import { products } from './data.js';

// ─── Festival Definitions ────────────────────────────
export const festivals = [
    {
        id: 'diwali',
        name: 'Diwali',
        emoji: '🪔',
        icon: 'ph-fire',
        description: 'Festival of Lights — Celebrate with handcrafted diyas, lanterns, and traditional décor.',
        bannerGradient: 'linear-gradient(135deg, #FF9933 0%, #FFD700 50%, #FF6B35 100%)',
        bannerTextColor: '#fff',
        startDate: '2026-10-01',
        endDate: '2026-10-25',
        discountPercent: 15,
        freeDeliveryAbove: 999,
        isActive: true
    },
    {
        id: 'sankranti',
        name: 'Sankranti',
        emoji: '🪁',
        icon: 'ph-wind',
        description: 'Harvest festival — Kites, rangoli art, and handmade traditional gifting.',
        bannerGradient: 'linear-gradient(135deg, #4CAF50 0%, #8BC34A 50%, #CDDC39 100%)',
        bannerTextColor: '#fff',
        startDate: '2027-01-10',
        endDate: '2027-01-20',
        discountPercent: 10,
        freeDeliveryAbove: 1499,
        isActive: true
    },
    {
        id: 'ugadi',
        name: 'Ugadi',
        emoji: '🌸',
        icon: 'ph-flower-lotus',
        description: 'Telugu & Kannada New Year — Fresh starts with handwoven textiles and pottery.',
        bannerGradient: 'linear-gradient(135deg, #E91E63 0%, #FF5722 50%, #FF9800 100%)',
        bannerTextColor: '#fff',
        startDate: '2027-03-20',
        endDate: '2027-04-02',
        discountPercent: 15,
        freeDeliveryAbove: 999,
        isActive: true
    },
    {
        id: 'dussehra',
        name: 'Dussehra',
        emoji: '🏹',
        icon: 'ph-shield-star',
        description: 'Victory of good over evil — Traditional crafts, figurines, and festive home décor.',
        bannerGradient: 'linear-gradient(135deg, #B71C1C 0%, #E65100 50%, #FF8F00 100%)',
        bannerTextColor: '#fff',
        startDate: '2026-10-01',
        endDate: '2026-10-12',
        discountPercent: 12,
        freeDeliveryAbove: 1299,
        isActive: true
    },
    {
        id: 'raksha-bandhan',
        name: 'Raksha Bandhan',
        emoji: '🧵',
        icon: 'ph-hand-heart',
        description: 'Bond of love — Handcrafted rakhis, jewelry, and personalized sibling gifts.',
        bannerGradient: 'linear-gradient(135deg, #9C27B0 0%, #E040FB 50%, #FF80AB 100%)',
        bannerTextColor: '#fff',
        startDate: '2027-08-10',
        endDate: '2027-08-20',
        discountPercent: 10,
        freeDeliveryAbove: 799,
        isActive: true
    },
    {
        id: 'christmas',
        name: 'Christmas',
        emoji: '🎄',
        icon: 'ph-snowflake',
        description: 'Season of giving — Artisan gift hampers, handmade ornaments, and festive décor.',
        bannerGradient: 'linear-gradient(135deg, #1B5E20 0%, #C62828 50%, #1B5E20 100%)',
        bannerTextColor: '#fff',
        startDate: '2026-12-10',
        endDate: '2026-12-31',
        discountPercent: 18,
        freeDeliveryAbove: 999,
        isActive: true
    },
    {
        id: 'new-year',
        name: 'New Year',
        emoji: '🎆',
        icon: 'ph-confetti',
        description: 'Ring in the new year — Premium handmade gifts, home décor, and artisan specials.',
        bannerGradient: 'linear-gradient(135deg, #1A237E 0%, #311B92 50%, #4A148C 100%)',
        bannerTextColor: '#fff',
        startDate: '2026-12-25',
        endDate: '2027-01-05',
        discountPercent: 20,
        freeDeliveryAbove: 799,
        isActive: true
    },
    {
        id: 'wedding-season',
        name: 'Wedding Season',
        emoji: '💍',
        icon: 'ph-crown',
        description: 'Celebrate weddings — Bridal jewellery, handloom sarees, and premium gift sets.',
        bannerGradient: 'linear-gradient(135deg, #880E4F 0%, #AD1457 50%, #D81B60 100%)',
        bannerTextColor: '#fff',
        startDate: '2026-11-01',
        endDate: '2027-02-28',
        discountPercent: 10,
        freeDeliveryAbove: 1999,
        isActive: true
    }
];

// ─── Festival → Product Mappings ─────────────────────
// Each product can belong to multiple festivals.
// customDiscount overrides the festival's default discountPercent for that product.
export const festivalProducts = [
    // Diwali — all products
    { festivalId: 'diwali', productId: 'ART-000124', customDiscount: null },
    { festivalId: 'diwali', productId: 'ART-000125', customDiscount: 20 },
    { festivalId: 'diwali', productId: 'ART-000126', customDiscount: null },
    { festivalId: 'diwali', productId: 'ART-000127', customDiscount: 10 },
    { festivalId: 'diwali', productId: 'ART-000128', customDiscount: null },
    { festivalId: 'diwali', productId: 'ART-000129', customDiscount: null },
    { festivalId: 'diwali', productId: 'ART-000130', customDiscount: 12 },
    { festivalId: 'diwali', productId: 'ART-000131', customDiscount: null },
    { festivalId: 'diwali', productId: 'ART-000132', customDiscount: 18 },
    { festivalId: 'diwali', productId: 'ART-000133', customDiscount: null },

    // Sankranti
    { festivalId: 'sankranti', productId: 'ART-000124', customDiscount: null },
    { festivalId: 'sankranti', productId: 'ART-000127', customDiscount: null },
    { festivalId: 'sankranti', productId: 'ART-000125', customDiscount: null },
    { festivalId: 'sankranti', productId: 'ART-000131', customDiscount: null },

    // Ugadi
    { festivalId: 'ugadi', productId: 'ART-000124', customDiscount: null },
    { festivalId: 'ugadi', productId: 'ART-000125', customDiscount: null },
    { festivalId: 'ugadi', productId: 'ART-000129', customDiscount: null },
    { festivalId: 'ugadi', productId: 'ART-000131', customDiscount: 18 },
    { festivalId: 'ugadi', productId: 'ART-000133', customDiscount: null },

    // Dussehra
    { festivalId: 'dussehra', productId: 'ART-000126', customDiscount: null },
    { festivalId: 'dussehra', productId: 'ART-000132', customDiscount: null },
    { festivalId: 'dussehra', productId: 'ART-000128', customDiscount: 15 },
    { festivalId: 'dussehra', productId: 'ART-000130', customDiscount: null },

    // Raksha Bandhan
    { festivalId: 'raksha-bandhan', productId: 'ART-000128', customDiscount: null },
    { festivalId: 'raksha-bandhan', productId: 'ART-000129', customDiscount: 12 },
    { festivalId: 'raksha-bandhan', productId: 'ART-000133', customDiscount: null },
    { festivalId: 'raksha-bandhan', productId: 'ART-000124', customDiscount: null },

    // Christmas
    { festivalId: 'christmas', productId: 'ART-000125', customDiscount: null },
    { festivalId: 'christmas', productId: 'ART-000126', customDiscount: 20 },
    { festivalId: 'christmas', productId: 'ART-000127', customDiscount: null },
    { festivalId: 'christmas', productId: 'ART-000130', customDiscount: null },
    { festivalId: 'christmas', productId: 'ART-000131', customDiscount: null },
    { festivalId: 'christmas', productId: 'ART-000132', customDiscount: 15 },

    // New Year
    { festivalId: 'new-year', productId: 'ART-000124', customDiscount: null },
    { festivalId: 'new-year', productId: 'ART-000128', customDiscount: null },
    { festivalId: 'new-year', productId: 'ART-000130', customDiscount: null },
    { festivalId: 'new-year', productId: 'ART-000131', customDiscount: null },
    { festivalId: 'new-year', productId: 'ART-000133', customDiscount: null },

    // Wedding Season — all jewellery + handloom
    { festivalId: 'wedding-season', productId: 'ART-000124', customDiscount: null },
    { festivalId: 'wedding-season', productId: 'ART-000128', customDiscount: 12 },
    { festivalId: 'wedding-season', productId: 'ART-000129', customDiscount: null },
    { festivalId: 'wedding-season', productId: 'ART-000130', customDiscount: 15 },
    { festivalId: 'wedding-season', productId: 'ART-000133', customDiscount: null }
];

// ─── Gift Categories ─────────────────────────────────
export const giftCategories = [
    { id: 'under-500', name: 'Gifts Under ₹500', icon: 'ph-tag', maxPrice: 500, minPrice: 0, tag: null },
    { id: 'under-1000', name: 'Gifts Under ₹1,000', icon: 'ph-gift', maxPrice: 1000, minPrice: 0, tag: null },
    { id: 'premium', name: 'Premium Gifts', icon: 'ph-diamond', maxPrice: 99999, minPrice: 3000, tag: null },
    { id: 'family', name: 'Gifts for Family', icon: 'ph-house', maxPrice: 99999, minPrice: 0, tag: 'family' },
    { id: 'corporate', name: 'Corporate Gifts', icon: 'ph-briefcase', maxPrice: 99999, minPrice: 0, tag: 'corporate' },
    { id: 'personalized', name: 'Personalized Gifts', icon: 'ph-pencil-line', maxPrice: 99999, minPrice: 0, tag: 'personalized' }
];

// Tags per product for gift filtering
const productGiftTags = {
    'ART-000124': ['family', 'personalized'],
    'ART-000125': ['family', 'corporate'],
    'ART-000126': ['premium', 'corporate'],
    'ART-000127': ['family'],
    'ART-000128': ['premium', 'personalized'],
    'ART-000129': ['family', 'personalized'],
    'ART-000130': ['premium', 'personalized'],
    'ART-000131': ['family', 'corporate'],
    'ART-000132': ['premium', 'corporate'],
    'ART-000133': ['personalized']
};

// ─── Festival Artisan Stories ────────────────────────
export const festivalArtisans = [
    {
        name: 'Lakshmi Devi',
        craft: 'Handloom Weaver',
        location: 'Varanasi, Uttar Pradesh',
        photo: null,
        initials: 'LD',
        story: 'Each saree is traditionally handwoven on a pit loom, taking 15–20 days of dedicated work. My family has preserved this craft for four generations.',
        productCount: 2,
        color: '#D97757'
    },
    {
        name: 'Ramesh Kumar',
        craft: 'Terracotta Potter',
        location: 'Alwar, Rajasthan',
        photo: null,
        initials: 'RK',
        story: 'I use clay from local lake beds to create lead-free pottery, fired in traditional earthen kilns. Every piece is unique.',
        productCount: 2,
        color: '#8B4513'
    },
    {
        name: 'Priya Sharma',
        craft: 'Silver Filigree Artist',
        location: 'Cuttack, Odisha',
        photo: null,
        initials: 'PS',
        story: 'Filigree is the art of twisting fine silver wires into intricate designs. My necklaces carry centuries of Odia tradition.',
        productCount: 1,
        color: '#6B7280'
    },
    {
        name: 'Abdul Rahman',
        craft: 'Wood Carving Master',
        location: 'Saharanpur, Uttar Pradesh',
        photo: null,
        initials: 'AR',
        story: 'I carve sustainable Sheesham wood into heirloom pieces. Each box takes 3 weeks of hand-chiseling and natural oil finishing.',
        productCount: 1,
        color: '#4A5D4E'
    },
    {
        name: 'Kavita Meena',
        craft: 'Brass Jewellery Maker',
        location: 'Jaipur, Rajasthan',
        photo: null,
        initials: 'KM',
        story: 'I create jhumka earrings using the lost wax casting technique passed down from my grandmother. Every pair tells a story.',
        productCount: 1,
        color: '#B8860B'
    }
];

// ─── Helper Functions ────────────────────────────────

/**
 * Get all active festivals (whose endDate hasn't passed).
 */
export function getActiveFestivals() {
    const now = new Date();
    return festivals.filter(f => f.isActive && new Date(f.endDate) >= now);
}

/**
 * Get all festivals (including expired), for display purposes.
 */
export function getAllFestivals() {
    return festivals;
}

/**
 * Check if a festival is currently running (between start and end date).
 */
export function isFestivalLive(festival) {
    const now = new Date();
    return festival.isActive && new Date(festival.startDate) <= now && new Date(festival.endDate) >= now;
}

/**
 * Check if a festival has expired.
 */
export function isFestivalExpired(festival) {
    return new Date(festival.endDate) < new Date();
}

/**
 * Get product objects for a given festival ID.
 * Returns enriched product objects (from data.js) with festivalDiscount info.
 */
export function getFestivalProducts(festivalId) {
    const festival = festivals.find(f => f.id === festivalId);
    if (!festival) return [];

    const mappings = festivalProducts.filter(fp => fp.festivalId === festivalId);

    return mappings.map(mapping => {
        const product = products.find(p => p.id === mapping.productId);
        if (!product) return null;

        const discountPercent = mapping.customDiscount !== null ? mapping.customDiscount : festival.discountPercent;
        const festivalPrice = Math.round(product.price * (1 - discountPercent / 100));
        const savings = product.price - festivalPrice;

        return {
            ...product,
            festivalDiscount: discountPercent,
            festivalPrice,
            savings,
            festivalId,
            festivalName: festival.name,
            isGiftEligible: true
        };
    }).filter(Boolean);
}

/**
 * Get the festival discount info for a specific product.
 * Returns null if the product isn't in any active festival.
 * If in multiple festivals, returns the one with the highest discount.
 */
export function getProductFestivalInfo(productId) {
    const activeFestivals = getActiveFestivals();
    let bestOffer = null;

    for (const festival of activeFestivals) {
        const mapping = festivalProducts.find(fp => fp.festivalId === festival.id && fp.productId === productId);
        if (mapping) {
            const discountPercent = mapping.customDiscount !== null ? mapping.customDiscount : festival.discountPercent;
            const product = products.find(p => p.id === productId);
            if (!product) continue;

            const festivalPrice = Math.round(product.price * (1 - discountPercent / 100));
            const savings = product.price - festivalPrice;

            if (!bestOffer || discountPercent > bestOffer.discountPercent) {
                bestOffer = {
                    festivalId: festival.id,
                    festivalName: festival.name,
                    festivalEmoji: festival.emoji,
                    discountPercent,
                    festivalPrice,
                    savings,
                    originalPrice: product.price,
                    endDate: festival.endDate,
                    freeDeliveryAbove: festival.freeDeliveryAbove
                };
            }
        }
    }

    return bestOffer;
}

/**
 * Get countdown object for a festival.
 */
export function getFestivalCountdown(festival) {
    const now = new Date();
    const end = new Date(festival.endDate + 'T23:59:59');
    const diff = end - now;

    if (diff <= 0) {
        return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
    }

    return {
        expired: false,
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60)
    };
}

/**
 * Filter festival products by gift category.
 */
export function filterByGiftCategory(festivalProductsList, giftCategoryId) {
    const category = giftCategories.find(c => c.id === giftCategoryId);
    if (!category) return festivalProductsList;

    return festivalProductsList.filter(p => {
        const festPrice = p.festivalPrice || p.price;
        // Price range check
        if (festPrice < category.minPrice || festPrice > category.maxPrice) return false;
        // Tag check
        if (category.tag) {
            const tags = productGiftTags[p.id] || [];
            if (!tags.includes(category.tag)) return false;
        }
        return true;
    });
}

/**
 * Get all festivals a product belongs to.
 */
export function getProductFestivals(productId) {
    return festivalProducts
        .filter(fp => fp.productId === productId)
        .map(fp => festivals.find(f => f.id === fp.festivalId))
        .filter(Boolean);
}
