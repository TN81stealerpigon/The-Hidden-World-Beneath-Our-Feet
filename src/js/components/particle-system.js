/* ============================================
   PARTICLE SYSTEM — Spore-like canvas particles
   ============================================ */

(function () {
  'use strict';

  window.Mycelium = window.Mycelium || {};

  /** Color palette for spore particles */
  var COLORS = {
    cyan: { r: 0, g: 240, b: 255 },      // #00F0FF
    teal: { r: 0, g: 255, b: 200 },      // #00FFC8
    gold: { r: 212, g: 175, b: 55 }      // #D4AF37
  };

  var GOLD_CHANCE = 0.08; // 8% chance for gold particles

  /**
   * SporeSystem — Canvas-based floating particle effect
   * Creates organic, wavy particle movement with connections
   * @param {string} canvasId — ID of the canvas element
   */
  function SporeSystem(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.mouse = { x: -9999, y: -9999 };
    this._isRunning = false;
    this._animFrame = null;
    this._reducedMotion = false;

    this._init();
  }

  SporeSystem.prototype = {
    /* ------------------------------------------
       Initialization
       ------------------------------------------ */

    _init: function () {
      // Check reduced motion preference
      if (Mycelium.Device) {
        this._reducedMotion = Mycelium.Device.isReducedMotion();
      } else if (window.matchMedia) {
        this._reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      }

      this._resize();
      this._createParticles();
      this._bindEvents();
    },

    _bindEvents: function () {
      var self = this;

      // Mouse tracking
      this.canvas.addEventListener('mousemove', function (e) {
        var rect = self.canvas.getBoundingClientRect();
        self.mouse.x = e.clientX - rect.left;
        self.mouse.y = e.clientY - rect.top;
      }, { passive: true });

      this.canvas.addEventListener('mouseleave', function () {
        self.mouse.x = -9999;
        self.mouse.y = -9999;
      }, { passive: true });

      // Resize
      this._resizeHandler = function () {
        self._resize();
        self._createParticles();
      };
      window.addEventListener('resize', this._resizeHandler, { passive: true });
    },

    _resize: function () {
      if (!this.canvas) return;

      var parent = this.canvas.parentElement;
      if (!parent) return;

      var dpr = window.devicePixelRatio || 1;
      var w = parent.clientWidth;
      var h = parent.clientHeight;

      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';

      this.ctx.scale(dpr, dpr);

      this.width = w;
      this.height = h;
    },

    /* ------------------------------------------
       Particle creation
       ------------------------------------------ */

    _getMaxParticles: function () {
      var area = this.width * this.height;
      var max = Math.floor(area / 8000);
      return Math.min(max, 60);
    },

    _createParticle: function () {
      // Pick color type
      var colorKey;
      var rand = Math.random();
      if (rand < GOLD_CHANCE) {
        colorKey = 'gold';
      } else {
        colorKey = Math.random() < 0.5 ? 'cyan' : 'teal';
      }

      var color = COLORS[colorKey];

      return {
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        size: 1 + Math.random() * 3, // 1-4px
        baseSize: 0, // set after calculation
        opacity: 0.1 + Math.random() * 0.5, // 0.1-0.6
        color: color,
        colorKey: colorKey,
        speedX: (Math.random() - 0.5) * 0.4,
        speedY: (Math.random() - 0.5) * 0.3 - 0.1, // slight upward bias
        // Wavy movement parameters
        angleX: Math.random() * Math.PI * 2,
        angleY: Math.random() * Math.PI * 2,
        wobbleSpeedX: 0.01 + Math.random() * 0.02,
        wobbleSpeedY: 0.008 + Math.random() * 0.015,
        wobbleAmplitudeX: 15 + Math.random() * 25,
        wobbleAmplitudeY: 10 + Math.random() * 20,
        // Pulse
        pulseSpeed: 0.02 + Math.random() * 0.03,
        pulsePhase: Math.random() * Math.PI * 2,
        pulseAmount: 0.3 + Math.random() * 0.4
      };
    },

    _createParticles: function () {
      this.particles = [];
      var max = this._getMaxParticles();
      for (var i = 0; i < max; i++) {
        var p = this._createParticle();
        p.baseSize = p.size;
        this.particles.push(p);
      }
    },

    /* ------------------------------------------
       Update & draw
       ------------------------------------------ */

    _updateParticle: function (p, dt) {
      // Wavy organic movement
      p.angleX += p.wobbleSpeedX * dt * 60;
      p.angleY += p.wobbleSpeedY * dt * 60;

      p.x += p.speedX * dt * 60 + Math.sin(p.angleX) * p.wobbleAmplitudeX * dt;
      p.y += p.speedY * dt * 60 + Math.cos(p.angleY) * p.wobbleAmplitudeY * dt;

      // Pulse size
      p.pulsePhase += p.pulseSpeed * dt * 60;
      p.size = p.baseSize * (1 + Math.sin(p.pulsePhase) * p.pulseAmount * 0.3);

      // Mouse repulsion (within 150px radius)
      var dx = p.x - this.mouse.x;
      var dy = p.y - this.mouse.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var repelRadius = 150;

      if (dist < repelRadius && dist > 0) {
        var force = (1 - dist / repelRadius) * 0.8;
        var nx = dx / dist;
        var ny = dy / dist;
        p.x += nx * force * dt * 60 * 3;
        p.y += ny * force * dt * 60 * 3;
      }

      // Wrap around edges with padding
      var pad = 10;
      if (p.x < -pad) p.x = this.width + pad;
      if (p.x > this.width + pad) p.x = -pad;
      if (p.y < -pad) p.y = this.height + pad;
      if (p.y > this.height + pad) p.y = -pad;
    },

    _drawParticle: function (p) {
      var ctx = this.ctx;
      var pulseOpacity = p.opacity * (0.7 + Math.sin(p.pulsePhase) * 0.3);

      // Glow effect
      ctx.save();
      ctx.globalAlpha = pulseOpacity * 0.3;
      ctx.shadowBlur = p.size * 4;
      ctx.shadowColor = 'rgb(' + p.color.r + ',' + p.color.g + ',' + p.color.b + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgb(' + p.color.r + ',' + p.color.g + ',' + p.color.b + ')';
      ctx.fill();
      ctx.restore();

      // Core particle
      ctx.save();
      ctx.globalAlpha = pulseOpacity;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = 'rgb(' + p.color.r + ',' + p.color.g + ',' + p.color.b + ')';
      ctx.fill();
      ctx.restore();
    },

    _drawConnections: function () {
      var ctx = this.ctx;
      var connectDist = 120;
      var connectDistSq = connectDist * connectDist;

      for (var i = 0; i < this.particles.length; i++) {
        for (var j = i + 1; j < this.particles.length; j++) {
          var a = this.particles[i];
          var b = this.particles[j];

          var dx = a.x - b.x;
          var dy = a.y - b.y;
          var distSq = dx * dx + dy * dy;

          if (distSq < connectDistSq) {
            var alpha = (1 - Math.sqrt(distSq) / connectDist) * 0.12;

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.strokeStyle = 'rgb(' + a.color.r + ',' + a.color.g + ',' + a.color.b + ')';
            ctx.lineWidth = 0.5;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
            ctx.restore();
          }
        }
      }
    },

    _draw: function (dt) {
      this.ctx.clearRect(0, 0, this.width, this.height);

      // Draw connections first (behind particles)
      this._drawConnections();

      // Update and draw particles
      for (var i = 0; i < this.particles.length; i++) {
        this._updateParticle(this.particles[i], dt);
        this._drawParticle(this.particles[i]);
      }
    },

    /* ------------------------------------------
       Animation loop
       ------------------------------------------ */

    _loop: function (dt) {
      if (!this._isRunning) return;
      this._draw(dt);
    },

    /* ------------------------------------------
       Public API
       ------------------------------------------ */

    start: function () {
      if (this._isRunning || !this.canvas) return;

      // Skip animation entirely if reduced motion
      if (this._reducedMotion) {
        // Draw a static frame
        this._draw(0);
        return;
      }

      this._isRunning = true;

      if (Mycelium.AnimationEngine) {
        var self = this;
        this._boundLoop = function (dt) { self._loop(dt); };
        Mycelium.AnimationEngine.add(this._boundLoop);
      } else {
        // Fallback: own RAF loop
        this._ownLoop();
      }
    },

    _ownLoop: function () {
      var self = this;
      var lastTime = performance.now();

      function tick(now) {
        if (!self._isRunning) return;
        var dt = Math.min((now - lastTime) / 1000, 0.1);
        lastTime = now;
        self._draw(dt);
        self._animFrame = requestAnimationFrame(tick);
      }

      this._animFrame = requestAnimationFrame(tick);
    },

    stop: function () {
      this._isRunning = false;

      if (Mycelium.AnimationEngine && this._boundLoop) {
        Mycelium.AnimationEngine.remove(this._boundLoop);
        this._boundLoop = null;
      }

      if (this._animFrame) {
        cancelAnimationFrame(this._animFrame);
        this._animFrame = null;
      }
    },

    destroy: function () {
      this.stop();
      window.removeEventListener('resize', this._resizeHandler);
      this.particles = [];
      if (this.ctx) {
        this.ctx.clearRect(0, 0, this.width || 0, this.height || 0);
      }
    }
  };

  Mycelium.SporeSystem = SporeSystem;
})();
