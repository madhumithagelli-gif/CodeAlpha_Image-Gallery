/* ==========================================================================
   GALLERY RENDERER & SKELETON LOADER - PIXEL GALLERY
   ========================================================================== */

const GalleryManager = (() => {
    let gridEl = null;
    let emptyEl = null;
    let activeList = [];

    /**
     * Initialize grid references and event listeners
     */
    function init() {
        gridEl = document.querySelector('.gallery-grid');
        emptyEl = document.querySelector('.gallery-empty');

        if (!gridEl) return;

        // Card action event delegation
        gridEl.addEventListener('click', handleGridClick);

        // Sync view/like count changes from Lightbox/Favorites
        window.addEventListener('viewsUpdated', (e) => {
            updateCardMeta(e.detail.id, 'views', e.detail.views);
        });

        window.addEventListener('likesUpdated', (e) => {
            updateCardMeta(e.detail.id, 'likes', e.detail.likes);
        });

        window.addEventListener('favoritesUpdated', (e) => {
            updateCardFavoriteState(e.detail.id, e.detail.isFavorited);
        });
    }

    /**
     * Render the list of gallery items with a skeleton loading transition
     * @param {Object[]} list - Array of image objects to display
     */
    function render(list) {
        activeList = list;

        if (list.length === 0) {
            gridEl.style.display = 'none';
            if (emptyEl) emptyEl.style.display = 'block';
            return;
        }

        gridEl.style.display = '';
        if (emptyEl) emptyEl.style.display = 'none';

        // Render Skeletons first to show professional shimmer motion
        renderSkeletons();

        // Simulate network latency or image processing time for polished shimmer display
        setTimeout(() => {
            renderCards(list);
        }, 550);
    }

    /**
     * Render 6 dummy skeleton cards with random heights
     */
    function renderSkeletons() {
        gridEl.innerHTML = '';
        const heights = [280, 420, 310, 390, 460, 330, 400, 320];
        
        for (let i = 0; i < 8; i++) {
            const h = heights[i % heights.length];
            const skeletonHtml = `
                <div class="skeleton-card" style="height: ${h}px;">
                    <div class="skeleton-shimmer" style="height: 100%;"></div>
                </div>
            `;
            gridEl.insertAdjacentHTML('beforeend', skeletonHtml);
        }
    }

    /**
     * Render actual photography card content
     * @param {Object[]} list 
     */
    function renderCards(list) {
        gridEl.innerHTML = '';

        list.forEach((item, index) => {
            const isFav = FavoritesManager.isFavorite(item.id);
            const cardHtml = `
                <div class="gallery-card reveal reveal-delay-${(index % 4) + 1}" data-id="${item.id}" data-index="${index}">
                    <div class="gallery-image-wrapper">
                        <img class="gallery-image" src="${item.url}" alt="${item.title}" loading="lazy" width="${item.width}" height="${item.height}">
                    </div>
                    <div class="gallery-overlay">
                        <div class="overlay-top">
                            <span class="category-tag">${item.category}</span>
                            <button class="action-btn favorite-btn ${isFav ? 'active-fav' : ''}" data-action="favorite" data-id="${item.id}" aria-label="Favorite Image">
                                <svg><use href="#icon-heart"></use></svg>
                            </button>
                        </div>
                        <div class="overlay-bottom">
                            <h3 class="image-title">${item.title}</h3>
                            <p class="image-photographer">by ${item.photographer}</p>
                            <div class="image-meta">
                                <div class="meta-stats">
                                    <span class="meta-item">
                                        <svg><use href="#icon-eye"></use></svg>
                                        <span class="views-count">${item.views}</span>
                                    </span>
                                    <span class="meta-item">
                                        <svg><use href="#icon-heart-small"></use></svg>
                                        <span class="likes-count">${item.likes}</span>
                                    </span>
                                </div>
                                <div class="meta-actions">
                                    <button class="action-btn meta-btn share-btn" data-action="share" data-id="${item.id}" aria-label="Share Image">
                                        <svg><use href="#icon-share"></use></svg>
                                    </button>
                                    <button class="action-btn meta-btn download-btn" data-action="download" data-id="${item.id}" aria-label="Download Image">
                                        <svg><use href="#icon-download"></use></svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
            gridEl.insertAdjacentHTML('beforeend', cardHtml);
        });

        // Trigger scroll reveals for the new cards immediately
        setTimeout(() => {
            const reveals = gridEl.querySelectorAll('.reveal');
            reveals.forEach(el => el.classList.add('revealed'));
        }, 50);
    }

    /**
     * Grid Click Event Delegation
     */
    function handleGridClick(e) {
        // Find card container
        const card = e.target.closest('.gallery-card');
        if (!card) return;

        const actionBtn = e.target.closest('button');
        const id = card.getAttribute('data-id');
        const index = parseInt(card.getAttribute('data-index'), 10);
        const item = activeList[index];

        if (actionBtn) {
            e.stopPropagation(); // prevent opening lightbox on button click
            const action = actionBtn.getAttribute('data-action');

            if (action === 'favorite') {
                actionBtn.classList.add('heart-pop');
                setTimeout(() => actionBtn.classList.remove('heart-pop'), 400);
                
                const isFav = FavoritesManager.toggleFavorite(id);
                item.likes = isFav ? item.likes + 1 : item.likes - 1;
                updateCardMeta(id, 'likes', item.likes);
            } 
            else if (action === 'share') {
                handleShareAction(item);
            } 
            else if (action === 'download') {
                handleDownloadAction(item);
            }
        } else {
            // Clicked card background: open Lightbox
            LightboxManager.open(index, activeList);
        }
    }

    /**
     * Dynamic card meta updates (sync likes/views)
     */
    function updateCardMeta(id, field, value) {
        const card = gridEl.querySelector(`.gallery-card[data-id="${id}"]`);
        if (!card) return;

        if (field === 'views') {
            const viewCountEl = card.querySelector('.views-count');
            if (viewCountEl) viewCountEl.textContent = value;
        } else if (field === 'likes') {
            const likeCountEl = card.querySelector('.likes-count');
            if (likeCountEl) likeCountEl.textContent = value;
        }
    }

    /**
     * Toggle heart style on card
     */
    function updateCardFavoriteState(id, isFav) {
        const card = gridEl.querySelector(`.gallery-card[data-id="${id}"]`);
        if (!card) return;

        const favBtn = card.querySelector('.favorite-btn');
        if (favBtn) {
            if (isFav) {
                favBtn.classList.add('active-fav');
            } else {
                favBtn.classList.remove('active-fav');
            }
        }
    }

    /**
     * Share photo directly from card
     */
    function handleShareAction(item) {
        const shareData = {
            title: item.title,
            text: `Check out ${item.title} by ${item.photographer} on Pixel Gallery!`,
            url: window.location.href
        };

        if (navigator.share) {
            navigator.share(shareData).catch(err => console.log('Share canceled', err));
        } else {
            navigator.clipboard.writeText(item.url)
                .then(() => alert('Image link copied to clipboard!'))
                .catch(err => console.error('Copy failed', err));
        }
    }

    /**
     * Download photo directly from card
     */
    function handleDownloadAction(item) {
        const filename = `${item.title.toLowerCase().replace(/\s+/g, '_')}.jpg`;
        
        let totalDownloads = parseInt(localStorage.getItem('pixel_gallery_downloads') || '0', 10);
        localStorage.setItem('pixel_gallery_downloads', totalDownloads + 1);
        window.dispatchEvent(new CustomEvent('downloadsUpdated', { detail: { count: totalDownloads + 1 } }));

        fetch(item.url, { mode: 'cors' })
            .then(res => res.blob())
            .then(blob => {
                const blobUrl = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = blobUrl;
                a.download = filename;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(blobUrl);
            })
            .catch(() => {
                window.open(item.url, '_blank');
            });
    }

    return {
        init,
        render
    };
})();
