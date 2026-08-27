/* ============================================
   EVENT BUS — Pub/Sub messaging system
   ============================================ */

(function () {
  'use strict';

  window.Mycelium = window.Mycelium || {};

  /**
   * Simple publish/subscribe event bus
   * Decouples components by allowing event-based communication
   */
  var EventBus = {
    _listeners: {},

    /**
     * Subscribe to an event
     * @param {string} event — Event name
     * @param {Function} callback — Handler function
     */
    on: function (event, callback) {
      if (typeof event !== 'string' || typeof callback !== 'function') return;

      if (!this._listeners[event]) {
        this._listeners[event] = [];
      }

      this._listeners[event].push(callback);
    },

    /**
     * Unsubscribe from an event
     * @param {string} event — Event name
     * @param {Function} callback — Handler to remove
     */
    off: function (event, callback) {
      if (!this._listeners[event]) return;

      this._listeners[event] = this._listeners[event].filter(function (cb) {
        return cb !== callback;
      });

      if (this._listeners[event].length === 0) {
        delete this._listeners[event];
      }
    },

    /**
     * Emit an event with optional data
     * @param {string} event — Event name
     * @param {*} data — Data to pass to subscribers
     */
    emit: function (event, data) {
      if (!this._listeners[event]) return;

      var callbacks = this._listeners[event].slice();
      for (var i = 0; i < callbacks.length; i++) {
        try {
          callbacks[i](data);
        } catch (err) {
          console.error('[EventBus] Error in "' + event + '" handler:', err);
        }
      }
    }
  };

  Mycelium.EventBus = EventBus;
})();
