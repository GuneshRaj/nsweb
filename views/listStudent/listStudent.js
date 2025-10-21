const Observable = require('../../src/core/Observable');

function onNavigatingTo(args) {
  const page = args.object;
  const viewModel = new Observable();

  // Set initial values
  viewModel.set('pageTitle', 'Student Management');
  viewModel.set('subtitle', 'Student Directory');
  viewModel.set('statusMessage', 'Ready');

  // Sample student data
  const students = [
    {
      name: 'John Doe',
      email: 'john.doe@example.com',
      grade: 'Grade: A'
    },
    {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      grade: 'Grade: A+'
    },
    {
      name: 'Bob Johnson',
      email: 'bob.johnson@example.com',
      grade: 'Grade: B+'
    },
    {
      name: 'Alice Williams',
      email: 'alice.williams@example.com',
      grade: 'Grade: A'
    },
    {
      name: 'Charlie Brown',
      email: 'charlie.brown@example.com',
      grade: 'Grade: B'
    },
    {
      name: 'Diana Prince',
      email: 'diana.prince@example.com',
      grade: 'Grade: A+'
    },
    {
      name: 'Ethan Hunt',
      email: 'ethan.hunt@example.com',
      grade: 'Grade: A-'
    },
    {
      name: 'Fiona Green',
      email: 'fiona.green@example.com',
      grade: 'Grade: B+'
    }
  ];

  viewModel.set('students', students);
  viewModel.set('studentCount', `Total Students: ${students.length}`);

  // Event handlers
  viewModel.onAddStudent = function() {
    const currentStudents = this.get('students');
    const newStudent = {
      name: `New Student ${currentStudents.length + 1}`,
      email: `student${currentStudents.length + 1}@example.com`,
      grade: 'Grade: Pending'
    };

    currentStudents.push(newStudent);
    this.set('students', currentStudents);
    this.set('studentCount', `Total Students: ${currentStudents.length}`);
    this.set('statusMessage', `Added: ${newStudent.name}`);

    console.log('Student added:', newStudent);
  };

  viewModel.onRefreshList = function() {
    this.set('statusMessage', 'List refreshed at ' + new Date().toLocaleTimeString());
    console.log('Student list refreshed');
  };

  viewModel.onBackToHome = function() {
    console.log('Navigation to home requested');
    // In a real app, this would trigger navigation
  };

  // Bind to page
  page.bindingContext = viewModel;

  console.log(`Loaded student list with ${students.length} students`);
}

exports.onNavigatingTo = onNavigatingTo;
