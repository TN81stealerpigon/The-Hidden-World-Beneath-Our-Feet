/* ============================================
   COUNTERS — Animated number counters
   ============================================ */

(function () {
  'use strict';

  window.Mycelium = window.Mycelium || {};

  /**
   * CounterAnimator — Animates [data-count] elements from 0
   * to their target value using easeOutQuart easing
   */
  function CounterAnimator() {
    this._elements = document.querySelectorAll('[data-count]');
    this._animated = new WeakSet();
    this._reducedMotion = false;

    if (!this._elements || this._elements.length === 0) return;

    if (window.matchMedia) {
      this._reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }

    this._init();
  }

  /* ------------------------------------------
     Easing function
     ------------------------------------------ */

  function easeOutQuart(t) {
    return 1 - Math.pow(1 - t, 4);
  }

  /* ------------------------------------------
     Number formatting with commas
     ------------------------------------------ */

  function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  CounterAnimator.prototype = {
    _init: function () {
      var self = this;

      if (!window.IntersectionObserver) {
        // Fallback: animate all immediately
        this._animateAll();
        return;
      }

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            self._animateElement(entry.target);
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.5
      });

      for (var i = 0; i < this._elements.length; i++) {
        observer.observe(this._elements[i]);
      }
    },

    /**
     * Animate a single counter element
     * @param {HTMLElement} el
     */
    _animateElement: function (el) {
      // Prevent double-animation
      if (this._animated.has(el)) return;
      this._animated.add(el);

      var target = parseInt(el.getAttribute('data-count'), 10);
      if (isNaN(target)) return;

      // Reduced motion: show final value immediately
      if (this._reducedMotion) {
        el.textContent = formatNumber(target);
        return;
      }

      var duration = 2000;
      var startTime = null;

      var self = this;

      function step(timestamp) {
        if (!startTime) startTime = timestamp;

        var elapsed = timestamp - startTime;
        var progress = Math.min(elapsed / duration, 1);
        var eased = easeOutQuart(progress);
        var current = Math.floor(eased * target);

        el.textContent = formatNumber(current);

        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = formatNumber(target);
        }
      }

      requestAnimationFrame(step);
    },

    /**
     * Animate all counters (fallback when no IntersectionObserver)
     */
    _animateAll: function () {
      for (var i = 0; i < this._elements.length; i++) {
        this._animateElement(this._elements[i]);
      }
    },

    destroy: function () {
      this._animated = new WeakSet();
    }
  };

  Mycelium.CounterAnimator = CounterAnimator;
})();
