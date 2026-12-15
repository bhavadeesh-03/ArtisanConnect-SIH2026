// =====================================================
// Monthly Deals / Sales Data Engine
// Manages reusable Monthly Sale Campaigns, deal calculations,
// coupons, countdown timers, lightning progress, and persistence.
// Original product prices are NEVER overwritten.
// =====================================================

import { products } from './data.js';

// Default Campaign Configuration
const DEFAULT_CAMPAIGN = {
    id: 'monthly-sale-2026-09',
    title: 'September Artisan Super Sale',
    subtitle: 'Direct market linkage — support master craftspeople across India with exclusive monthly discounts',
    startDate: '2026-09-01T00:00:00',
    endDate: '2026-09-30T23:59:59',
    isActive: true,
    bannerGradient: 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #334155 100%)',
    
    // Configured Deals for existing products
    // Deal Types: 'all' (Standard Deal), 'coupons', 'dotd' (Deal of the Day), 'lightning' (Lightning Deal)
    deals: [
        {
            productId: 'ART-000124',
            dealType: 'lightning',
            discountPercent: 25,
            lightningTotal: 50,
            lightningClaimed: 39,
            endTimeOffsetHours: 6, // 6 hours remaining for countdown
            couponCode: 'COTTON200',
            couponDiscount: 200,
            isFeaturedDotd: false
        },
        {
            productId: 'ART-000125',
            dealType: 'dotd',
            discountPercent: 30,
            endTimeOffsetHours: 12,
            couponCode: 'CLAY15',
            couponDiscountPercent: 15,
            isFeaturedDotd: true
        },
        {
            productId: 'ART-000128',
            dealType: 'lightning',
            discountPercent: 20,
            lightningTotal: 30,
            lightningClaimed: 27,
            endTimeOffsetHours: 3,
            couponCode: 'SILVER500',
            couponDiscount: 500,
            isFeaturedDotd: false
        },
        {
            productId: 'ART-000130',
            dealType: 'dotd',
            discountPercent: 35,
            endTimeOffsetHours: 18,
            couponCode: 'PASHMINA10',
            couponDiscountPercent: 10,
            isFeaturedDotd: true
        },
        {
            productId: 'ART-000127',
            dealType: 'coupons',
            discountPercent: 15,
            couponCode: 'BAMBOO100',
            couponDiscount: 100,
            isFeaturedDotd: false
        },
        {
            productId: 'ART-000129',
            dealType: 'coupons',
            discountPercent: 18,
            couponCode: 'JHUMKA15',
            couponDiscountPercent: 15,
            isFeaturedDotd: false
        },
        {
            productId: 'ART-000131',
            dealType: 'lightning',
            discountPercent: 40,
            lightningTotal: 20,
            lightningClaimed: 20, // 100% claimed -> SOLD OUT
            endTimeOffsetHours: 2,
            couponCode: 'BLUE200',
            couponDiscount: 200,
            isFeaturedDotd: false
        },
        {
            productId: 'ART-000126',
            dealType: 'all',
            discountPercent: 15,
            couponCode: null,
            isFeaturedDotd: false
        },
        {
            productId: 'ART-000132',
            dealType: 'all',
            discountPercent: 22,
            couponCode: null,
            isFeaturedDotd: false
        },
        {
            productId: 'ART-000133',
            dealType: 'coupons',
            discountPercent: 20,
            couponCode: 'DHOKRA150',
            couponDiscount: 150,
            isFeaturedDotd: false
        },
        {
            productId: 'ART-000134',
            dealType: 'dotd',
            discountPercent: 28,
            endTimeOffsetHours: 14,
            couponCode: 'GANESHA200',
            couponDiscount: 200,
            isFeaturedDotd: true
        },
        {
            productId: 'ART-000135',
            dealType: 'lightning',
            discountPercent: 25,
            lightningTotal: 15,
            lightningClaimed: 9,
            endTimeOffsetHours: 5,
            couponCode: 'TANJORE500',
            couponDiscount: 500,
            isFeaturedDotd: false
        },
        {
            productId: 'ART-000136',
            dealType: 'coupons',
            discountPercent: 26,
            couponCode: 'BOHO150',
            couponDiscount: 150,
            isFeaturedDotd: false
        },
        {
            productId: 'ART-000137',
            dealType: 'dotd',
            discountPercent: 30,
            endTimeOffsetHours: 16,
            couponCode: 'KRISHNA200',
            couponDiscount: 200,
            isFeaturedDotd: true
        },
        {
            productId: 'ART-000138',
            dealType: 'dotd',
            discountPercent: 25,
            endTimeOffsetHours: 10,
            couponCode: 'RATTAN100',
            couponDiscount: 100,
            isFeaturedDotd: true
        },
        {
            productId: 'ART-000139',
            dealType: 'lightning',
            discountPercent: 30,
            lightningTotal: 25,
            lightningClaimed: 15,
            endTimeOffsetHours: 8,
            couponCode: 'BOHO300',
            couponDiscount: 300,
            isFeaturedDotd: false
        },
        {
            productId: 'ART-000140',
            dealType: 'all',
            discountPercent: 20,
            couponCode: 'SHELF250',
            couponDiscount: 250,
            isFeaturedDotd: false
        }
    ]
};

