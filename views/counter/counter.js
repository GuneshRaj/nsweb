const Observable = require('../../src/core/Observable');

function onNavigatingTo(args) {
  const page = args.object;
  const viewModel = new Observable();

  // Set initial counter value
  viewModel.set('counterValue', 'Count: 0');
  viewModel.set('_count', 0); // Store count in the observable

  // Increment handler
  viewModel.onIncrement = function() {
    const count = (this.get('_count') || 0) + 1;
    this.set('_count', count);
    this.set('counterValue', `Count: ${count}`);
    console.log('Counter incremented to:', count);
  };

  // Decrement handler
  viewModel.onDecrement = function() {
    const count = (this.get('_count') || 0) - 1;
    this.set('_count', count);
    this.set('counterValue', `Count: ${count}`);
    console.log('Counter decremented to:', count);
  };

  // Reset handler
  viewModel.onReset = function() {
    this.set('_count', 0);
    this.set('counterValue', 'Count: 0');
    console.log('Counter reset to: 0');
  };

  // Bind to page
  page.bindingContext = viewModel;

  console.log('Counter page initialized with count: 0');
}

exports.onNavigatingTo = onNavigatingTo;
