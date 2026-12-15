// fallback for Admin data since the backend DB does not have certificates yet.
// Do not duplicate this data across multiple files. Import this module where Admin data is needed on the Buyer side.

export const qrCertificatesList = [
    { id: 'QR-501', product: 'Handwoven Cotton Saree', artisan: 'Lakshmi Devi', batch: 'B-2026-09', issuedDate: '2026-08-15', totalScans: 840, giTag: 'GI-AP-092', blockchainHash: '0x8f2d...93b1' },
    { id: 'QR-502', product: 'Jaipur Blue Pottery Vase', artisan: 'Ramesh Kumar', batch: 'B-2026-11', issuedDate: '2026-08-20', totalScans: 320, giTag: 'GI-RJ-044', blockchainHash: '0x3c7e...fa19' },
    { id: 'QR-503', product: 'Kantha Work Stole', artisan: 'Zohra Bibi', batch: 'B-2026-12', issuedDate: '2026-08-29', totalScans: 195, giTag: 'GI-WB-019', blockchainHash: '0x1a8b...77dd' }
];

export const artisanDetailsDB = {
    'ART-101': {
        id: 'ART-101', name: 'Lakshmi Devi', craft: 'Handloom Weaving', state: 'Telangana', status: 'Verified', suspendedUntil: null,
        phone: '+91 98492-88X23', email: 'lakshmi.d@weavers.gov.in', address: '12-4, Pochampally Weavers Colony, Bhoodan Pochampally, Telangana 508284',
        joinDate: '2022-04-12', totalProducts: 42, totalSold: 1420, revenue: 4258580, rating: 4.8, totalOrders: 1150,
        mostSold: 'Pochampally Ikat Saree', leastSold: 'Cotton Handkerchief Set', image: 'https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?q=80&w=200&auto=format&fit=crop', details: 'Pochampally Ikat Master Weaver'
    },
    'ART-102': { id: 'ART-102', name: 'Ramesh Kumar', craft: 'Blue Pottery', state: 'Rajasthan', status: 'Pending', suspendedUntil: null, phone: '+91 94140-XXXXX', joinDate: '2023-01-05', totalProducts: 18, totalSold: 540, revenue: 783000, image: 'https://images.unsplash.com/photo-1590059371813-f43ce89c2ce3?q=80&w=200&auto=format&fit=crop', details: 'Jaipur traditional ceramic glaze' },
    'ART-103': { id: 'ART-103', name: 'Zohra Bibi', craft: 'Kantha Embroidery', state: 'West Bengal', status: 'Verified', suspendedUntil: null, phone: '+91 98301-XXXXX', joinDate: '2021-11-20', totalProducts: 55, totalSold: 980, revenue: 1176000, image: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?q=80&w=200&auto=format&fit=crop', details: 'Heritage needlework specialist' },
    'ART-104': { id: 'ART-104', name: 'Devji Prajapati', craft: 'Terracotta Sculpting', state: 'Gujarat', status: 'Suspended', suspendedUntil: '2026-10-31T00:00:00.000Z', phone: '+91 99251-XXXXX', joinDate: '2024-02-15', totalProducts: 8, totalSold: 4, revenue: 3400, image: 'https://images.unsplash.com/photo-1610719875935-77983fb0821b?q=80&w=200&auto=format&fit=crop', details: 'Tribal clay artifact creator' }
};

export function getCertificateForProduct(product) {
    if (!product) return null;
    // Deterministic match by exact product title and artisan name
    const cert = qrCertificatesList.find(c => c.product === product.title && c.artisan === product.artisan);
    return cert || null;
}

export function getArtisanForProduct(product) {
    if (!product) return null;
    // Deterministic match by exact artisan name
    const artisan = Object.values(artisanDetailsDB).find(a => a.name === product.artisan);
    return artisan || null;
}
