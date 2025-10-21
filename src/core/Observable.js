/**
 * Observable class for reactive data binding
 * Similar to NativeScript's Observable implementation
 */
class Observable {
  constructor() {
    this._data = {};
    this._listeners = {};
  }

  /**
   * Set a property value and notify listeners
   * @param {string} name - Property name
   * @param {*} value - Property value
   */
  set(name, value) {
    const oldValue = this._data[name];

    if (oldValue !== value) {
      this._data[name] = value;
      this.notify({
        eventName: Observable.propertyChangeEvent,
        propertyName: name,
        value: value,
        oldValue: oldValue,
        object: this
      });
    }
  }

  /**
   * Get a property value
   * @param {string} name - Property name
   * @returns {*} Property value
   */
  get(name) {
    return this._data[name];
  }

  /**
   * Register an event listener
   * @param {string} eventName - Event name to listen for
   * @param {Function} callback - Callback function
   * @param {*} thisArg - Context for the callback
   */
  on(eventName, callback, thisArg) {
    if (!this._listeners[eventName]) {
      this._listeners[eventName] = [];
    }

    this._listeners[eventName].push({
      callback: callback,
      thisArg: thisArg
    });
  }

  /**
   * Unregister an event listener
   * @param {string} eventName - Event name
   * @param {Function} callback - Callback function to remove
   * @param {*} thisArg - Context for the callback
   */
  off(eventName, callback, thisArg) {
    const listeners = this._listeners[eventName];
    if (!listeners) {
      return;
    }

    this._listeners[eventName] = listeners.filter(listener => {
      return listener.callback !== callback || listener.thisArg !== thisArg;
    });
  }

  /**
   * Notify all listeners of an event
   * @param {Object} data - Event data
   */
  notify(data) {
    const eventName = data.eventName;
    const listeners = this._listeners[eventName];

    if (!listeners) {
      return;
    }

    listeners.forEach(listener => {
      if (listener.thisArg) {
        listener.callback.call(listener.thisArg, data);
      } else {
        listener.callback(data);
      }
    });
  }

  /**
   * Set multiple properties at once
   * @param {Object} obj - Object with key-value pairs
   */
  setProperties(obj) {
    Object.keys(obj).forEach(key => {
      this.set(key, obj[key]);
    });
  }

  /**
   * Get all properties as an object
   * @returns {Object} All properties
   */
  getProperties() {
    return { ...this._data };
  }

  /**
   * Check if property exists
   * @param {string} name - Property name
   * @returns {boolean}
   */
  has(name) {
    return name in this._data;
  }
}

// Static property for the property change event name
Observable.propertyChangeEvent = 'propertyChange';

module.exports = Observable;
