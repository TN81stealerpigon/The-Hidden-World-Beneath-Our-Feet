/* ============================================
   ANIMATION ENGINE — Central RAF loop manager
   ============================================ */

(function () {
  'use strict';

  window.Mycelium = window.Mycelium || {};

  /**
   * Central animation loop manager
   * Coordinates all animations via a single requestAnimationFrame
   * Includes FPS monitoring and visibility-change handling
   */
  var AnimationEngine = {
    _callbacks: [],
    _isRunning: false,
    _rafId: null,
    _lastTime: 0,
    _frameCount: 0,
    _fps: 60,
    _fpsUpdateInterval: 1000,
    _fpsLastUpdate: 0,
    _lowFpsThreshold: 24,
    _isLowFps: false,
    _isVisible: true,

    /**
     * Register an animation callback
     * @param {Function} fn — Called each frame with (deltaTime, elapsed)
     */
    add: function (fn) {
      if (typeof fn !== 'function') return;
      // Prevent duplicate registration
      if (this._callbacks.indexOf(fn) === -1) {
        this._callbacks.push(fn);
      }
    },

    /**
     * Unregister an animation callback
     * @param {Function} fn — Callback to remove
     */
    remove: function (fn) {
      var idx = this._callbacks.indexOf(fn);
      if (idx > -1) {
        this._callbacks.splice(idx, 1);
      }
    },

    /**
     * Start the animation loop
     */
    start: function () {
      if (this._isRunning) return;

      this._isRunning = true;
      this._lastTime = performance.now();
      this._fpsLastUpdate = this._lastTime;
      this._frameCount = 0;
      this._tick(this._lastTime);
    },

    /**
     * Stop the animation loop
     */
    stop: function () {
      this._isRunning = false;
      if (this._rafId) {
        cancelAnimationFrame(this._rafId);
        this._rafId = null;
      }
    },

    /**
     * Internal tick — drives the RAF loop
     * @param {number} now — Current timestamp from RAF
     */
    _tick: function (now) {
      if (!this._isRunning) return;

      var self = this;

      this._rafId = requestAnimationFrame(function (timestamp) {
        self._tick(timestamp);
      });

      // Skip rendering when tab is hidden
      if (!this._isVisible) return;

      var deltaTime = (now - this._lastTime) / 1000;
      this._lastTime = now;

      // Clamp delta to avoid huge jumps (e.g. after tab switch)
      if (deltaTime > 0.1) deltaTime = 0.1;

      // FPS calculation
      this._frameCount++;
      if (now - this._fpsLastUpdate >= this._fpsUpdateInterval) {
        this._fps = Math.round((this._frameCount * 1000) / (now - this._fpsLastUpdate));
        this._frameCount = 0;
        this._fpsLastUpdate = now;

        // Track low FPS for performance throttling
        this._isLowFps = this._fps < this._lowFpsThreshold;

        // Publish FPS to state if available
        if (Mycelium.State) {
          Mycelium.State.set('fps', this._fps);
        }
      }

      var elapsed = now / 1000;

      // Execute all registered callbacks
      for (var i = 0; i < this._callbacks.length; i++) {
        try {
          this._callbacks[i](deltaTime, elapsed);
        } catch (err) {
          console.error('[AnimationEngine] Callback error:', err);
          // Remove faulty callback to prevent repeated errors
          this._callbacks.splice(i, 1);
          i--;
        }
      }
    },

    /**
     * Get current FPS
     * @returns {number}
     */
    getFPS: function () {
      return this._fps;
    },

    /**
     * Whether FPS is below threshold
     * @returns {boolean}
     */
    isLowPerformance: function () {
      return this._isLowFps;
    },

    /**
     * Initialize visibility change listener
     */
    init: function () {
      var self = this;

      // Pause when tab is hidden, resume when visible
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) {
          self._isVisible = false;
        } else {
          self._isVisible = true;
          self._lastTime = performance.now();
          self._fpsLastUpdate = self._lastTime;
          self._frameCount = 0;
        }
      });

      // Also handle window blur/focus for older browsers
      window.addEventListener('blur', function () {
        self._isVisible = false;
      });

      window.addEventListener('focus', function () {
        self._isVisible = true;
        self._lastTime = performance.now();
        self._fpsLastUpdate = self._lastTime;
        self._frameCount = 0;
      });
    }
  };

  Mycelium.AnimationEngine = AnimationEngine;
})();
