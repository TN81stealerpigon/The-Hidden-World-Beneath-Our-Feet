/* ============================================
   DEVICE — Device detection utilities
   ============================================ */

(function () {
  'use strict';

  window.Mycelium = window.Mycelium || {};

  /**
   * Device detection and screen information
   * Automatically updates Mycelium.State on resize
   */
  var Device = {
    _mobileBreakpoint: 768,
    _tabletBreakpoint: 1024,
    _resizeTimer: null,

    /**
     * Is the viewport mobile-sized (< 768px)?
     * @returns {boolean}
     */
    isMobile: function () {
      return window.innerWidth < this._mobileBreakpoint;
    },

    /**
     * Is the viewport tablet-sized (768–1024px)?
     * @returns {boolean}
     */
    isTablet: function () {
      return window.innerWidth >= this._mobileBreakpoint &&
             window.innerWidth < this._tabletBreakpoint;
    },

    /**
     * Is the viewport desktop-sized (>= 1024px)?
     * @returns {boolean}
     */
    isDesktop: function () {
      return window.innerWidth >= this._tabletBreakpoint;
    },

    /**
     * Does the user prefer reduced motion?
     * @returns {boolean}
     */
    isReducedMotion: function () {
      if (window.matchMedia) {
        return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }
      return false;
    },

    /**
     * Get current screen size category and dimensions
     * @returns {{ width: number, height: number, type: string }}
     */
    getScreenSize: function () {
      var w = window.innerWidth;
      var h = window.innerHeight;
      var type;

      if (w < this._mobileBreakpoint) {
        type = 'mobile';
      } else if (w < this._tabletBreakpoint) {
        type = 'tablet';
      } else {
        type = 'desktop';
      }

      return { width: w, height: h, type: type };
    },

    /**
     * Update Mycelium.State with current device info
     */
    _syncState: function () {
      if (!Mycelium.State) return;

      Mycelium.State.set('isMobile', this.isMobile());
      Mycelium.State.set('isReducedMotion', this.isReducedMotion());
    },

    /**
     * Initialize — sync state and listen for changes
     */
    init: function () {
      var self = this;

      // Initial sync
      this._syncState();

      // Resize listener with debounce
      window.addEventListener('resize', function () {
        clearTimeout(self._resizeTimer);
        self._resizeTimer = setTimeout(function () {
          self._syncState();
        }, 150);
      }, { passive: true });

      // Listen for reduced motion changes
      if (window.matchMedia) {
        var mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mq.addEventListener) {
          mq.addEventListener('change', function () {
            self._syncState();
          });
        } else if (mq.addListener) {
          // Safari < 14 fallback
          mq.addListener(function () {
            self._syncState();
          });
        }
      }
    }
  };

  Mycelium.Device = Device;
})();
