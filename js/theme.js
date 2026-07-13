/* ==========================================================================
   THEME MANAGER - PIXEL GALLERY
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const themeToggleBtn = document.querySelector('.theme-toggle-btn');
    if (!themeToggleBtn) return;

    // Check cached theme preference or system preference
    const cachedTheme = localStorage.getItem('theme');
    const systemPrefersLight = window.matchMedia('(prefers-color-scheme: light)').matches;
    
    // Determine initial theme
    let currentTheme = 'dark'; // default
    if (cachedTheme === 'light' || (!cachedTheme && systemPrefersLight)) {
        currentTheme = 'light';
    }

    // Apply initial theme
    applyTheme(currentTheme);

    // Click handler for theme toggle button
    themeToggleBtn.addEventListener('click', () => {
        // Toggle theme
        const newTheme = document.documentElement.classList.contains('light-theme') ? 'dark' : 'light';
        
        // Temporarily disable transitions during theme change to prevent flashing visual glitches
        document.body.classList.add('preload');
        
        applyTheme(newTheme);
        localStorage.setItem('theme', newTheme);
        
        // Re-enable transitions
        setTimeout(() => {
            document.body.classList.remove('preload');
        }, 100);
    });

    /**
     * Applies the specified theme to the HTML tag and updates accessibility attributes
     * @param {string} theme - Theme name ('light' or 'dark')
     */
    function applyTheme(theme) {
        if (theme === 'light') {
            document.documentElement.classList.add('light-theme');
            themeToggleBtn.setAttribute('aria-label', 'Switch to Dark Theme');
        } else {
            document.documentElement.classList.remove('light-theme');
            themeToggleBtn.setAttribute('aria-label', 'Switch to Light Theme');
        }
        
        // Dispatch a custom event to notify other modules if they need to update color-dependent components (e.g. canvas particles)
        window.dispatchEvent(new CustomEvent('themechanged', { detail: { theme } }));
    }
});
