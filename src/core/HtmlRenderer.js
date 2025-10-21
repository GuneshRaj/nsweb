const XmlParser = require('./XmlParser');
const ComponentMapper = require('./ComponentMapper');

/**
 * HTML Renderer - Converts parsed XML to HTML with data binding
 */
class HtmlRenderer {
  constructor() {
    this.xmlParser = new XmlParser();
    this.componentMapper = new ComponentMapper();
    this.eventHandlers = [];
  }

  /**
   * Render XML to HTML
   * @param {string} xmlString - XML string
   * @param {Object} bindingContext - Data binding context (Observable)
   * @returns {string} HTML string
   */
  render(xmlString, bindingContext = null) {
    this.eventHandlers = [];
    this.bindingContext = bindingContext;

    const parsedXml = this.xmlParser.parse(xmlString);
    const root = this.xmlParser.getRootElement(parsedXml);

    const html = this.renderElement(root.name, root.element);

    return this.wrapInHtmlDocument(html);
  }

  /**
   * Render a single element
   * @param {string} elementName - Element name
   * @param {Object} element - Element data
   * @returns {string} HTML string
   */
  renderElement(elementName, element) {
    // Handle special ListView template
    if (elementName === 'ListView.itemTemplate') {
      return ''; // Template is handled by parent ListView
    }

    const mapping = this.componentMapper.getMapping(elementName);
    const attributes = this.xmlParser.getAttributes(element);
    const children = this.xmlParser.getChildren(element);
    const textContent = this.xmlParser.getTextContent(element);

    // Handle ListView specially
    if (elementName === 'ListView') {
      return this.renderListView(element, attributes);
    }

    // Handle ActionBar
    if (elementName === 'ActionBar') {
      return this.renderActionBar(element, attributes);
    }

    // Build opening tag
    let html = `<${mapping.tag}`;

    // Add default class
    if (mapping.class) {
      html += ` class="${mapping.class}"`;
    }

    // Add type attribute if specified
    if (mapping.type) {
      html += ` type="${mapping.type}"`;
    }

    // Process and add attributes
    const mappedAttributes = [];
    Object.keys(attributes).forEach(attrName => {
      const mappedAttr = this.componentMapper.mapAttribute(
        elementName,
        attrName,
        attributes[attrName]
      );

      if (mappedAttr.isEvent) {
        // Store event handler for later processing
        this.eventHandlers.push({
          selector: mapping.class,
          event: attrName,
          handler: attributes[attrName]
        });
      }

      mappedAttributes.push(mappedAttr);
    });

    // Consolidate style attributes
    const consolidatedAttrs = this.componentMapper.consolidateStyles(mappedAttributes);

    // Add attributes to HTML
    consolidatedAttrs.forEach(attr => {
      if (attr.name === 'class' && mapping.class) {
        // Merge with existing class
        html += ` class="${mapping.class} ${attr.value}"`;
      } else if (attr.name !== 'class') {
        html += ` ${attr.name}="${this.escapeHtml(attr.value)}"`;
      }
    });

    html += '>';

    // Add text content with data binding
    if (textContent) {
      const boundText = this.bindData(textContent);
      html += this.escapeHtml(boundText);
    }

    // Handle special case for TextField/TextView that use text attribute
    if ((elementName === 'TextField' || elementName === 'TextView') && attributes.text) {
      const boundValue = this.bindData(attributes.text);
      html = html.replace('>', ` value="${this.escapeHtml(boundValue)}">`);
    }

    // Handle Label text attribute
    if (elementName === 'Label' && attributes.text) {
      const boundText = this.bindData(attributes.text);
      html += this.escapeHtml(boundText);
    }

    // Handle Button text attribute
    if (elementName === 'Button' && attributes.text) {
      const boundText = this.bindData(attributes.text);
      html += this.escapeHtml(boundText);
    }

    // Render children
    children.forEach(child => {
      html += this.renderElement(child.name, child.element);
    });

    // Close tag
    if (!['input', 'img'].includes(mapping.tag)) {
      html += `</${mapping.tag}>`;
    }

    return html;
  }

  /**
   * Render ActionBar component
   * @param {Object} element - ActionBar element
   * @param {Object} attributes - Attributes
   * @returns {string} HTML string
   */
  renderActionBar(element, attributes) {
    const title = attributes.title || '';
    const boundTitle = this.bindData(title);

    return `<header class="ns-action-bar">
      <h1 class="ns-action-bar-title">${this.escapeHtml(boundTitle)}</h1>
    </header>`;
  }

