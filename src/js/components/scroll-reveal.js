/* ============================================
   SCROLL REVEAL — Triggered animations on scroll
   ============================================ */

(function () {
  'use strict';

  window.Mycelium = window.Mycelium || {};

  /**
   * ScrollReveal — IntersectionObserver-based reveal animations,
   * parallax, counter animation, and scroll progress bar
   */
  function ScrollReveal() {
    this._reducedMotion = false;
    this._init();
  }

  ScrollReveal.prototype = {
    _init: function () {
      // Check reduced motion
      if (window.matchMedia) {
        this._reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }

      this._initRevealElements();
      this._initStagger();
      this._initParallax();
      this._initCounters();
      this._initScrollProgress();
    },

    /* ------------------------------------------
       Basic reveal on [data-reveal]
       ------------------------------------------ */

    _initRevealElements: function () {
      var elements = document.querySelectorAll('[data-reveal]');
      if (!elements || elements.length === 0) return;

      if (this._reducedMotion) {
        // Show all immediately
        for (var i = 0; i < elements.length; i++) {
          elements[i].classList.add('active');
        }
        return;
      }

      var self = this;
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target);
          }
        });
      }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
      });

      for (var i = 0; i < elements.length; i++) {
        observer.observe(elements[i]);
      }
    },

    /* ------------------------------------------
       Staggered children reveal
       ------------------------------------------ */

    _initStagger: function () {
      var parents = document.querySelectorAll('[data-reveal-stagger]');
      if (!parents || parents.length === 0) return;

      if (this._reducedMotion) {
        for (var i = 0; i < parents.length; i++) {
          parents[i].classList.add('active');
          var kids = parents[i].querySelectorAll('[data-reveal-child]');
          for (var k = 0; k < kids.length; k++) {
            kids[k].classList.add('active');
          }
        }
        return;
      }

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var parent = entry.target;
            parent.classList.add('active');

            var children = parent.querySelectorAll('[data-reveal-child]');
            for (var c = 0; c < children.length; c++) {
              (function (child, delay) {
                setTimeout(function () {
                  child.classList.add('active');
                }, delay);
              })(children[c], c * 120); // 120ms stagger
            }

            observer.unobserve(parent);
          }
        });
      }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
      });

      for (var i = 0; i < parents.length; i++) {
        observer.observe(parents[i]);
      }
    },

    /* ------------------------------------------
       Parallax on .parallax-section__bg
       ------------------------------------------ */

    _initParallax: function () {
      if (this._reducedMotion) return;

      var elements = document.querySelectorAll('.parallax-section__bg');
      if (!elements || elements.length === 0) return;

      var self = this;
      var ticking = false;

      function updateParallax() {
        var scrollY = window.scrollY || window.pageYOffset;

        for (var i = 0; i < elements.length; i++) {
          var el = elements[i];
          var rect = el.parentElement.getBoundingClientRect();
          var parentTop = rect.top + scrollY;
          var offset = (scrollY - parentTop) * 0.15; // 15% speed

          el.style.transform = 'translateY(' + offset + 'px)';
        }

        ticking = false;
      }

      window.addEventListener('scroll', function () {
        if (!ticking) {
          requestAnimationFrame(updateParallax);
          ticking = true;
        }
      }, { passive: true });
    },

    /* ------------------------------------------
       Counter animation for [data-count]
       (also handled by CounterAnimator, but this
        provides a fallback if counters.js isn't loaded)
       ------------------------------------------ */

    _initCounters: function () {
      // Only run if Mycelium.CounterAnimator is not available
      if (Mycelium.CounterAnimator) return;

      var elements = document.querySelectorAll('[data-count]');
      if (!elements || elements.length === 0) return;

      var self = this;

      function easeOutQuart(t) {
        return 1 - Math.pow(1 - t, 4);
      }

      function formatNumber(num) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      }

      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var el = entry.target;
            var target = parseInt(el.getAttribute('data-count'), 10);
            if (isNaN(target)) return;

            if (self._reducedMotion) {
              el.textContent = formatNumber(target);
              observer.unobserve(el);
              return;
            }

            var duration = 2000;
            var startTime = null;

            function step(timestamp) {
              if (!startTime) startTime = timestamp;
              var progress = Math.min((timestamp - startTime) / duration, 1);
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
            observer.unobserve(el);
          }
        });
      }, {
        threshold: 0.5
      });

      for (var i = 0; i < elements.length; i++) {
        observer.observe(elements[i]);
      }
    },

    /* ------------------------------------------
       Scroll progress bar
       ------------------------------------------ */

    _initScrollProgress: function () {
      // Create the progress bar element
      var bar = document.createElement('div');
      bar.className = 'scroll-progress';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);

      var ticking = false;

      function updateProgress() {
        var scrollTop = window.scrollY || window.pageYOffset;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        bar.style.width = progress + '%';
        ticking = false;
      }

      window.addEventListener('scroll', function () {
        if (!ticking) {
          requestAnimationFrame(updateProgress);
          ticking = true;
        }
      }, { passive: true });

      // Initial update
      updateProgress();
    }
  };

  Mycelium.ScrollReveal = ScrollReveal;
})();
