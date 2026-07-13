/* ==========================================================================
   APPLICATION COORDINATOR - PIXEL GALLERY
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    let currentCategory = 'all';
    let searchQuery = '';

    // Initialize Hamburguer Mobile Menu
    initMobileMenu();

    // Initialize all components
    SearchManager.init(handleSearch);
    FilterManager.init(handleFilter);
    LightboxManager.init();
    GalleryManager.init();

    // Render Initial Gallery Data
    filterAndRender();

    // Initialize and track Statistics counters
    initStats();

    // Fade out preloader once window resources are loaded
    window.addEventListener('load', () => {
        const loader = document.querySelector('.loader-overlay');
        if (loader) {
            loader.classList.add('fade-out');
            // Remove from DOM after transition finishes
            setTimeout(() => loader.remove(), 600);
        }
    });

    /**
     * Mobile Menu Toggler
     */
    function initMobileMenu() {
        const hamburger = document.querySelector('.hamburger');
        const navMenu = document.querySelector('.nav-menu');
        const navLinks = document.querySelectorAll('.nav-link');

        if (!hamburger || !navMenu) return;

        const toggleMenu = () => {
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        };

        hamburger.addEventListener('click', toggleMenu);

        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                // If mobile menu is open, close it
                if (navMenu.classList.contains('active')) {
                    toggleMenu();
                }
            });
        });
    }

    /**
     * Search change listener
     * @param {string} query 
     */
    function handleSearch(query) {
        searchQuery = query;
        filterAndRender();
    }

    /**
     * Category change listener
     * @param {string} category 
     */
    function handleFilter(category) {
        currentCategory = category;
        filterAndRender();
    }

    /**
     * Run search + category parameters against dataset and call GalleryManager.render
     */
    function filterAndRender() {
        const filtered = galleryData.filter(item => {
            // Category check
            const matchesCategory = currentCategory === 'all' || item.category === currentCategory;
            
            // Search query check
            const matchesSearch = !searchQuery || 
                item.title.toLowerCase().includes(searchQuery) ||
                item.description.toLowerCase().includes(searchQuery) ||
                item.category.toLowerCase().includes(searchQuery) ||
                item.photographer.toLowerCase().includes(searchQuery) ||
                item.tags.some(tag => tag.toLowerCase().includes(searchQuery));

            return matchesCategory && matchesSearch;
        });

        GalleryManager.render(filtered);
    }

    /**
     * Statistics Management & Counter Animation
     */
    function initStats() {
        const statsSection = document.querySelector('.hero-stats');
        if (!statsSection) return;

        // Compile targets
        const totalPhotos = galleryData.length;
        const uniqueCategories = new Set(galleryData.map(item => item.category)).size;
        const totalFavorites = FavoritesManager.getFavoritesCount();
        const totalDownloads = parseInt(localStorage.getItem('pixel_gallery_downloads') || '0', 10);

        // Update target data-attributes in DOM
        const photosStat = document.getElementById('stat-photos');
        const catsStat = document.getElementById('stat-categories');
        const favsStat = document.getElementById('stat-favorites');
        const downsStat = document.getElementById('stat-downloads');

        if (photosStat) photosStat.setAttribute('data-target', totalPhotos);
        if (catsStat) catsStat.setAttribute('data-target', uniqueCategories);
        if (favsStat) favsStat.setAttribute('data-target', totalFavorites);
        if (downsStat) downsStat.setAttribute('data-target', totalDownloads);

        // IntersectionObserver to animate numbers count-up when scrolled into view
        const statsObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    animateCounters();
                    observer.unobserve(entry.target); // only animate once
                }
            });
        }, { threshold: 0.2 });

        statsObserver.observe(statsSection);

        // Event listener for favorite changes to live update stats numbers
        window.addEventListener('favoritesUpdated', (e) => {
            const count = e.detail.favoritesCount;
            if (favsStat) {
                favsStat.setAttribute('data-target', count);
                animateSingleCounter(favsStat, count);
            }
        });

        // Event listener for downloads to live update stats numbers
        window.addEventListener('downloadsUpdated', (e) => {
            const count = e.detail.count;
            if (downsStat) {
                downsStat.setAttribute('data-target', count);
                animateSingleCounter(downsStat, count);
            }
        });
    }

    /**
     * Animate count-up of all statistics items
     */
    function animateCounters() {
        const counters = document.querySelectorAll('.stat-number');
        counters.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'), 10) || 0;
            animateSingleCounter(counter, target);
        });
    }

    /**
     * Count-up animation helper for a single numeric element
     */
    function animateSingleCounter(element, target) {
        const duration = 1200; // 1.2s transition
        const startValue = parseInt(element.textContent, 10) || 0;
        let startTime = null;

        function step(timestamp) {
            if (!startTime) startTime = timestamp;
            const progress = Math.min((timestamp - startTime) / duration, 1);
            const currentValue = Math.floor(startValue + progress * (target - startValue));
            element.textContent = currentValue.toLocaleString();

            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                element.textContent = target.toLocaleString();
            }
        }
        window.requestAnimationFrame(step);
    }
});
