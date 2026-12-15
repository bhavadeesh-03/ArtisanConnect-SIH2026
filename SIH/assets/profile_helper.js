window.lookupArtisanProfile = function(artisanNameOrId) {
    if (!artisanNameOrId) return null;
    const normalizedTarget = String(artisanNameOrId).toLowerCase().replace(/\s+/g, ' ').trim();

    // Loop through localStorage looking for artisan_profile_ keys
    for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('artisan_profile_')) {
            try {
                const profile = JSON.parse(localStorage.getItem(key));
                if (!profile) continue;
                
                // Match by ID
                const idMatch = key === 'artisan_profile_' + artisanNameOrId;
                if (idMatch) return profile;

                // Match by normalized name
                if (profile.full_name) {
                    const normalizedProfileName = String(profile.full_name).toLowerCase().replace(/\s+/g, ' ').trim();
                    if (normalizedProfileName === normalizedTarget) {
                        return profile;
                    }
                }
            } catch (e) {
                // Ignore parse errors
            }
        }
    }
    return null;
};
