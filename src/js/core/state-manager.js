/* ============================================
   STATE MANAGER — Simple reactive state store
   ============================================ */

(function () {
  'use strict';

  window.Mycelium = window.Mycelium || {};

  /**
   * Lightweight reactive state manager
   * Stores app-wide state and notifies subscribers on change
   */
  var State = {
    _state: {
      scrollY: 0,
      mouseX: 0,
      mouseY: 0,
      isMobile: false,
      isReducedMotion: false,
      navScrolled: false
    },

    _subscribers: {},

    /**
     * Subscribe to changes on a specific key
     * @param {string} key — State property name
     * @param {Function} callback — Called with (newValue, oldValue)
     */
    subscribe: function (key, callback) {
      if (typeof key !== 'string' || typeof callback !== 'function') return;

      if (!this._subscribers[key]) {
        this._subscribers[key] = [];
      }

      this._subscribers[key].push(callback);
    },

    /**
     * Set a state value and notify subscribers
     * @param {string} key — State property name
     * @param {*} value — New value
     */
    set: function (key, value) {
      if (typeof key !== 'string') return;

      var oldValue = this._state[key];

      // Skip if value hasn't changed (primitive equality)
      if (oldValue === value) return;

      this._state[key] = value;

      // Notify subscribers
      if (this._subscribers[key]) {
        var callbacks = this._subscribers[key].slice();
        for (var i = 0; i < callbacks.length; i++) {
          try {
            callbacks[i](value, oldValue);
          } catch (err) {
            console.error('[State] Error in subscriber for "' + key + '":', err);
          }
        }
      }
    },

    /**
     * Get a state value
     * @param {string} key — State property name
     * @returns {*}
     */
    get: function (key) {
      return this._state[key];
    }
  };

  Mycelium.State = State;
})();
