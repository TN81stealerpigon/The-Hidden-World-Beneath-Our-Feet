/* ============================================
   GALLERY — Hover glow and mouse-tracking effects
   ============================================ */

(function () {
  'use strict';

  window.Mycelium = window.Mycelium || {};

  /**
   * Gallery — Adds dynamic glow effects that follow the mouse
   * on each .gallery-item element
   */
  function Gallery() {
    this.items = document.querySelectorAll('.gallery__item');
    if (!this.items || this.items.length === 0) return;

    this._bindEvents();
  }

  Gallery.prototype = {
    _bindEvents: function () {
      var self = this;

      for (var i = 0; i < this.items.length; i++) {
        (function (item) {
          item.addEventListener('mousemove', function (e) {
            self._onMouseMove(item, e);
          }, { passive: true });

          item.addEventListener('mouseleave', function () {
            self._onMouseLeave(item);
          }, { passive: true });
        })(this.items[i]);
      }
    },

    /**
     * Track mouse position relative to item and set CSS custom properties
     * @param {HTMLElement} item
     * @param {MouseEvent} e
     */
    _onMouseMove: function (item, e) {
      var rect = item.getBoundingClientRect();
      var x = e.clientX - rect.left;
      var y = e.clientY - rect.top;

      // Normalised position (0-1 range)
      var xNorm = x / rect.width;
      var yNorm = y / rect.height;

      // Set CSS custom properties for CSS-driven glow
      item.style.setProperty('--mouse-x', x + 'px');
      item.style.setProperty('--mouse-y', y + 'px');
      item.style.setProperty('--mouse-x-norm', xNorm);
      item.style.setProperty('--mouse-y-norm', yNorm);

      // Apply radial gradient glow via background-image
      item.style.backgroundImage =
        'radial-gradient(circle 180px at ' + x + 'px ' + y + 'px, ' +
        'rgba(0, 240, 255, 0.12), transparent 70%)';
    },

    /**
     * Reset glow when mouse leaves the item
     * @param {HTMLElement} item
     */
    _onMouseLeave: function (item) {
      item.style.removeProperty('--mouse-x');
      item.style.removeProperty('--mouse-y');
      item.style.removeProperty('--mouse-x-norm');
      item.style.removeProperty('--mouse-y-norm');
      item.style.backgroundImage = '';
    },

    destroy: function () {
      for (var i = 0; i < this.items.length; i++) {
        this._onMouseLeave(this.items[i]);
      }
    }
  };

  Mycelium.Gallery = Gallery;
})();
