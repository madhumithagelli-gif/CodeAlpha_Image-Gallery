/* ==========================================================================
   SCROLL EFFECTS MANAGER - PIXEL GALLERY
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    const navbar = document.querySelector('.navbar');
    const scrollToTopBtn = document.querySelector('.scroll-to-top');
    const revealElements = document.querySelectorAll('.reveal');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    // 1. Shrink Navbar & Toggle Scroll-To-Top Button on Scroll
    window.addEventListener('scroll', () => {
        const scrollPos = window.scrollY;

        // Shrink navbar
        if (scrollPos > 50) {
            navbar.classList.add('navbar-scrolled');
        } else {
            navbar.classList.remove('navbar-scrolled');
        }

        // Show scroll-to-top button
        if (scrollToTopBtn) {
            if (scrollPos > 500) {
                scrollToTopBtn.classList.add('active');
            } else {
                scrollToTopBtn.classList.remove('active');
            }
        }
    });

    // 2. Scroll-to-Top Click Handler
    if (scrollToTopBtn) {
        scrollToTopBtn.addEventListener('click', () => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        });
    }

    // 3. Highlight Current Section in Navbar (Scroll Spy)
    const scrollSpyObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${id}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, {
        root: null, // viewport
        rootMargin: '-50% 0px -50% 0px' // triggers when section occupies center of viewport
    });

    sections.forEach(section => scrollSpyObserver.observe(section));

    // 4. Reveal Elements on Scroll
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                // Stop observing once revealed to maintain state
                observer.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        rootMargin: '0px 0px -100px 0px', // trigger slightly before entering viewport
        threshold: 0.1
    });

    revealElements.forEach(el => revealObserver.observe(el));
});
