/* ==========================================================================
   INSTANT SEARCH CONTROLLER - PIXEL GALLERY
   ========================================================================== */

const SearchManager = (() => {
    let searchInput = null;
    let clearBtn = null;
    let onSearchCallback = null;

    /**
     * Initialize search triggers
     * @param {Function} callback - Callback function run when query changes
     */
    function init(callback) {
        searchInput = document.querySelector('.search-input');
        clearBtn = document.querySelector('.search-clear-btn');
        onSearchCallback = callback;

        if (!searchInput) return;

        // Listen for input keystrokes
        searchInput.addEventListener('input', debounce((e) => {
            const query = e.target.value.trim().toLowerCase();
            toggleClearButton(query);
            
            if (onSearchCallback) {
                onSearchCallback(query);
            }
        }, 150));

        // Click clear button behavior
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                searchInput.value = '';
                toggleClearButton('');
                searchInput.focus();
                
                if (onSearchCallback) {
                    onSearchCallback('');
                }
            });
        }
    }

    /**
     * Shows or hides the search close 'x' button
     * @param {string} query 
     */
    function toggleClearButton(query) {
        if (clearBtn) {
            clearBtn.style.display = query.length > 0 ? 'flex' : 'none';
        }
    }

    /**
     * Debounce helper to restrict rapid callback execution
     * @param {Function} func 
     * @param {number} delay 
     */
    function debounce(func, delay) {
        let timeoutId;
        return function (...args) {
            if (timeoutId) {
                clearTimeout(timeoutId);
            }
            timeoutId = setTimeout(() => {
                func.apply(this, args);
            }, delay);
        };
    }

    return {
        init
    };
})();
