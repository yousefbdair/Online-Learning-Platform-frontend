import { Category, Course, EnrollmentRecord, Instructor, Lesson, User } from '../models/models';

/**
 * Mock "API" data. Replace the services that use this file with HttpClient
 * calls when the real backend is ready.
 */

export const CATEGORIES: Category[] = [
  { id: 1, name: 'Web Development', icon: '🌐' },
  { id: 2, name: 'Programming', icon: '💻' },
  { id: 3, name: 'Data & Analytics', icon: '📊' },
  { id: 4, name: 'Design', icon: '🎨' },
  { id: 5, name: 'Business', icon: '💼' },
];

export const INSTRUCTORS: Instructor[] = [
  { id: 1, name: 'Sarah Johnson', title: 'Senior Web Developer' },
  { id: 2, name: 'Omar Khalid', title: 'Software Engineer' },
  { id: 3, name: 'Lina Haddad', title: 'Data Scientist' },
  { id: 4, name: 'Daniel Brooks', title: 'UX Designer' },
];

function lessons(courseId: number, titles: string[]): Lesson[] {
  return titles.map((title, i) => ({
    id: courseId * 100 + i + 1,
    title,
    duration: `${10 + ((i * 7) % 20)} min`,
    description:
      `In this lesson you will learn about ${title.toLowerCase()} through clear explanations ` +
      `and hands-on examples that you can follow at your own pace.`,
    materials: [
      `${title} - slides (PDF)`,
      `${title} - practice exercise`,
      'Further reading and useful links',
    ],
  }));
}

