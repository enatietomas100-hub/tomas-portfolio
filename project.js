const projects = {
  student: {
    number: '01', title: 'Student Management System', type: 'C++ · Data Structures',
    summary: 'A console-based student record manager built to practise data structures and record operations.',
    details: [
      'Uses a doubly linked list to store student records.',
      'Supports adding records at the beginning, end, or a chosen position.',
      'Supports updating, deleting, searching by unique student ID, and displaying records forward or backward.',
      'Includes a record count and basic statistics display.',
      'Stack, Queue, and Binary Search Tree menu items are placeholders and are not implemented yet.'
    ],
    stack: 'C++ · Doubly Linked List · Console application',
    repo: 'https://github.com/enatietomas100-hub/student-managment-'
  },
  bank: {
    number: '02', title: 'Bank Management System', type: 'SQL Server · Database Management',
    summary: 'A relational database coursework project for modelling common banking records and their relationships.',
    details: [
      'Organizes data into related tables such as employees, branches, customers, accounts, transactions, transfers, loans, and loan payments.',
      'Practises primary keys, foreign keys, and relationships between entities.',
      'Includes SQL operations such as creating tables and inserting, updating, deleting, and querying records.',
      'The ER diagram and normalization explanation should be included with the project documentation when published.'
    ],
    stack: 'Microsoft SQL Server · SQL · Relational database design',
    repo: 'https://github.com/enatietomas100-hub?tab=repositories'
  },
  web: {
    number: '03', title: 'Web Development Experiments', type: 'HTML · CSS · JavaScript',
    summary: 'A collection of web-development practice files and experiments hosted in the get_test GitHub repository.',
    details: [
      'Contains HTML, CSS, and JavaScript practice files.',
      'Includes small learning experiments and starter web pages.',
      'The repository is a learning workspace rather than a single finished application.'
    ],
    stack: 'HTML · CSS · JavaScript · GitHub',
    repo: 'https://github.com/enatietomas100-hub/get_test'
  },
  portfolio: {
    number: '04', title: 'Personal Developer Portfolio', type: 'HTML · CSS · JavaScript',
    summary: 'A responsive personal website for presenting skills, coursework, projects, and contact information.',
    details: [
      'Responsive layout for phones, tablets, and desktop screens.',
      'Includes About, Skills, Projects, Gallery, and Contact sections.',
      'Uses Supabase for visitor messages and optional online media storage.',
      'The source code for this portfolio is available in its GitHub repository.'
    ],
    stack: 'HTML · CSS · JavaScript · Supabase',
    repo: 'https://github.com/enatietomas100-hub/tomas-portfolio'
  }
};
const params = new URLSearchParams(location.search);
const project = projects[params.get('id')] || projects.student;
document.title = `${project.title} | Tomas`;
document.getElementById('projectNumber').textContent = project.number;
document.getElementById('projectTitle').textContent = project.title;
document.getElementById('projectType').textContent = project.type;
document.getElementById('projectSummary').textContent = project.summary;
document.getElementById('projectStack').textContent = project.stack;
const list = document.getElementById('projectDetails');
project.details.forEach(detail => { const li = document.createElement('li'); li.textContent = detail; list.append(li); });
document.getElementById('repoLink').href = project.repo;
document.getElementById('repoLink').textContent =
  params.get('id') === 'portfolio' ? 'Open this portfolio repository ↗' : 'Open project on GitHub ↗';
document.getElementById('year').textContent = new Date().getFullYear();
