# NSWeb Framework

A web framework that brings the NativeScript development experience to web applications. Build web apps using familiar NativeScript XML syntax with JavaScript code-behind files.

The Aim of this project is to develop a POC to use the existing NativeScript XML and Javascript (For now) to be implemented in the Web and shortly as a Compiled Binary.

Various options were considered as part of the POC mainly Language agnostic suport with intensive JS and HTML Transiping, which is an enourmous task to complete the remaining 20% for full compatibility.

Its derived from an old project that achived a similar result back in 2018, this tim e with accelerated development.

Please send me an email for Ideas and improvements: gunesh.raj@gmail.com


## Features

- **XML-based UI Templating**: Write UI using NativeScript's XML syntax
- **Code-Behind Pattern**: Separate view logic from UI definition
- **Observable Data Binding**: Reactive data binding using `{{ }}` syntax
- **Convention-based Routing**: Automatic route discovery based on file structure
- **Express.js Powered**: Built on top of Express.js for reliability and flexibility
- **Component Mapping**: Automatic conversion of NativeScript components to HTML

## Project Structure

```
nsweb/
├── src/
│   ├── core/
│   │   ├── Observable.js         # Observable class for reactive data
│   │   ├── XmlParser.js          # XML parsing engine
│   │   ├── ComponentMapper.js    # NS to HTML component mapping
│   │   └── HtmlRenderer.js       # Renders XML to HTML
│   ├── middleware/
│   │   └── nswebMiddleware.js    # Express middleware
│   └── index.js                  # Main server file
├── views/
│   ├── home/
│   │   ├── home.xml              # Home page UI
│   │   └── home.js               # Home page logic
│   └── listStudent/
│       ├── listStudent.xml       # Student list UI
│       └── listStudent.js        # Student list logic
├── public/
│   └── css/
│       └── nsweb.css             # Default styles
└── package.json
```

## Installation

```bash
npm install
```

## Running the Application

### Development Mode
```bash
npm start
```

### With Auto-Reload (if you have nodemon installed)
```bash
npm run dev
```

The server will start at `http://localhost:3000`

## Creating a New Page

### 1. Create a directory in `views/`
```bash
mkdir views/mypage
```

### 2. Create the XML file (mypage.xml)
```xml
<Page>
  <ActionBar title="{{ pageTitle }}" />
  <StackLayout class="p-20">
    <Label text="{{ message }}" class="h1" />
    <Button text="Click Me" tap="{{ onButtonClick }}" class="btn-primary" />
  </StackLayout>
</Page>
```

### 3. Create the JavaScript file (mypage.js)
```javascript
const Observable = require('../../src/core/Observable');

function onNavigatingTo(args) {
  const page = args.object;
  const viewModel = new Observable();

  // Set initial values
  viewModel.set('pageTitle', 'My Page');
  viewModel.set('message', 'Hello World!');

  // Event handlers
  viewModel.onButtonClick = function() {
    this.set('message', 'Button was clicked!');
    console.log('Button clicked');
  };

  // Bind to page
  page.bindingContext = viewModel;
}

exports.onNavigatingTo = onNavigatingTo;
```

### 4. Access your page
Navigate to `http://localhost:3000/mypage`

## Supported Components

### Layout Containers
- `<Page>` - Main page container
- `<StackLayout>` - Vertical stack layout
- `<GridLayout>` - CSS Grid layout
- `<FlexboxLayout>` - Flexbox layout
- `<ScrollView>` - Scrollable container

### UI Components
- `<Label>` - Text display
- `<Button>` - Button element
- `<TextField>` - Text input field
- `<TextView>` - Multi-line text area
- `<SearchBar>` - Search input
- `<ListView>` - List with item template
- `<Image>` - Image display
- `<Switch>` - Toggle switch
- `<DatePicker>` - Date picker
- `<TimePicker>` - Time picker

### Navigation
- `<ActionBar>` - Top navigation bar

## Data Binding

### One-Way Binding
Use `{{ propertyName }}` syntax to bind data from your Observable:

```xml
<Label text="{{ username }}" />
<TextField hint="{{ placeholder }}" />
```

