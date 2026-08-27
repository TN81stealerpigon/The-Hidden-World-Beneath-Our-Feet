/* ============================================
   CUSTOM CURSOR — Dot, ring, and trail effect
   ============================================ */

(function () {
  'use strict';

  window.Mycelium = window.Mycelium || {};

  var HOVER_SELECTORS = 'a, button, [data-magnetic], .gallery__item, input, textarea, select';

  function CustomCursor() {
    if (window.innerWidth < 480) return;

    this.dotEl = document.getElementById('cursorDot');
    this.ringEl = document.getElementById('cursorRing');

    if (!this.dotEl || !this.ringEl) {
      console.warn('[Cursor] cursorDot or cursorRing element not found');
      return;
    }

    this.mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    this.dotPos = { x: this.mouse.x, y: this.mouse.y };
    this.ringPos = { x: this.mouse.x, y: this.mouse.y };
    this.isHovering = false;
    this.isClicking = false;
    this._running = true;

    this._createTrail();
    this._bind();

    // Hide default cursor globally
    document.body.classList.add('has-custom-cursor');

    // Activate cursor visibility
    this.dotEl.classList.add('is-active');
    this.ringEl.classList.add('is-active');

    this._loop();
  }

  CustomCursor.prototype = {

    _createTrail: function () {
      this.trailContainer = document.createElement('div');
      this.trailContainer.setAttribute('aria-hidden', 'true');
      this.trailContainer.style.cssText = 'position:fixed;top:0;left:0;pointer-events:none;z-index:99998;';

      this.trailDots = [];
      this.trail = [];
      for (var i = 0; i < 6; i++) {
        var el = document.createElement('div');
        var size = Math.max(2, 6 - i);
        el.style.cssText =
          'position:fixed;width:' + size + 'px;height:' + size + 'px;' +
          'background:#00F0FF;border-radius:50%;pointer-events:none;' +
          'opacity:' + (0.5 - i * 0.07) + ';z-index:99998;' +
          'transform:translate(-100px,-100px);';
        this.trailContainer.appendChild(el);
        this.trailDots.push(el);
        this.trail.push({ x: this.mouse.x, y: this.mouse.y });
      }
      document.body.appendChild(this.trailContainer);
    },

    _bind: function () {
      var self = this;

      document.addEventListener('mousemove', function (e) {
        self.mouse.x = e.clientX;
        self.mouse.y = e.clientY;
      }, { passive: true });

      document.addEventListener('mousedown', function () { self.isClicking = true; }, { passive: true });
      document.addEventListener('mouseup', function () { self.isClicking = false; }, { passive: true });

      document.addEventListener('mouseover', function (e) {
        if (e.target.closest && e.target.closest(HOVER_SELECTORS)) {
          self.isHovering = true;
        }
      }, { passive: true });

      document.addEventListener('mouseout', function (e) {
        if (e.target.closest && e.target.closest(HOVER_SELECTORS)) {
          self.isHovering = false;
        }
      }, { passive: true });
    },

    _lerp: function (a, b, t) {
      return a + (b - a) * t;
    },

    _loop: function () {
      if (!this._running) return;
      var self = this;
      requestAnimationFrame(function () { self._loop(); });

      // Lerp positions
      this.dotPos.x = this._lerp(this.dotPos.x, this.mouse.x, 0.3);
      this.dotPos.y = this._lerp(this.dotPos.y, this.mouse.y, 0.3);
      var rs = this.isHovering ? 0.14 : 0.09;
      this.ringPos.x = this._lerp(this.ringPos.x, this.mouse.x, rs);
      this.ringPos.y = this._lerp(this.ringPos.y, this.mouse.y, rs);

      // Trail
      if (this.trail.length) {
        this.trail[0].x = this._lerp(this.trail[0].x, this.mouse.x, 0.18);
        this.trail[0].y = this._lerp(this.trail[0].y, this.mouse.y, 0.18);
        for (var i = 1; i < this.trail.length; i++) {
          this.trail[i].x = this._lerp(this.trail[i].x, this.trail[i - 1].x, 0.18);
          this.trail[i].y = this._lerp(this.trail[i].y, this.trail[i - 1].y, 0.18);
        }
      }

      // Apply positions
      var ds = this.isClicking ? 0.5 : 1;
      var rs2 = this.isClicking ? 0.6 : 1;
      var ringW = this.isHovering ? 72 : 44;

      this.dotEl.style.transform = 'translate(' + (this.dotPos.x - 5) + 'px,' + (this.dotPos.y - 5) + 'px) scale(' + ds + ')';
      this.ringEl.style.width = ringW + 'px';
      this.ringEl.style.height = ringW + 'px';
      this.ringEl.style.transform = 'translate(' + (this.ringPos.x - ringW / 2) + 'px,' + (this.ringPos.y - ringW / 2) + 'px) scale(' + rs2 + ')';

      if (this.isHovering) {
        this.ringEl.classList.add('cursor-ring--hover');
      } else {
        this.ringEl.classList.remove('cursor-ring--hover');
      }

      // Trail dots
      for (var j = 0; j < this.trailDots.length; j++) {
        var half = Math.max(1, 3 - j * 0.4);
        this.trailDots[j].style.transform = 'translate(' + (this.trail[j].x - half) + 'px,' + (this.trail[j].y - half) + 'px)';
      }
    },

    destroy: function () {
      this._running = false;
      document.body.classList.remove('has-custom-cursor');
      if (this.dotEl) this.dotEl.classList.remove('is-active');
      if (this.ringEl) this.ringEl.classList.remove('is-active');
      if (this.trailContainer && this.trailContainer.parentNode) {
        this.trailContainer.parentNode.removeChild(this.trailContainer);
      }
    }
  };

  Mycelium.CustomCursor = CustomCursor;
})();
