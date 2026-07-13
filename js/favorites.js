/* ==========================================================================
   FAVORITES SYSTEM MANAGER - PIXEL GALLERY
   ========================================================================== */

const FavoritesManager = (() => {
    const STORAGE_KEY = 'pixel_gallery_favorites';

    /**
     * Retrieve favorited image IDs from localStorage
     * @returns {string[]} Array of image IDs
     */
    function getFavorites() {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            console.error('Failed to parse favorites from local storage', e);
            return [];
        }
    }

    /**
     * Save favorited image IDs array to localStorage
     * @param {string[]} favorites - Array of favorited IDs
     */
    function saveFavorites(favorites) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
        } catch (e) {
            console.error('Failed to save favorites to local storage', e);
        }
    }

    /**
     * Checks if an image is currently in the favorites list
     * @param {string} id - Image ID
     * @returns {boolean}
     */
    function isFavorite(id) {
        return getFavorites().includes(id);
    }

    /**
     * Toggles favorite status for a given image
     * @param {string} id - Image ID
     * @returns {boolean} New favorited state (true if favorited, false if removed)
     */
    function toggleFavorite(id) {
        let favorites = getFavorites();
        const index = favorites.indexOf(id);
        let isAdded = false;

        if (index > -1) {
            favorites.splice(index, 1);
        } else {
            favorites.push(id);
            isAdded = true;
        }

        saveFavorites(favorites);
        
        // Dispatch a custom event to notify all components to update their active/count states
        window.dispatchEvent(new CustomEvent('favoritesUpdated', { 
            detail: { id, isFavorited: isAdded, favoritesCount: favorites.length } 
        }));

        return isAdded;
    }

    /**
     * Returns the total count of favorited items
     * @returns {number}
     */
    function getFavoritesCount() {
        return getFavorites().length;
    }

    return {
        getFavorites,
        isFavorite,
        toggleFavorite,
        getFavoritesCount
    };
})();