  /**
   * Render ListView component
   * @param {Object} element - ListView element
   * @param {Object} attributes - Attributes
   * @returns {string} HTML string
   */
  renderListView(element, attributes) {
    let html = '<ul class="ns-list-view">';

    // Get items from binding context
    const itemsBinding = attributes.items;
    let items = [];

    if (itemsBinding && this.bindingContext) {
      const bindingMatch = itemsBinding.match(/\{\{\s*(\w+)\s*\}\}/);
      if (bindingMatch) {
        const propertyName = bindingMatch[1];
        items = this.bindingContext.get(propertyName) || [];
      }
    }

    // Get item template
    const children = this.xmlParser.getChildren(element);
    const templateChild = children.find(c => c.name === 'ListView.itemTemplate');

    if (templateChild && items.length > 0) {
      const templateChildren = this.xmlParser.getChildren(templateChild.element);

      items.forEach(item => {
        html += '<li class="ns-list-view-item">';

        templateChildren.forEach(templateElement => {
          html += this.renderListViewItem(
            templateElement.name,
            templateElement.element,
            item
          );
        });

        html += '</li>';
      });
    }

    html += '</ul>';
    return html;
  }

  /**
   * Render a ListView item
   * @param {string} elementName - Element name
   * @param {Object} element - Element data
   * @param {Object} itemData - Data for this item
   * @returns {string} HTML string
   */
  renderListViewItem(elementName, element, itemData) {
    const mapping = this.componentMapper.getMapping(elementName);
    const attributes = this.xmlParser.getAttributes(element);
    const children = this.xmlParser.getChildren(element);

    // Build opening tag
    let html = `<${mapping.tag}`;

    // Add class (merge default with custom if present)
    if (mapping.class || attributes.class) {
      const classes = [mapping.class, attributes.class].filter(Boolean).join(' ');
      html += ` class="${classes}"`;
    }

    html += '>';

    // Handle text attribute with item binding (for Label, etc.)
    if (attributes.text) {
      const text = this.bindItemData(attributes.text, itemData);
      html += this.escapeHtml(text);
    }

    // Render children recursively
    children.forEach(child => {
      html += this.renderListViewItem(child.name, child.element, itemData);
    });

    // Close tag
    if (!['input', 'img'].includes(mapping.tag)) {
      html += `</${mapping.tag}>`;
    }

    return html;
  }

  /**
   * Bind data from binding context
   * @param {string} text - Text with binding expressions
   * @returns {string} Text with bound data
   */
  bindData(text) {
    if (!this.bindingContext || !text) {
      return text;
    }

    // Replace {{ propertyName }} with actual values
    return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, propertyName) => {
      const value = this.bindingContext.get(propertyName);
      return value !== undefined ? value : match;
    });
  }

  /**
   * Bind item data for ListView items
   * @param {string} text - Text with binding expressions
   * @param {Object} itemData - Item data object
   * @returns {string} Text with bound data
   */
  bindItemData(text, itemData) {
    if (!itemData || !text) {
      return text;
    }

    // Replace {{ propertyName }} with item property values
    return text.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, propertyName) => {
      const value = itemData[propertyName];
      return value !== undefined ? value : match;
    });
  }

  /**
   * Escape HTML special characters
   * @param {string} text - Text to escape
   * @returns {string} Escaped text
   */
  escapeHtml(text) {
    if (typeof text !== 'string') {
      return text;
    }

    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };

    return text.replace(/[&<>"']/g, m => map[m]);
  }

  /**
   * Wrap rendered content in HTML document
   * @param {string} bodyContent - Body HTML content
   * @returns {string} Complete HTML document
   */
  wrapInHtmlDocument(bodyContent) {
    // Serialize view model data for client-side
    const viewModelData = this.bindingContext ? this.bindingContext.getProperties() : {};
    const viewModelJson = JSON.stringify(viewModelData).replace(/</g, '\\u003c');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NSWeb App</title>
  <link rel="stylesheet" href="/css/nsweb.css">
</head>
<body>
  ${bodyContent}
  <script src="/js/nsweb-observable.js"></script>
  <script src="/js/nsweb-client.js"></script>
  <script>
    // Initialize client-side view model
    document.addEventListener('DOMContentLoaded', function() {
      const client = new NSWebClient();
      client.init(function() {
        const vm = new Observable();
        const data = ${viewModelJson};

        // Restore data
        Object.keys(data).forEach(key => {
          vm.set(key, data[key]);
        });

        // Restore event handlers from window._nswebHandlers
        if (window._nswebHandlers) {
          Object.keys(window._nswebHandlers).forEach(key => {
            vm[key] = window._nswebHandlers[key];
          });
        }

        return vm;
      });
    });
  </script>
</body>
</html>`;
  }

  /**
   * Get collected event handlers
   * @returns {Array} Event handlers
   */
  getEventHandlers() {
    return this.eventHandlers;
  }
}

module.exports = HtmlRenderer;
