const { XMLParser } = require('fast-xml-parser');

/**
 * XML Parser for NativeScript XML syntax
 */
class XmlParser {
  constructor() {
    this.parser = new XMLParser({
      ignoreAttributes: false,
      attributeNamePrefix: '@_',
      textNodeName: '#text',
      parseAttributeValue: false,
      trimValues: true,
      allowBooleanAttributes: true
    });
  }

  /**
   * Parse XML string to JavaScript object
   * @param {string} xmlString - XML string to parse
   * @returns {Object} Parsed XML object
   */
  parse(xmlString) {
    try {
      const result = this.parser.parse(xmlString);
      return result;
    } catch (error) {
      throw new Error(`XML parsing error: ${error.message}`);
    }
  }

  /**
   * Extract the root element from parsed XML
   * @param {Object} parsedXml - Parsed XML object
   * @returns {Object} Root element with its name
   */
  getRootElement(parsedXml) {
    const keys = Object.keys(parsedXml);
    if (keys.length === 0) {
      throw new Error('No root element found in XML');
    }

    const rootKey = keys[0];
    return {
      name: rootKey,
      element: parsedXml[rootKey]
    };
  }

  /**
   * Normalize element to always be an array
   * @param {*} element - Element or array of elements
   * @returns {Array} Array of elements
   */
  normalizeToArray(element) {
    if (!element) {
      return [];
    }
    return Array.isArray(element) ? element : [element];
  }

  /**
   * Extract attributes from element
   * @param {Object} element - XML element
   * @returns {Object} Attributes object
   */
  getAttributes(element) {
    if (!element) {
      return {};
    }

    const attributes = {};
    Object.keys(element).forEach(key => {
      if (key.startsWith('@_')) {
        const attrName = key.substring(2);
        attributes[attrName] = element[key];
      }
    });

    return attributes;
  }

  /**
   * Get child elements of an element
   * @param {Object} element - XML element
   * @returns {Array} Array of child elements
   */
  getChildren(element) {
    if (!element) {
      return [];
    }

    const children = [];
    Object.keys(element).forEach(key => {
      if (!key.startsWith('@_') && key !== '#text') {
        const childElements = this.normalizeToArray(element[key]);
        childElements.forEach(child => {
          children.push({
            name: key,
            element: child
          });
        });
      }
    });

    return children;
  }

  /**
   * Get text content of an element
   * @param {Object} element - XML element
   * @returns {string} Text content
   */
  getTextContent(element) {
    if (!element) {
      return '';
    }

    if (typeof element === 'string') {
      return element;
    }

    return element['#text'] || '';
  }

  /**
   * Check if element has children
   * @param {Object} element - XML element
   * @returns {boolean}
   */
  hasChildren(element) {
    return this.getChildren(element).length > 0;
  }
}

module.exports = XmlParser;
