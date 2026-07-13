/* ==========================================================================
   CATEGORY FILTERS CONTROLLER - PIXEL GALLERY
   ========================================================================== */

const FilterManager = (() => {
    let filterButtons = [];
    let onFilterCallback = null;

    /**
     * Initialize category button triggers
     * @param {Function} callback - Callback function run when filter changes
     */
    function init(callback) {
        filterButtons = document.querySelectorAll('.filter-btn');
        onFilterCallback = callback;

        filterButtons.forEach(button => {
            button.addEventListener('click', (e) => {
                const clickedBtn = e.currentTarget;
                
                // If already active, do nothing
                if (clickedBtn.classList.contains('active')) return;

                // Update active state
                filterButtons.forEach(btn => btn.classList.remove('active'));
                clickedBtn.classList.add('active');

                // Add active glow effect
                clickedBtn.classList.add('glow-effect');
                setTimeout(() => {
                    clickedBtn.classList.remove('glow-effect');
                }, 400);

                // Scroll filter button into view on mobile horizontally
                scrollButtonIntoView(clickedBtn);

                const category = clickedBtn.getAttribute('data-category').toLowerCase();
                
                if (onFilterCallback) {
                    onFilterCallback(category);
                }
            });
        });
    }

    /**
     * Scroll the clicked button into view inside a horizontally scrolling layout
     * @param {HTMLElement} btn 
     */
    function scrollButtonIntoView(btn) {
        const container = document.querySelector('.filters-container');
        if (!container) return;

        const containerWidth = container.clientWidth;
        const btnLeft = btn.offsetLeft;
        const btnWidth = btn.clientWidth;

        container.scrollTo({
            left: btnLeft - (containerWidth / 2) + (btnWidth / 2),
            behavior: 'smooth'
        });
    }

    /**
     * Resets the active filter button state to 'All'
     */
    function resetFilter() {
        filterButtons.forEach(btn => {
            if (btn.getAttribute('data-category') === 'all') {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }

    return {
        init,
        resetFilter
    };
})();
