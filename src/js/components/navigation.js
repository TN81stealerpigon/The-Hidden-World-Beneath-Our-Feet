/* ============================================
   NAVIGATION — Scroll, mobile, smooth scroll
   ============================================ */

(function () {
  'use strict';

  window.Mycelium = window.Mycelium || {};

  /** Threshold for adding scrolled class */
  var SCROLL_THRESHOLD = 50;

  /**
   * Navigation — Handles nav scroll behavior, mobile menu,
   * smooth scroll, and active link highlighting
   */
  function Navigation() {
    this.nav = document.querySelector('.nav, nav, [role="navigation"]');
    this.burger = document.querySelector('.burger, .nav__burger, [data-burger]');
    this.mobileMenu = document.querySelector('.nav__menu, .mobile-menu, [data-mobile-menu]');
    this.links = document.querySelectorAll('.nav a[href^="#"], .nav__menu a[href^="#"]');
    this.navHeight = 0;
    this._lastScrollY = 0;
    this._ticking = false;

    if (!this.nav) return;

    this._init();
  }

  Navigation.prototype = {
    _init: function () {
      this._calcNavHeight();
      this._bindScroll();
      this._bindBurger();
      this._bindAnchorLinks();
      this._initActiveHighlighting();
    },

    /* ------------------------------------------
       Nav height calculation
       ------------------------------------------ */

    _calcNavHeight: function () {
      this.navHeight = this.nav.offsetHeight || 80;
    },

    /* ------------------------------------------
       Scroll handling
       ------------------------------------------ */

    _bindScroll: function () {
      var self = this;

      window.addEventListener('scroll', function () {
        self._lastScrollY = window.scrollY || window.pageYOffset;

        if (!self._ticking) {
          requestAnimationFrame(function () {
            self._onScroll(self._lastScrollY);
            self._ticking = false;
          });
          self._ticking = true;
        }
      }, { passive: true });
    },

    _onScroll: function (scrollY) {
      // Toggle scrolled class
      if (scrollY > SCROLL_THRESHOLD) {
        this.nav.classList.add('scrolled');
        if (Mycelium.State) Mycelium.State.set('navScrolled', true);
      } else {
        this.nav.classList.remove('scrolled');
        if (Mycelium.State) Mycelium.State.set('navScrolled', false);
      }

      if (Mycelium.State) {
        Mycelium.State.set('scrollY', scrollY);
      }
    },

    /* ------------------------------------------
       Mobile burger toggle
       ------------------------------------------ */

    _bindBurger: function () {
      var self = this;

      if (!this.burger) return;

      this.burger.addEventListener('click', function (e) {
        e.preventDefault();
        self._toggleMenu();
      });
    },

    _toggleMenu: function () {
      var isActive = this.burger.classList.contains('active');

      if (isActive) {
        this._closeMenu();
      } else {
        this._openMenu();
      }
    },

    _openMenu: function () {
      this.burger.classList.add('active');
      if (this.mobileMenu) {
        this.mobileMenu.classList.add('active');
      }
      document.body.style.overflow = 'hidden';
    },

    _closeMenu: function () {
      this.burger.classList.remove('active');
      if (this.mobileMenu) {
        this.mobileMenu.classList.remove('active');
      }
      document.body.style.overflow = '';
    },

    /* ------------------------------------------
       Smooth scroll for anchor links
       ------------------------------------------ */

    _bindAnchorLinks: function () {
      var self = this;

      for (var i = 0; i < this.links.length; i++) {
        (function (link) {
          link.addEventListener('click', function (e) {
            var href = link.getAttribute('href');
            if (!href || href.charAt(0) !== '#') return;

            var target = document.querySelector(href);
            if (!target) return;

            e.preventDefault();

            // Close mobile menu if open
            self._closeMenu();

            // Recalculate nav height (may have changed after menu close)
            self._calcNavHeight();

            var targetTop = target.getBoundingClientRect().top + window.pageYOffset - self.navHeight - 20;

            window.scrollTo({
              top: targetTop,
              behavior: 'smooth'
            });

            // Update URL hash without jump
            if (history.pushState) {
              history.pushState(null, null, href);
            }
          });
        })(this.links[i]);
      }
    },

    /* ------------------------------------------
       Active link highlighting (IntersectionObserver)
       ------------------------------------------ */

    _initActiveHighlighting: function () {
      var self = this;

      // Gather all sections that correspond to nav links
      var sections = [];
      for (var i = 0; i < this.links.length; i++) {
        var href = this.links[i].getAttribute('href');
        if (href && href.charAt(0) === '#') {
          var section = document.querySelector(href);
          if (section) sections.push({ el: section, link: this.links[i] });
        }
      }

      if (sections.length === 0 || !window.IntersectionObserver) return;

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            // Remove active from all nav links
            for (var j = 0; j < self.links.length; j++) {
              self.links[j].classList.remove('active');
            }
            // Find matching link and activate
            for (var k = 0; k < sections.length; k++) {
              if (sections[k].el === entry.target) {
                sections[k].link.classList.add('active');
                break;
              }
            }
          }
        });
      }, {
        threshold: 0.3,
        rootMargin: '-' + (this.navHeight + 10) + 'px 0px -40% 0px'
      });

      for (var j = 0; j < sections.length; j++) {
        observer.observe(sections[j].el);
      }
    },

    /* ------------------------------------------
       Public API
       ------------------------------------------ */

    destroy: function () {
      this._closeMenu();
    }
  };

  Mycelium.Navigation = Navigation;
})();
