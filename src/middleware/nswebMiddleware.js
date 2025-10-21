const fs = require('fs');
const path = require('path');
const HtmlRenderer = require('../core/HtmlRenderer');
const Observable = require('../core/Observable');

/**
 * NSWeb Middleware - Convention-based routing for NativeScript-style pages
 */
class NSWebMiddleware {
  constructor(options = {}) {
    this.viewsDir = options.viewsDir || path.join(process.cwd(), 'views');
    this.renderer = new HtmlRenderer();
  }

  /**
   * Express middleware function
   */
  middleware() {
    return async (req, res, next) => {
      // Extract page name from URL
      const pageName = this.getPageName(req.path);

      if (!pageName) {
        return next();
      }

      try {
        // Look for XML and JS files
        const pageDir = path.join(this.viewsDir, pageName);
        const xmlPath = path.join(pageDir, `${pageName}.xml`);
        const jsPath = path.join(pageDir, `${pageName}.js`);
        const cssPath = path.join(pageDir, `${pageName}.css`);

        // Check if XML file exists
        if (!fs.existsSync(xmlPath)) {
          return next(); // Let Express handle it normally
        }

        // Read XML file
        const xmlContent = fs.readFileSync(xmlPath, 'utf-8');

        // Create a page object (mimicking NativeScript's Page)
        const page = {
          bindingContext: null,
          path: req.path,
          request: req,
          response: res
        };

        // Load and execute code-behind if exists
        if (fs.existsSync(jsPath)) {
          // Clear require cache for development
          delete require.cache[require.resolve(jsPath)];

          const codeBehind = require(jsPath);

          // Execute onNavigatingTo lifecycle hook
          if (codeBehind.onNavigatingTo) {
            await codeBehind.onNavigatingTo({
              object: page,
              isBackNavigation: false,
              context: req.query
            });
          }
        }

        // Render XML to HTML with binding context
        let html = this.renderer.render(xmlContent, page.bindingContext);

        // Inject event handlers into HTML if binding context exists
        if (page.bindingContext) {
          const handlers = this.extractEventHandlers(page.bindingContext);
          html = this.injectEventHandlers(html, handlers);
        }

        // Set content type and send response
        res.type('html');
        res.send(html);

      } catch (error) {
        console.error('NSWeb Error:', error);
        res.status(500).send(`
          <html>
            <head><title>Error</title></head>
            <body>
              <h1>Error rendering page</h1>
              <pre>${error.message}\n${error.stack}</pre>
            </body>
          </html>
        `);
      }
    };
  }

  /**
   * Extract event handlers from view model
   * @param {Observable} viewModel - View model with event handlers
   * @returns {Object} Event handlers object
   */
  extractEventHandlers(viewModel) {
    const handlers = {};
    const props = Object.getOwnPropertyNames(viewModel);

    props.forEach(prop => {
      const value = viewModel[prop];
      if (typeof value === 'function' && prop.startsWith('on')) {
        // Convert function to string
        handlers[prop] = value.toString();
      }
    });

    return handlers;
  }

  /**
   * Inject event handlers script into HTML
   * @param {string} html - HTML content
   * @param {Object} handlers - Event handlers object
   * @returns {string} HTML with injected handlers
   */
  injectEventHandlers(html, handlers) {
    const handlerScript = `
  <script>
    // Event handlers from server-side view model
    window._nswebHandlers = {
${Object.keys(handlers).map(key => `      ${key}: ${handlers[key]}`).join(',\n')}
    };
  </script>`;

    // Inject before the closing body tag
    return html.replace('</body>', `${handlerScript}\n</body>`);
  }

  /**
   * Extract page name from URL path
   * @param {string} urlPath - URL path
   * @returns {string|null} Page name or null
   */
  getPageName(urlPath) {
    // Remove leading/trailing slashes
    let cleanPath = urlPath.replace(/^\/+|\/+$/g, '');

    // Handle root path
    if (!cleanPath) {
      cleanPath = 'home';
    }

    // Remove query string
    cleanPath = cleanPath.split('?')[0];

    // For now, just return the first segment
    const segments = cleanPath.split('/');
    return segments[0];
  }
}

/**
 * Factory function to create middleware
 * @param {Object} options - Configuration options
 * @returns {Function} Express middleware function
 */
function createNSWebMiddleware(options = {}) {
  const middleware = new NSWebMiddleware(options);
  return middleware.middleware();
}

module.exports = createNSWebMiddleware;
module.exports.NSWebMiddleware = NSWebMiddleware;
