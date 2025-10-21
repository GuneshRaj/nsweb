const Observable = require('../../src/core/Observable');

function onNavigatingTo(args) {
  const page = args.object;
  const viewModel = new Observable();

  // Set initial values
  viewModel.set('pageTitle', 'NSWeb Home');
  viewModel.set('welcomeMessage', 'Welcome to NSWeb Framework!');
  viewModel.set('description', 'Build web apps using NativeScript XML syntax');
  viewModel.set('counterMessage', 'Counter: 0');
  viewModel.set('frameworkInfo', 'Built with Express.js, featuring XML templating and Observable data binding');

  let counter = 0;

  // Event handlers
  viewModel.onIncrementCounter = function() {
    counter++;
    this.set('counterMessage', `Counter: ${counter}`);
    console.log(`Counter incremented to: ${counter}`);
  };

  viewModel.onNavigateToStudents = function() {
    console.log('Navigation to student list requested');
    // In a real app, this would trigger navigation
    // For demo, user can click the link manually
  };

  // Bind to page
  page.bindingContext = viewModel;
}

exports.onNavigatingTo = onNavigatingTo;
