/* ============================================
   APP — Main application bootstrap
   ============================================ */

(function () {
  'use strict';

  window.Mycelium = window.Mycelium || {};

  /**
   * Main app initialization — called on DOMContentLoaded
   */
  function init() {
    // ---- 1. Device detection ----
    if (Mycelium.Device) {
      Mycelium.Device.init();
    }

    // ---- 2. Animation engine ----
    if (Mycelium.AnimationEngine) {
      Mycelium.AnimationEngine.init();
      Mycelium.AnimationEngine.start();
    }

    // ---- 3. Spore particle system ----
    if (Mycelium.SporeSystem) {
      var sporeSystem = new Mycelium.SporeSystem('heroParticles');
      sporeSystem.start();
    }

    // ---- 4. Custom cursor ----
    if (Mycelium.CustomCursor) {
      new Mycelium.CustomCursor();
    }

    // ---- 5. Navigation ----
    if (Mycelium.Navigation) {
      new Mycelium.Navigation();
    }

    // ---- 6. Scroll reveal ----
    if (Mycelium.ScrollReveal) {
      new Mycelium.ScrollReveal();
    }

    // ---- 7. Gallery effects ----
    if (Mycelium.Gallery) {
      new Mycelium.Gallery();
    }

    // ---- 8. Counter animator ----
    if (Mycelium.CounterAnimator) {
      new Mycelium.CounterAnimator();
    }

    // ---- Grain overlay ----
    _addGrainOverlay();

    // ---- Hero image loader ----
    _handleHeroImageLoad();

    // ---- Back to top button ----
    _initBackToTop();

    console.log('%c🍄 Mycelium initialized', 'color: #00F0FF; font-weight: bold; font-size: 14px;');
  }

  /* ------------------------------------------
     Grain overlay — SVG noise texture
     ------------------------------------------ */

  function _addGrainOverlay() {
    // Use existing grain overlay from HTML, or create if missing
    var overlay = document.querySelector('.grain-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'grain-overlay';
      overlay.setAttribute('aria-hidden', 'true');
      document.body.appendChild(overlay);
    }

    // Inject SVG noise filter into the overlay
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">' +
      '<filter id="grain">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch"/>' +
      '<feColorMatrix type="saturate" values="0"/>' +
      '</filter>' +
      '<rect width="100%" height="100%" filter="url(#grain)" opacity="0.04"/>' +
      '</svg>';

    overlay.innerHTML = svg;
  }

  /* ------------------------------------------
     Hero background image load handler
     ------------------------------------------ */

  function _handleHeroImageLoad() {
    var hero = document.querySelector('.hero, .hero-section, [data-hero]');
    if (!hero) return;

    // Check for background image in CSS
    var bgImage = window.getComputedStyle(hero).backgroundImage;
    if (bgImage && bgImage !== 'none') {
      // Extract URL from CSS background-image
      var urlMatch = bgImage.match(/url\(["']?(.+?)["']?\)/);
      if (urlMatch && urlMatch[1]) {
        var img = new Image();
        img.onload = function () {
          hero.classList.add('loaded');
        };
        img.onerror = function () {
          // Still add loaded class so content is visible
          hero.classList.add('loaded');
        };
        img.src = urlMatch[1];
      } else {
        hero.classList.add('loaded');
      }
    } else {
      // No background image — mark as loaded immediately
      hero.classList.add('loaded');
    }

    // Also handle <img> elements inside the hero
    var heroImages = hero.querySelectorAll('img');
    for (var i = 0; i < heroImages.length; i++) {
      (function (imgEl) {
        if (imgEl.complete) {
          hero.classList.add('loaded');
        } else {
          imgEl.addEventListener('load', function () {
            hero.classList.add('loaded');
          });
          imgEl.addEventListener('error', function () {
            hero.classList.add('loaded');
          });
        }
      })(heroImages[i]);
    }
  }

  /* ------------------------------------------
     Back to top button
     ------------------------------------------ */

  function _initBackToTop() {
    var btn = document.createElement('button');
    btn.className = 'back-to-top';
    btn.setAttribute('aria-label', 'Back to top');
    btn.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">' +
      '<path d="M10 16V4M10 4L4 10M10 4L16 10" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>';

    btn.style.cssText =
      'position:fixed;bottom:30px;right:30px;z-index:100;width:48px;height:48px;' +
      'border-radius:50%;border:1px solid rgba(0,240,255,0.3);background:rgba(10,10,30,0.85);' +
      'color:#00F0FF;cursor:pointer;display:flex;align-items:center;justify-content:center;' +
      'opacity:0;pointer-events:none;transition:opacity 0.3s ease, transform 0.3s ease;' +
      'backdrop-filter:blur(8px);';

    document.body.appendChild(btn);

    var showThreshold = 600;
    var ticking = false;

    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(function () {
          var scrollY = window.scrollY || window.pageYOffset;
          if (scrollY > showThreshold) {
            btn.style.opacity = '1';
            btn.style.pointerEvents = 'auto';
          } else {
            btn.style.opacity = '0';
            btn.style.pointerEvents = 'none';
          }
          ticking = false;
        });
        ticking = true;
      }
    }, { passive: true });

    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ------------------------------------------
     Start the app
     ------------------------------------------ */

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // DOM already ready (script loaded async or deferred)
    init();
  }
})();