### ListView with Item Templates
```xml
<ListView items="{{ students }}">
  <ListView.itemTemplate>
    <StackLayout>
      <Label text="{{ name }}" />
      <Label text="{{ email }}" />
    </StackLayout>
  </ListView.itemTemplate>
</ListView>
```

### Event Binding
```xml
<Button text="Submit" tap="{{ onSubmit }}" />
```

In your JavaScript file:
```javascript
viewModel.onSubmit = function() {
  // Handle button click
  console.log('Submit clicked');
};
```

## Observable API

### Setting Values
```javascript
const viewModel = new Observable();
viewModel.set('propertyName', value);
```

### Getting Values
```javascript
const value = viewModel.get('propertyName');
```

### Setting Multiple Properties
```javascript
viewModel.setProperties({
  name: 'John',
  age: 30,
  email: 'john@example.com'
});
```

### Listening to Property Changes
```javascript
viewModel.on(Observable.propertyChangeEvent, (data) => {
  console.log('Property changed:', data.propertyName);
  console.log('New value:', data.value);
  console.log('Old value:', data.oldValue);
});
```

## Page Lifecycle

### onNavigatingTo
Called when navigating to the page, before the UI is rendered:

```javascript
exports.onNavigatingTo = function(args) {
  const page = args.object;
  const context = args.context; // Query parameters
  const isBackNavigation = args.isBackNavigation;

  // Initialize your view model here
};
```

## Styling

### Default Classes
- `.p-20` - Padding 20px
- `.h1`, `.h2`, `.h3` - Heading styles
- `.text-center` - Center text alignment
- `.btn-primary` - Primary button style
- `.btn-secondary` - Secondary button style
- `.btn-link` - Link-style button
- `.card` - Card container style

### Custom CSS
Add your own CSS files in `public/css/` and reference them in your XML or modify `nsweb.css`.

## Component Attribute Mapping

| NativeScript Attribute | HTML Output |
|------------------------|-------------|
| `text="{{ value }}"` | Data attribute for binding |
| `hint="placeholder"` | `placeholder="placeholder"` |
| `class="my-class"` | `class="ns-component my-class"` |
| `tap="{{ handler }}"` | Stored as event handler |
| `backgroundColor="#fff"` | `style="background-color: #fff"` |
| `color="#000"` | `style="color: #000"` |

## Example Applications

### Home Page (`/home`)
- Demonstrates basic layout and styling
- Shows counter functionality with Observable
- Links to other pages

### Student List (`/listStudent`)
- ListView with item templates
- Dynamic data binding
- Multiple event handlers
- Search functionality

## Limitations & Future Enhancements

### Current Limitations
- Server-side rendering only (no client-side reactivity yet)
- Event handlers are prepared but not yet connected to client-side JavaScript
- No navigation framework (manual URL changes)
- No two-way data binding
- Limited component set

### Planned Features
- [ ] Client-side interactivity (hydration)
- [ ] Navigation framework
- [ ] Two-way data binding
- [ ] More components (TabView, SegmentedBar, etc.)
- [ ] Build-time compilation mode
- [ ] Hot module replacement
- [ ] CLI tool for scaffolding
- [ ] TypeScript support

## Architecture

### How It Works

1. **Request**: User navigates to `/mypage`
2. **Middleware**: NSWeb middleware intercepts the request
3. **File Discovery**: Looks for `views/mypage/mypage.xml` and `views/mypage/mypage.js`
4. **Code-Behind Execution**: Runs `onNavigatingTo` function
5. **Observable Creation**: View model is created and bound to page
6. **XML Parsing**: Parses the XML file
7. **Component Mapping**: Maps NativeScript components to HTML
8. **Data Binding**: Replaces `{{ }}` expressions with actual values
9. **Rendering**: Generates complete HTML document
10. **Response**: Sends HTML to browser

## Contributing

This is a proof-of-concept framework. Contributions and suggestions are welcome!

## License

MIT

## Credits

Inspired by [NativeScript](https://nativescript.org/) - a framework for building native mobile apps using JavaScript.
