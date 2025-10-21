# NSWeb Quick Start Guide

## Getting Started in 5 Minutes

### 1. Start the Server
```bash
npm start
```

You should see:
```
╔════════════════════════════════════════╗
║         NSWeb Framework v1.0           ║
║  NativeScript-style Web Development    ║
╚════════════════════════════════════════╝

🚀 Server running at http://localhost:3000
```

### 2. View the Sample Pages

Open your browser and visit:
- **Home Page**: http://localhost:3000/home
- **Student List**: http://localhost:3000/listStudent

### 3. Create Your First Page

#### Create the directory
```bash
mkdir -p views/profile
```

#### Create profile.xml
```xml
<Page>
  <ActionBar title="{{ pageTitle }}" />
  <StackLayout class="p-20">
    <Label text="{{ welcomeText }}" class="h1 text-center" />

    <StackLayout class="card">
      <Label text="User Information" class="h2" />
      <Label text="{{ userName }}" />
      <Label text="{{ userEmail }}" />
      <Button text="Update Profile" tap="{{ onUpdate }}" class="btn-primary" />
    </StackLayout>

    <Label text="{{ statusMessage }}" class="status-message" />
  </StackLayout>
</Page>
```

#### Create profile.js
```javascript
const Observable = require('../../src/core/Observable');

function onNavigatingTo(args) {
  const page = args.object;
  const vm = new Observable();

  // Set initial data
  vm.set('pageTitle', 'User Profile');
  vm.set('welcomeText', 'Welcome to Your Profile');
  vm.set('userName', 'John Doe');
  vm.set('userEmail', 'john.doe@example.com');
  vm.set('statusMessage', '');

  // Event handler
  vm.onUpdate = function() {
    this.set('statusMessage', 'Profile updated at ' + new Date().toLocaleTimeString());
  };

  page.bindingContext = vm;
}

exports.onNavigatingTo = onNavigatingTo;
```

#### View Your Page
Open http://localhost:3000/profile

## Common Patterns

### Display a List of Items

```xml
<ListView items="{{ myItems }}">
  <ListView.itemTemplate>
    <StackLayout>
      <Label text="{{ title }}" class="student-name" />
      <Label text="{{ description }}" class="student-email" />
    </StackLayout>
  </ListView.itemTemplate>
</ListView>
```

```javascript
vm.set('myItems', [
  { title: 'Item 1', description: 'Description 1' },
  { title: 'Item 2', description: 'Description 2' }
]);
```

### Handle Button Clicks

```xml
<Button text="Click Me" tap="{{ onButtonClick }}" class="btn-primary" />
```

```javascript
vm.onButtonClick = function() {
  this.set('message', 'Button was clicked!');
};
```

### Update Data Dynamically

```javascript
// In your event handler
vm.onAddItem = function() {
  const items = this.get('myItems');
  items.push({ title: 'New Item', description: 'New Description' });
  this.set('myItems', items); // Re-set to trigger update
};
```

## Styling Tips

### Use Built-in Classes
```xml
<Label text="Title" class="h1 text-center" />
<StackLayout class="card p-20">
  <!-- content -->
</StackLayout>
<Button text="Save" class="btn-primary" />
<Button text="Cancel" class="btn-secondary" />
```

### Available Utility Classes
- **Typography**: `h1`, `h2`, `h3`, `text-center`
- **Spacing**: `p-20`, `m-1`, `m-2`, `p-1`, `p-2`
- **Components**: `card`, `info`, `btn-primary`, `btn-secondary`, `btn-link`

## Debugging

### Check Server Console
The server logs all page loads and lifecycle events:
```
Loaded student list with 8 students
Counter incremented to: 1
```

### View Errors
If something goes wrong, detailed error messages appear in:
1. Browser (formatted error page)
2. Server console (stack trace)

## Project Structure

```
views/
  your-page/
    your-page.xml    ← UI definition
    your-page.js     ← Logic & data
```

## Next Steps

1. Review the sample pages: `views/home/` and `views/listStudent/`
2. Read the full documentation: `README.md`
3. Check implementation details: `IMPLEMENTATION_SUMMARY.md`
4. Experiment with different components from the Component list

## Need Help?

- Check `README.md` for complete API documentation
- View sample code in `views/home/` and `views/listStudent/`
- Review component mappings in `src/core/ComponentMapper.js`

## Quick Reference

### Observable Methods
```javascript
vm.set('key', value)           // Set a value
vm.get('key')                  // Get a value
vm.setProperties({...})        // Set multiple values
vm.on(event, callback)         // Listen to changes
```

### Page Lifecycle
```javascript
exports.onNavigatingTo = function(args) {
  const page = args.object;
  const viewModel = new Observable();
  // ... setup ...
  page.bindingContext = viewModel;
};
```

### Data Binding Syntax
```xml
{{ propertyName }}              One-way binding
tap="{{ eventHandler }}"        Event binding
items="{{ arrayProperty }}"     List binding
```

Happy coding with NSWeb! 🚀
