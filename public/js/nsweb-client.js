/**
 * NSWeb Client-Side Runtime
 * Enables interactivity for server-rendered pages
 */

class NSWebClient {
  constructor() {
    this.viewModel = null;
    this.bindings = new Map();
  }

  /**
   * Initialize the client runtime
   */
  init(viewModelFactory) {
    if (typeof viewModelFactory === 'function') {
      this.viewModel = viewModelFactory();
    }

    this.setupEventHandlers();
    this.setupObservableWatcher();
  }

  /**
   * Setup event handlers from data attributes
   */
  setupEventHandlers() {
    // Find all elements with event bindings
    const elements = document.querySelectorAll('[data-event-tap]');

    elements.forEach(element => {
      const handlerName = element.getAttribute('data-event-tap');
      const match = handlerName.match(/\{\{\s*(\w+)\s*\}\}/);

      if (match && this.viewModel) {
        const methodName = match[1];
        const method = this.viewModel[methodName];

        if (typeof method === 'function') {
          element.addEventListener('click', (e) => {
            e.preventDefault();
            method.call(this.viewModel);
          });
        }
      }
    });
  }

  /**
   * Setup Observable property change watcher
   */
  setupObservableWatcher() {
    if (!this.viewModel || typeof this.viewModel.on !== 'function') {
      return;
    }

    // Listen for property changes
    this.viewModel.on('propertyChange', (data) => {
      this.updateBindings(data.propertyName, data.value);
    });

    // Store initial bindings
    this.scanBindings();
  }

  /**
   * Scan DOM for data bindings
   */
  scanBindings() {
    const elements = document.querySelectorAll('[data-text]');

    elements.forEach(element => {
      const binding = element.getAttribute('data-text');
      const match = binding.match(/\{\{\s*(\w+)\s*\}\}/);

      if (match) {
        const propertyName = match[1];

        if (!this.bindings.has(propertyName)) {
          this.bindings.set(propertyName, []);
        }

        this.bindings.get(propertyName).push(element);
      }
    });
  }

  /**
   * Update DOM elements bound to a property
   */
  updateBindings(propertyName, value) {
    const elements = this.bindings.get(propertyName);

    if (!elements) {
      return;
    }

    elements.forEach(element => {
      if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
        element.value = value;
      } else {
        element.textContent = value;
      }
    });
  }
}

// Export for use
window.NSWebClient = NSWebClient;