export const COURSES: Course[] = [
  {
    id: 1,
    title: 'Web Development',
    summary: 'Learn HTML, CSS and modern web development.',
    description:
      'Build real websites from scratch. You will start with the structure of a web page, style it ' +
      'with modern CSS, make it responsive, and add interactivity with JavaScript.',
    image: '/img/course_img3.jpg',
    categoryId: 1,
    instructorId: 1,
    price: 49.99,
    duration: '8 weeks',
    level: 'Beginner',
    published: true,
    featured: true,
    createdAt: '2026-01-10',
    objectives: [
      'Build semantic HTML pages',
      'Style layouts with CSS Flexbox and Grid',
      'Create responsive designs for any screen',
      'Add interactivity with JavaScript',
    ],
    prerequisites: ['A computer with internet access', 'No prior coding experience needed'],
    lessons: lessons(1, [
      'Introduction to the Web',
      'HTML Fundamentals',
      'Styling with CSS',
      'Responsive Layouts',
      'JavaScript Basics',
    ]),
  },
  {
    id: 2,
    title: 'Programming Fundamentals',
    summary: 'Learn the basics of programming.',
    description:
      'Understand how programs work and how to think like a programmer. This course covers the ' +
      'core concepts shared by every language, with plenty of practice problems.',
    image: '/img/course_img2.jpg',
    categoryId: 2,
    instructorId: 2,
    price: 39.99,
    duration: '6 weeks',
    level: 'Beginner',
    published: true,
    featured: true,
    createdAt: '2026-02-05',
    objectives: [
      'Understand variables, data types and operators',
      'Control program flow with conditions and loops',
      'Write reusable functions',
      'Break problems down into small steps',
    ],
    prerequisites: ['Basic computer skills'],
    lessons: lessons(2, [
      'What is Programming?',
      'Variables and Data Types',
      'Conditions and Loops',
      'Functions',
      'Problem Solving Practice',
    ]),
  },
  {
    id: 3,
    title: 'Data Analysis',
    summary: 'Discover data analysis and visualization.',
    description:
      'Learn to turn raw data into insights. You will clean datasets, explore them with statistics, ' +
      'and present your findings with clear visualizations.',
    image: '/img/course_img1.jpg',
    categoryId: 3,
    instructorId: 3,
    price: 59.99,
    duration: '10 weeks',
    level: 'Intermediate',
    published: true,
    featured: true,
    createdAt: '2026-03-12',
    objectives: [
      'Clean and prepare real-world data',
      'Use descriptive statistics to explore data',
      'Build charts that communicate clearly',
      'Present findings to a non-technical audience',
    ],
    prerequisites: ['Basic math skills', 'Familiarity with spreadsheets'],
    lessons: lessons(3, [
      'Introduction to Data Analysis',
      'Cleaning and Preparing Data',
      'Exploring Data with Statistics',
      'Data Visualization',
      'Telling Stories with Data',
    ]),
  },
  {
    id: 4,
    title: 'UI/UX Design Essentials',
    summary: 'Design clean, user-friendly interfaces.',
    description:
      'Learn the principles behind great user experiences, from research and wireframes to ' +
      'polished interface designs and usability testing.',
    image: '/img/course_img3.jpg',
    categoryId: 4,
    instructorId: 4,
    price: 44.99,
    duration: '6 weeks',
    level: 'Beginner',
    published: true,
    featured: false,
    createdAt: '2026-05-20',
    objectives: [
      'Apply core UX principles',
      'Create wireframes and prototypes',
      'Choose colors and typography with confidence',
      'Test designs with real users',
    ],
    prerequisites: ['Interest in design', 'No tools experience required'],
    lessons: lessons(4, [
      'Principles of Good Design',
      'User Research Basics',
      'Wireframing',
      'Visual Design',
      'Usability Testing',
    ]),
  },
  {
    id: 5,
    title: 'JavaScript in Depth',
    summary: 'Go beyond the basics of modern JavaScript.',
    description:
      'Master the language of the web. Dive into functions, objects, asynchronous code and the ' +
      'patterns used in professional front-end projects.',
    image: '/img/course_img2.jpg',
    categoryId: 1,
    instructorId: 1,
    price: 54.99,
    duration: '8 weeks',
    level: 'Intermediate',
    published: true,
    featured: false,
    createdAt: '2026-07-08',
    objectives: [
      'Understand scope, closures and the event loop',
      'Work with objects, arrays and modules',
      'Handle asynchronous code with promises and async/await',
      'Fetch and display data from APIs',
    ],
    prerequisites: ['Basic HTML and CSS', 'Some programming experience'],
    lessons: lessons(5, [
      'Modern JavaScript Syntax',
      'Functions and Closures',
      'Objects and Arrays',
      'Asynchronous JavaScript',
      'Working with APIs',
    ]),
  },
  {
    id: 6,
    title: 'Python for Beginners',
    summary: 'Start programming with the friendliest language.',
    description:
      'A gentle introduction to Python. Write your first scripts, automate small tasks and learn ' +
      'the foundations you need for data, web or automation work.',
    image: '/img/course_img1.jpg',
    categoryId: 2,
    instructorId: 2,
    price: 34.99,
    duration: '5 weeks',
    level: 'Beginner',
    published: true,
    featured: false,
    createdAt: '2026-09-14',
    objectives: [
      'Write and run Python scripts',
      'Use lists, dictionaries and strings',
      'Read and write files',
      'Automate everyday tasks',
    ],
    prerequisites: ['No prior experience needed'],
    lessons: lessons(6, [
      'Getting Started with Python',
      'Strings, Lists and Dictionaries',
      'Control Flow',
      'Working with Files',
    ]),
  },
  {
    id: 7,
    title: 'Business Analytics',
    summary: 'Make better business decisions with data.',
    description:
      'Learn how companies use data to measure performance, spot trends and make decisions. ' +
      'Includes practical case studies and dashboards.',
    image: '/img/course_img1.jpg',
    categoryId: 5,
    instructorId: 3,
    price: 64.99,
    duration: '9 weeks',
    level: 'Intermediate',
    published: true,
    featured: false,
    createdAt: '2026-10-22',
    objectives: [
      'Define and track meaningful KPIs',
      'Analyze sales and customer data',
      'Build simple dashboards',
      'Support decisions with evidence',
    ],
    prerequisites: ['Basic spreadsheet skills', 'Basic statistics'],
    lessons: lessons(7, [
      'Business Metrics and KPIs',
      'Analyzing Sales Data',
      'Customer Segmentation',
      'Building Dashboards',
    ]),
  },
  {
    // Unpublished on purpose: used to demonstrate the "course unavailable" state.
    id: 8,
    title: 'Machine Learning Foundations',
    summary: 'Coming soon: the core ideas behind machine learning.',
    description:
      'An introduction to machine learning concepts, from regression to classification and model ' +
      'evaluation. This course is not published yet.',
    image: '/img/course_img1.jpg',
    categoryId: 3,
    instructorId: 3,
    price: 79.99,
    duration: '12 weeks',
    level: 'Advanced',
    published: false,
    featured: false,
    createdAt: '2026-11-10',
    objectives: ['Understand supervised learning', 'Train and evaluate simple models'],
    prerequisites: ['Python programming', 'Basic statistics'],
    lessons: lessons(8, ['What is Machine Learning?', 'Linear Regression', 'Classification']),
  },
];

// NOTE: plain-text passwords are only acceptable here because this is mock data.
export const SEED_USERS: User[] = [
  {
    id: 1,
    fullName: 'Admin',
    email: 'admin@edulearn.com',
    phone: '0000000000',
    password: 'admin123',
    role: 'admin',
  },
  {
    id: 2,
    fullName: 'Demo Student',
    email: 'student@edulearn.com',
    phone: '0790000000',
    password: 'student123',
    role: 'student',
  },
];

export const SEED_ENROLLMENTS: EnrollmentRecord[] = [
  {
    id: 1,
    userId: 2,
    courseId: 1,
    enrolledAt: '2026-10-20T10:00:00.000Z',
    completedLessonIds: [101, 102],
    lastLessonId: 102,
  },
];
