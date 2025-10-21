/**
 * Component Mapper - Maps NativeScript XML components to HTML
 */
class ComponentMapper {
  constructor() {
    this.componentMap = {
      // Layout Containers
      'Page': { tag: 'div', class: 'ns-page' },
      'StackLayout': { tag: 'div', class: 'ns-stack-layout' },
      'GridLayout': { tag: 'div', class: 'ns-grid-layout' },
      'FlexboxLayout': { tag: 'div', class: 'ns-flexbox-layout' },
      'WrapLayout': { tag: 'div', class: 'ns-wrap-layout' },
      'AbsoluteLayout': { tag: 'div', class: 'ns-absolute-layout' },
      'DockLayout': { tag: 'div', class: 'ns-dock-layout' },
      'ScrollView': { tag: 'div', class: 'ns-scroll-view' },

      // Navigation
      'ActionBar': { tag: 'header', class: 'ns-action-bar' },
      'NavigationButton': { tag: 'button', class: 'ns-nav-button' },

      // Basic Components
      'Label': { tag: 'span', class: 'ns-label' },
      'Button': { tag: 'button', class: 'ns-button' },
      'TextField': { tag: 'input', class: 'ns-text-field', type: 'text' },
      'TextView': { tag: 'textarea', class: 'ns-text-view' },
      'Image': { tag: 'img', class: 'ns-image' },
      'ListView': { tag: 'ul', class: 'ns-list-view' },
      'ListViewItem': { tag: 'li', class: 'ns-list-view-item' },
      'Switch': { tag: 'input', class: 'ns-switch', type: 'checkbox' },
      'Slider': { tag: 'input', class: 'ns-slider', type: 'range' },
      'Progress': { tag: 'progress', class: 'ns-progress' },
      'ActivityIndicator': { tag: 'div', class: 'ns-activity-indicator' },
      'DatePicker': { tag: 'input', class: 'ns-date-picker', type: 'date' },
      'TimePicker': { tag: 'input', class: 'ns-time-picker', type: 'time' },
      'WebView': { tag: 'iframe', class: 'ns-web-view' },
      'HtmlView': { tag: 'div', class: 'ns-html-view' },
      'SearchBar': { tag: 'input', class: 'ns-search-bar', type: 'search' },
      'SegmentedBar': { tag: 'div', class: 'ns-segmented-bar' },
      'TabView': { tag: 'div', class: 'ns-tab-view' },
      'TabViewItem': { tag: 'div', class: 'ns-tab-view-item' }
    };

    // Special components that need custom handling
    this.specialComponents = ['ListView', 'ActionBar'];
  }

  /**
   * Get HTML mapping for a NativeScript component
   * @param {string} componentName - NativeScript component name
   * @returns {Object} HTML mapping configuration
   */
  getMapping(componentName) {
    return this.componentMap[componentName] || {
      tag: 'div',
      class: `ns-${componentName.toLowerCase()}`
    };
  }

  /**
   * Check if component needs special handling
   * @param {string} componentName - Component name
   * @returns {boolean}
   */
  isSpecialComponent(componentName) {
    return this.specialComponents.includes(componentName);
  }

  /**
   * Map NativeScript attribute to HTML attribute
   * @param {string} componentName - Component name
   * @param {string} attrName - Attribute name
   * @param {string} attrValue - Attribute value
   * @returns {Object} Mapped attribute {name, value}
   */
  mapAttribute(componentName, attrName, attrValue) {
    const attributeMap = {
      'text': { name: 'data-text', value: attrValue },
      'hint': { name: 'placeholder', value: attrValue },
      'src': { name: 'src', value: attrValue },
      'class': { name: 'class', value: attrValue },
      'id': { name: 'id', value: attrValue },
      'visibility': { name: 'data-visibility', value: attrValue },
      'opacity': { name: 'style', value: `opacity: ${attrValue}` },
      'backgroundColor': { name: 'style', value: `background-color: ${attrValue}` },
      'color': { name: 'style', value: `color: ${attrValue}` },
      'width': { name: 'style', value: `width: ${attrValue}` },
      'height': { name: 'style', value: `height: ${attrValue}` },
      'horizontalAlignment': { name: 'data-halign', value: attrValue },
      'verticalAlignment': { name: 'data-valign', value: attrValue },
      'margin': { name: 'style', value: `margin: ${attrValue}` },
      'padding': { name: 'style', value: `padding: ${attrValue}` },
      'row': { name: 'data-row', value: attrValue },
      'col': { name: 'data-col', value: attrValue },
      'rowSpan': { name: 'data-row-span', value: attrValue },
      'colSpan': { name: 'data-col-span', value: attrValue },
      'title': { name: 'data-title', value: attrValue },
      'rows': { name: 'data-rows', value: attrValue },
      'columns': { name: 'data-columns', value: attrValue },
      'orientation': { name: 'data-orientation', value: attrValue },
      'items': { name: 'data-items', value: attrValue },
      'checked': { name: 'checked', value: attrValue },
      'value': { name: 'value', value: attrValue },
      'min': { name: 'min', value: attrValue },
      'max': { name: 'max', value: attrValue }
    };

    // Handle event bindings (tap, loaded, etc.)
    if (attrName.match(/^(tap|loaded|unloaded|layoutChanged)$/)) {
      return {
        name: `data-event-${attrName}`,
        value: attrValue,
        isEvent: true
      };
    }

    const mapped = attributeMap[attrName];
    if (mapped) {
      return { ...mapped, isEvent: false };
    }

    // Default: pass through as data attribute
    return {
      name: `data-${attrName}`,
      value: attrValue,
      isEvent: false
    };
  }

  /**
   * Combine style attributes
   * @param {Array} attributes - Array of attribute objects
   * @returns {Array} Consolidated attributes
   */
  consolidateStyles(attributes) {
    const styleAttrs = attributes.filter(attr => attr.name === 'style');
    const otherAttrs = attributes.filter(attr => attr.name !== 'style');

    if (styleAttrs.length <= 1) {
      return attributes;
    }

    const combinedStyle = styleAttrs.map(attr => attr.value).join('; ');
    return [...otherAttrs, { name: 'style', value: combinedStyle }];
  }
}

module.exports = ComponentMapper;
