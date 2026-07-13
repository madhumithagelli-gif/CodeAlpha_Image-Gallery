/* ==========================================================================
   INTERACTIVE LIGHTBOX CONTROLLER - PIXEL GALLERY
   ========================================================================== */

const LightboxManager = (() => {
    let lightboxEl = null;
    let imgContainer = null;
    let lightboxImg = null;
    let loader = null;
    
    let activeImagesList = [];
    let currentIndex = -1;

    // Zoom & Pan states
    let isZoomed = false;
    let isDragging = false;
    let startX = 0, startY = 0;
    let translateX = 0, translateY = 0;
    let prevTranslateX = 0, prevTranslateY = 0;

    // Swipe gestures
    let touchStartX = 0;
    let touchStartY = 0;

    /**
     * Initialize Lightbox DOM references and event listeners
     */
    function init() {
        // Create lightbox HTML dynamically if not in page
        createLightboxDOM();

        lightboxEl = document.getElementById('lightbox');
        imgContainer = lightboxEl.querySelector('.lightbox-image-container');
        lightboxImg = lightboxEl.querySelector('.lightbox-image');
        loader = lightboxEl.querySelector('.lightbox-loader');

        // Bind core buttons
        lightboxEl.querySelector('.lightbox-close').addEventListener('click', close);
        lightboxEl.querySelector('.lightbox-prev').addEventListener('click', prev);
        lightboxEl.querySelector('.lightbox-next').addEventListener('click', next);
        
        // Favorite toggle inside lightbox
        lightboxEl.querySelector('.lightbox-fav-btn').addEventListener('click', handleFavoriteToggle);
        
        // Share button
        lightboxEl.querySelector('.lightbox-share-btn').addEventListener('click', handleShare);

        // Download button
        lightboxEl.querySelector('.lightbox-download-btn').addEventListener('click', handleDownload);

        // Click outside image to close
        lightboxEl.addEventListener('click', (e) => {
            if (e.target === lightboxEl || e.target === imgContainer || e.target === lightboxEl.querySelector('.lightbox-body')) {
                close();
            }
        });

        // Zoom event listeners
        lightboxImg.addEventListener('click', toggleZoom);
        
        // Pan drag listeners
        imgContainer.addEventListener('mousedown', startPan);
        window.addEventListener('mousemove', pan);
        window.addEventListener('mouseup', endPan);

        // Mobile touch swipe gestures
        imgContainer.addEventListener('touchstart', handleTouchStart, { passive: true });
        imgContainer.addEventListener('touchend', handleTouchEnd, { passive: true });

        // Keyboard bindings
        window.addEventListener('keydown', handleKeyboard);

        // Listen for favorites changes from outside (e.g. gallery card likes) to sync active heart
        window.addEventListener('favoritesUpdated', (e) => {
            if (currentIndex !== -1 && activeImagesList[currentIndex]) {
                const currentImg = activeImagesList[currentIndex];
                if (currentImg.id === e.detail.id) {
                    updateFavoriteButton(e.detail.isFavorited);
                }
            }
        });
    }

    /**
     * Create Lightbox DOM structure if missing
     */
    function createLightboxDOM() {
        if (document.getElementById('lightbox')) return;

        const lightboxMarkup = `
            <div id="lightbox" class="lightbox" role="dialog" aria-modal="true" aria-label="Image Lightbox">
                <div class="lightbox-header">
                    <div class="lightbox-counter">0 / 0</div>
                    <div class="lightbox-controls">
                        <button class="lightbox-btn lightbox-fav-btn" aria-label="Favorite Image">
                            <svg><use href="#icon-heart"></use></svg>
                        </button>
                        <button class="lightbox-btn lightbox-share-btn" aria-label="Share Image">
                            <svg><use href="#icon-share"></use></svg>
                        </button>
                        <button class="lightbox-btn lightbox-download-btn" aria-label="Download Image">
                            <svg><use href="#icon-download"></use></svg>
                        </button>
                        <button class="lightbox-btn lightbox-close" aria-label="Close Lightbox">
                            <svg><use href="#icon-close"></use></svg>
                        </button>
                    </div>
                </div>
                
                <div class="lightbox-body">
                    <div class="lightbox-loader"></div>
                    <button class="lightbox-btn lightbox-nav lightbox-prev" aria-label="Previous Image">
                        <svg><use href="#icon-arrow-left"></use></svg>
                    </button>
                    
                    <div class="lightbox-image-container">
                        <img class="lightbox-image" src="" alt="" draggable="false">
                    </div>
                    
                    <button class="lightbox-btn lightbox-nav lightbox-next" aria-label="Next Image">
                        <svg><use href="#icon-arrow-right"></use></svg>
                    </button>
                </div>
                
                <div class="lightbox-details">
                    <button class="lightbox-details-toggle" aria-expanded="true">Details</button>
                    <div class="details-left">
                        <h2 class="details-title"></h2>
                        <div class="details-meta">
                            <span class="details-meta-item">
                                <svg><use href="#icon-user"></use></svg>
                                <span class="details-photographer"></span>
                            </span>
                            <span class="details-meta-item">
                                <svg><use href="#icon-calendar"></use></svg>
                                <span class="details-date"></span>
                            </span>
                            <span class="details-meta-item">
                                <svg><use href="#icon-tag"></use></svg>
                                <span class="details-category"></span>
                            </span>
                        </div>
                        <p class="details-description"></p>
                    </div>
                    <div class="details-right">
                        <!-- Extra action group in details drawer if needed -->
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', lightboxMarkup);
    }

    /**
     * Opens the lightbox at the specified image index
     * @param {number} index - Index in current active images list
     * @param {Object[]} list - Array of image objects to navigate through
     */
    function open(index, list) {
        if (!list || list.length === 0) return;
        activeImagesList = list;
        currentIndex = index;

        lightboxEl.classList.add('active');
        document.body.style.overflow = 'hidden'; // prevent background scrolling

        resetZoomState();
        updateUI();
    }

    /**
     * Closes the lightbox and cleans up transforms
     */
    function close() {
        lightboxEl.classList.remove('active');
        document.body.style.overflow = '';
        currentIndex = -1;
        resetZoomState();
    }

    /**
     * Navigates to the next image
     */
    function next() {
        if (activeImagesList.length <= 1) return;
        currentIndex = (currentIndex + 1) % activeImagesList.length;
        resetZoomState();
        updateUI();
    }

    /**
     * Navigates to the previous image
     */
    function prev() {
        if (activeImagesList.length <= 1) return;
        currentIndex = (currentIndex - 1 + activeImagesList.length) % activeImagesList.length;
        resetZoomState();
        updateUI();
    }

    /**
     * Updates all lightbox content layers for the active index
     */
    function updateUI() {
        const item = activeImagesList[currentIndex];
        if (!item) return;

        // Show spinner loader until image is loaded
        loader.style.display = 'block';
        lightboxImg.style.filter = 'blur(5px)';

        // Load new source
        lightboxImg.src = item.url;
        lightboxImg.alt = item.title;

        lightboxImg.onload = () => {
            loader.style.display = 'none';
            lightboxImg.style.filter = 'none';
        };

        // Update counter
        lightboxEl.querySelector('.lightbox-counter').textContent = `${currentIndex + 1} / ${activeImagesList.length}`;

        // Update details text elements
        lightboxEl.querySelector('.details-title').textContent = item.title;
        lightboxEl.querySelector('.details-photographer').textContent = `By ${item.photographer}`;
        lightboxEl.querySelector('.details-date').textContent = new Date(item.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        lightboxEl.querySelector('.details-category').textContent = item.category;
        lightboxEl.querySelector('.details-description').textContent = item.description;

        // Sync favorite button icon
        updateFavoriteButton(FavoritesManager.isFavorite(item.id));

        // Increment local view count for visual aesthetics
        item.views++;
        
        // Fire custom view increment event to update gallery card stats
        window.dispatchEvent(new CustomEvent('viewsUpdated', { detail: { id: item.id, views: item.views } }));
    }

    /**
     * Toggle favorited button state styles
     */
    function updateFavoriteButton(isFav) {
        const favBtn = lightboxEl.querySelector('.lightbox-fav-btn');
        if (isFav) {
            favBtn.classList.add('fav-btn-active');
        } else {
            favBtn.classList.remove('fav-btn-active');
        }
    }

    /**
     * Handles favorite button click from lightbox controls
     */
    function handleFavoriteToggle() {
        const item = activeImagesList[currentIndex];
        if (!item) return;

        const favBtn = lightboxEl.querySelector('.lightbox-fav-btn');
        favBtn.classList.add('heart-pop');
        setTimeout(() => favBtn.classList.remove('heart-pop'), 400);

        const isFavNow = FavoritesManager.toggleFavorite(item.id);
        
        // Sync stats locally
        item.likes = isFavNow ? item.likes + 1 : item.likes - 1;
        window.dispatchEvent(new CustomEvent('likesUpdated', { detail: { id: item.id, likes: item.likes } }));
    }

    /**
     * Download the active photo
     */
    function handleDownload() {
        const item = activeImagesList[currentIndex];
        if (!item) return;

        const filename = `${item.title.toLowerCase().replace(/\s+/g, '_')}.jpg`;
        
        // Increment downloads statistic
        let totalDownloads = parseInt(localStorage.getItem('pixel_gallery_downloads') || '0', 10);
        localStorage.setItem('pixel_gallery_downloads', totalDownloads + 1);
        window.dispatchEvent(new CustomEvent('downloadsUpdated', { detail: { count: totalDownloads + 1 } }));

        // Perform CORS-safe download or fallback tab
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
                // CORS fallback open
                window.open(item.url, '_blank');
            });
    }

    /**
     * Shares the active photo using Web Share API or Clipboard Fallback
     */
    function handleShare() {
        const item = activeImagesList[currentIndex];
        if (!item) return;

        const shareData = {
            title: `Pixel Gallery - ${item.title}`,
            text: `Check out this amazing photo "${item.title}" by ${item.photographer} on Pixel Gallery!`,
            url: window.location.href
        };

        if (navigator.share) {
            navigator.share(shareData)
                .catch(err => console.log('Share canceled', err));
        } else {
            // Fallback: Copy link to clipboard
            navigator.clipboard.writeText(item.url)
                .then(() => {
                    showToast("Direct image link copied to clipboard!");
                })
                .catch(err => {
                    console.error('Clipboard copy failed', err);
                    showToast("Could not copy link automatically.");
                });
        }
    }

    /**
     * Show a transient visual toast message on screen
     */
    function showToast(msg) {
        let toast = document.querySelector('.toast-notification');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast-notification';
            toast.setAttribute('style', `
                position: fixed;
                bottom: 24px;
                left: 50%;
                transform: translateX(-50%) translateY(100px);
                background-color: var(--glass-bg);
                backdrop-filter: blur(12px);
                border: 1px solid var(--glass-border);
                color: #fff;
                padding: 0.75rem 1.5rem;
                border-radius: var(--border-radius-full);
                font-size: 0.9rem;
                font-weight: 500;
                box-shadow: var(--glass-shadow);
                z-index: 3000;
                transition: transform var(--transition-bounce), opacity var(--transition-normal);
                opacity: 0;
            `);
            document.body.appendChild(toast);
        }

        toast.textContent = msg;
        setTimeout(() => {
            toast.style.transform = 'translateX(-50%) translateY(0)';
            toast.style.opacity = '1';
        }, 50);

        setTimeout(() => {
            toast.style.transform = 'translateX(-50%) translateY(100px)';
            toast.style.opacity = '0';
        }, 3000);
    }

    /* ==========================================================================
       ZOOM & PAN DRAG GESTURES
       ========================================================================== */

    function toggleZoom(e) {
        isZoomed = !isZoomed;
        if (isZoomed) {
            imgContainer.classList.add('zoomed');
            // Calculate scale transition center based on cursor position relative to container
            const rect = imgContainer.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            const clickY = e.clientY - rect.top;
            
            // Set translation target
            translateX = (rect.width / 2 - clickX);
            translateY = (rect.height / 2 - clickY);
            
            applyImageTransform(2); // scale 2x
        } else {
            resetZoomState();
        }
    }

    function startPan(e) {
        if (!isZoomed) return;
        isDragging = true;
        imgContainer.classList.add('grabbing');
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
        e.preventDefault();
    }

    function pan(e) {
        if (!isDragging) return;
        translateX = e.clientX - startX;
        translateY = e.clientY - startY;
        applyImageTransform(2);
    }

    function endPan() {
        isDragging = false;
        imgContainer.classList.remove('grabbing');
    }

    function applyImageTransform(scaleVal) {
        lightboxImg.style.transform = `scale(${scaleVal}) translate(${translateX / scaleVal}px, ${translateY / scaleVal}px)`;
    }

    function resetZoomState() {
        isZoomed = false;
        isDragging = false;
        imgContainer.classList.remove('zoomed', 'grabbing');
        lightboxImg.style.transform = 'scale(1) translate(0, 0)';
        translateX = 0;
        translateY = 0;
    }

    /* ==========================================================================
       TOUCH GESTURES (SWIPES) & KEYBOARD
       ========================================================================== */

    function handleTouchStart(e) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
    }

    function handleTouchEnd(e) {
        if (isZoomed) return; // disable swipe navigation while zoomed in
        
        const diffX = e.changedTouches[0].clientX - touchStartX;
        const diffY = e.changedTouches[0].clientY - touchStartY;
        
        // Horizontal swipe thresholds
        if (Math.abs(diffX) > 60 && Math.abs(diffY) < 40) {
            if (diffX > 0) {
                prev(); // swipe right to go previous
            } else {
                next(); // swipe left to go next
            }
        }
    }

    function handleKeyboard(e) {
        if (!lightboxEl || !lightboxEl.classList.contains('active')) return;

        if (e.key === 'Escape') {
            close();
        } else if (e.key === 'ArrowRight') {
            next();
        } else if (e.key === 'ArrowLeft') {
            prev();
        }
    }

    return {
        init,
        open,
        close
    };
})();
