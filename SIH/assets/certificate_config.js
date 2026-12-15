window.CERTIFICATE_CONFIG = {
    artisanPageMap: {
        "lakshmi devi": 1,
        "zohra bibi": 2,
        "ramesh kumar": 3,
        "suresh singh": 4,
        "minati das": 5,
        "devji prajapati": 6,
        "kalyani rao": 7
    },
    
    getCertificateUrl: function(artisanName, basePath = "assets/") {
        if (!artisanName) return null;
        const normalized = artisanName.trim().toLowerCase().replace(/\s+/g, " ");
        const page = this.artisanPageMap[normalized];
        if (page) {
            return `${basePath}cert_viewer.html?page=${page}`;
        }
        return null;
    },
    
    isCertified: function(artisanName) {
        if (!artisanName) return false;
        const normalized = artisanName.trim().toLowerCase().replace(/\s+/g, " ");
        return !!this.artisanPageMap[normalized];
    }
};