// ─── Get Campaign Data with LocalStorage Persistence ────────────────
export function getCampaign() {
    const now = Date.now();
    const stored = localStorage.getItem('monthly_sale_campaign');
    let campaign;

    if (stored) {
        try {
            campaign = JSON.parse(stored);
            // Ensure new deals for painting products are present even if stored campaign exists
            const existingIds = new Set(campaign.deals.map(d => d.productId));
            DEFAULT_CAMPAIGN.deals.forEach(defaultDeal => {
                if (!existingIds.has(defaultDeal.productId)) {
                    const newDeal = JSON.parse(JSON.stringify(defaultDeal));
                    if (newDeal.endTimeOffsetHours && !newDeal.endTime) {
                        newDeal.endTime = new Date(now + newDeal.endTimeOffsetHours * 3600 * 1000).toISOString();
                    }
                    campaign.deals.push(newDeal);
                }
            });
            localStorage.setItem('monthly_sale_campaign', JSON.stringify(campaign));
            return campaign;
        } catch (e) {
            console.error('Failed to parse campaign data from localStorage', e);
        }
    }
    
    // Set default relative end times if missing
    campaign = JSON.parse(JSON.stringify(DEFAULT_CAMPAIGN));
    campaign.deals.forEach(deal => {
        if (deal.endTimeOffsetHours && !deal.endTime) {
            deal.endTime = new Date(now + deal.endTimeOffsetHours * 3600 * 1000).toISOString();
        }
    });
    
    localStorage.setItem('monthly_sale_campaign', JSON.stringify(campaign));
    return campaign;
}

// ─── Save Campaign Settings (Admin Feature) ────────────────────────
export function saveCampaign(campaignData) {
    localStorage.setItem('monthly_sale_campaign', JSON.stringify(campaignData));
    window.dispatchEvent(new CustomEvent('campaign-updated'));
}

// ─── Get Calculated Deal Products ──────────────────────────────────
export function getDealsProducts() {
    const campaign = getCampaign();
    if (!campaign.isActive) return [];

    const dealsMap = new Map(campaign.deals.map(d => [d.productId, d]));
    
    return products.map(product => {
        const dealInfo = dealsMap.get(product.id);
        if (!dealInfo) return null;

        const discountPercent = dealInfo.discountPercent || 0;
        const dealPrice = Math.round(product.price * (1 - discountPercent / 100));
        
        let claimedPercent = 0;
        let isSoldOut = false;
        if (dealInfo.dealType === 'lightning') {
            const total = dealInfo.lightningTotal || 1;
            const claimed = dealInfo.lightningClaimed || 0;
            claimedPercent = Math.min(100, Math.round((claimed / total) * 100));
            isSoldOut = claimed >= total;
        }

        return {
            ...product,
            originalPrice: product.price,
            dealPrice: dealPrice,
            discountPercent: discountPercent,
            dealType: dealInfo.dealType || 'all',
            couponCode: dealInfo.couponCode || null,
            couponDiscount: dealInfo.couponDiscount || null,
            couponDiscountPercent: dealInfo.couponDiscountPercent || null,
            isFeaturedDotd: !!dealInfo.isFeaturedDotd,
            lightningTotal: dealInfo.lightningTotal || 0,
            lightningClaimed: dealInfo.lightningClaimed || 0,
            claimedPercent: claimedPercent,
            isSoldOut: isSoldOut,
            endTime: dealInfo.endTime || campaign.endDate
        };
    }).filter(Boolean);
}

