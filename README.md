# 🚀 Pixel Gallery — Premium Photography Platform

Pixel Gallery is a world-class, portfolio-grade photography website designed with a strong focus on high-end aesthetics, fluid micro-interactions, responsive architecture, and semantic accessibility. Inspired by the clean and premium design languages of Apple, Unsplash, Pinterest, and Behance.

---

## 🎨 Key Features

- **Pinterest-Style Masonry Grid**: Fluid card layout with multi-column responsiveness (5 columns on desktop, 4 on laptop, 2 on tablet, and 1 on mobile).
- **Glassmorphic UI Elements**: Soft lighting overlays, frosted glass headers, and blurred backdrop filters creating depth and sophistication.
- **Dynamic Stats Counter**: View count trackers, like meters, total images, categories, and downloads that automatically count up when scrolled into view.
- **Instant Client-Side Search**: Multi-property search query parser matching titles, categories, descriptions, and tags with zero page reloads.
- **Smooth Category Filters**: Interactive button row to filter photos instantly with custom scale-up and glowing keyframe animations.
- **Professional Fullscreen Lightbox**:
  - Next, Previous, and Close controls.
  - Interactive click-to-zoom and drag-to-pan.
  - LocalStorage favorites toggling with pop animations.
  - Mobile touch swipe navigation.
  - Keyboard shortcuts (`Esc` to close, `Left` / `Right` to cycle).
- **Web Share Integration**: Integrates the native Web Share API with a clipboard-copy fallback for unsupported browsers.
- **CORS-Safe Downloads**: Uses blob extraction to download files locally under custom sanitized filenames.
- **Dynamic Theme Switcher**: Modern theme toggle switching between default dark theme and a curated light theme, caching preferences in `localStorage`.
- **Skeleton Shimmer Loading**: Elegant skeleton placeholder cards simulating image layouts before fading in loaded photography assets.

---

## 📁 Folder Structure

```text
pixel-gallery/
│── index.html
│── css/
│     │── variables.css     # Design tokens and theme colors
│     │── reset.css         # Typography and normalize reset
│     │── navbar.css        # Glassmorphic header and mobile menu
│     │── hero.css          # Animated hero header and stats grid
│     │── gallery.css       # Columns masonry layout and overlay cards
│     │── lightbox.css      # Fullscreen dialog, controls and drawers
│     │── footer.css        # Interactive footer navigation
│     │── animations.css    # Custom keyframes and reveal classes
│     │── responsive.css    # Viewport boundaries and column mappings
│     │── style.css         # Master import stylesheet
│── js/
│     │── data.js           # Photo database and tag metadata
│     │── gallery.js        # Card renderer and skeleton simulations
│     │── search.js         # Input handlers and search debounce
│     │── filter.js         # Category selector and mobile scrolling
│     │── lightbox.js       # Swiping, zooming, sharing and downloads
│     │── favorites.js      # LocalStorage favorited cache
│     │── theme.js          # Theme overrides and persistent cache
│     │── scroll.js         # Scroll spy and element reveal observers
│     │── app.js            # Coordinator and statistics counters
│── assets/
│     │── images/
│            │── nature/     # Local photography assets
│            │── city/
│            │── animals/
│            │── food/
│            │── travel/
│     │── icons/
│     │── logo/
│── README.md
```

---

## 🛠 Tech Stack

- **Markup**: Semantic HTML5 structure with custom inline SVG sprites.
- **Styling**: Vanilla CSS3 using custom properties (Variables), Flexbox, CSS Grid, Multi-columns, and Backdrop Filter.
- **Logic**: Modular Vanilla JavaScript (ES6+), using modern web APIs:
  - `IntersectionObserver` (Scroll reveals & statistics counters).
  - `LocalStorage` (Persistent themes, favorites, and download metrics).
  - `Web Share API` (Native device sharing).
  - `PointerEvents` and `TouchEvents` (Pan drag and touch swipe gestures).

---

## 🚀 Installation & Local Execution

1. Clone or copy the `pixel-gallery` directory.
2. Open the directory in your code editor.
3. Serve the folder using a local web server (e.g. VS Code Live Server, Python HTTP server, or Node `http-server`):
   ```bash
   # Python
   python -m http.server 8000
   
   # Node
   npx http-server .
   ```
4. Open your browser and navigate to `http://localhost:8000`.

---

## 💎 Future Enhancements

- **EXIF Metadata Reader**: Parse and show camera focal length, aperture, shutter speed, and ISO inside the details drawer.
- **Exhaustive Keyboard Accessibility**: Complete keyboard navigation loop through gallery grid items.
- **Focal Point Panning**: Allow users to drag zoomed images on mobile devices using pinch gestures.

---

## 📄 License

This project is licensed under the MIT License. Feel free to use it in your personal portfolio showcases.