// ─── Get Ending Soon Deals (Expiring in <= 24 hours) ────────────────
export function getEndingSoonDeals() {
    const all = getDealsProducts();
    const now = Date.now();
    return all.filter(item => {
        if (!item.endTime) return false;
        const end = new Date(item.endTime).getTime();
        const diff = end - now;
        return diff > 0 && diff <= 24 * 3600 * 1000;
    }).sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime());
}

// ─── Claim Lightning Deal ───────────────────────────────────────────
export function claimLightningDeal(productId) {
    const campaign = getCampaign();
    const deal = campaign.deals.find(d => d.productId === productId);
    
    if (deal && deal.dealType === 'lightning') {
        const total = deal.lightningTotal || 50;
        const currentClaimed = deal.lightningClaimed || 0;
        
        if (currentClaimed < total) {
            deal.lightningClaimed = currentClaimed + 1;
            saveCampaign(campaign);
            return { success: true, claimed: deal.lightningClaimed, total: total };
        }
    }
    return { success: false, reason: 'Sold Out or Invalid' };
}

// ─── Coupon Application Management ─────────────────────────────────
export function getAppliedCoupons() {
    return JSON.parse(localStorage.getItem('applied_deal_coupons')) || {};
}

export function toggleCoupon(productId, couponCode) {
    const applied = getAppliedCoupons();
    if (applied[productId] === couponCode) {
        delete applied[productId];
        localStorage.setItem('applied_deal_coupons', JSON.stringify(applied));
        return false; // Removed
    } else {
        applied[productId] = couponCode;
        localStorage.setItem('applied_deal_coupons', JSON.stringify(applied));
        return true; // Applied
    }
}

export function getDealFinalPrice(item) {
    if (!item) return { dealPrice: 0, finalPrice: 0, couponDeduction: 0, isCouponApplied: false };
    
    const dealPrice = typeof item.dealPrice === 'number' 
        ? item.dealPrice 
        : Math.round((item.price || 0) * (1 - (item.discountPercent || 0) / 100));
        
    const appliedCoupons = getAppliedCoupons();
    const isCouponApplied = !!(item.couponCode && appliedCoupons[item.id] === item.couponCode);
    
    let couponDeduction = 0;
    if (isCouponApplied) {
        if (typeof item.couponDiscount === 'number' && item.couponDiscount > 0) {
            couponDeduction = item.couponDiscount;
        } else if (typeof item.couponDiscountPercent === 'number' && item.couponDiscountPercent > 0) {
            couponDeduction = Math.round(dealPrice * (item.couponDiscountPercent / 100));
        }
    }
    
    const finalPrice = Math.max(0, dealPrice - couponDeduction);
    return {
        dealPrice,
        finalPrice,
        couponDeduction,
        isCouponApplied
    };
}

// ─── Real Time Countdown Calculator ────────────────────────────────
export function getCountdown(endTimeIsoString) {
    if (!endTimeIsoString) return { expired: true, hours: 0, minutes: 0, seconds: 0 };
    
    const now = new Date().getTime();
    const end = new Date(endTimeIsoString).getTime();
    const distance = end - now;

    if (distance <= 0) {
        return { expired: true, hours: '00', minutes: '00', seconds: '00', totalMs: 0 };
    }

    const hours = Math.floor(distance / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    return {
        expired: false,
        hours: String(hours).padStart(2, '0'),
        minutes: String(minutes).padStart(2, '0'),
        seconds: String(seconds).padStart(2, '0'),
        totalMs: distance
    };
}
