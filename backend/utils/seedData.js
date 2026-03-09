const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Course = require('./models/Course');

// Sample data
const sampleUsers = [
  {
    name: 'Admin User',
    email: 'admin@lms.com',
    password: 'password123',
    role: 'admin'
  },
  {
    name: 'John Instructor',
    email: 'instructor@lms.com',
    password: 'password123',
    role: 'instructor'
  },
  {
    name: 'Student Demo',
    email: 'student@lms.com',
    password: 'password123',
    role: 'student'
  }
];

const sampleCourses = [
  {
    title: 'Web Development Bootcamp',
    description: 'Learn HTML, CSS, JavaScript and modern web development frameworks. Build real-world projects.',
    category: 'Development',
    level: 'Beginner',
    price: 99.99,
    discountPrice: 49.99,
    tags: ['web', 'development', 'javascript', 'html', 'css'],
    whatYouWillLearn: [
      'Build responsive websites',
      'Master JavaScript fundamentals',
      'Work with modern frameworks',
      'Create full-stack applications'
    ],
    lessons: [
      {
        title: 'HTML Basics',
        description: 'Learn the fundamentals of HTML',
        videoUrl: 'https://www.youtube.com/embed/UB1O30fR-EE',
        duration: 45,
        order: 1,
        isFree: true,
       resources: [
          { title: 'HTML Cheat Sheet', url: '#', type: 'pdf' },
          { title: 'Exercise Files', url: '#', type: 'zip' }
        ],
        quiz: {
          questions: [
            {
              question: 'What does HTML stand for?',
              options: ['Hyper Text Markup Language', 'High Tech Modern Language', 'Hyper Transfer Markup Language'],
              correctAnswer: 0,
              points: 1
            },
            {
              question: 'Which tag is used for the largest heading?',
              options: ['<heading>', '<h1>', '<header>'],
              correctAnswer: 1,
              points: 1
            },
            {
              question: 'Which attribute is used to create a hyperlink?',
              options: ['src', 'link', 'href'],
              correctAnswer: 2,
              points: 1
            }
          ]
        }
      },
      {
        title: 'CSS Fundamentals',
        description: 'Style your websites with CSS',
        videoUrl: 'https://www.youtube.com/embed/1Rs2ND1ryYc',
        duration: 60,
        order: 2,
       resources: [
          { title: 'CSS Cheat Sheet', url: '#', type: 'pdf' }
        ]
      },
      {
        title: 'JavaScript Essentials',
        description: 'Make your websites interactive',
        videoUrl: 'https://www.youtube.com/embed/W6NZfCO5SIk',
        duration: 75,
        order: 3,
       resources: [
          { title: 'JS Exercises', url: '#', type: 'zip' }
        ]
      }
    ]
  },
  {
    title: 'Python Programming Bootcamp',
    description: 'Master Python from basics to advanced topics including OOP and file handling.',
    category: 'Development',
    level: 'All Levels',
    price: 89.99,
    discountPrice: 39.99,
    tags: ['python', 'programming', 'backend'],
    whatYouWillLearn: [
      'Python syntax and basics',
      'Object-oriented programming',
      'File handling and exceptions',
      'Working with libraries'
    ],
    lessons: [
      {
        title: 'Python Basics',
        videoUrl: 'https://www.youtube.com/embed/_uQrJ0TkZlc',
        duration: 50,
        order: 1,
        isFree: true
      },
      {
        title: 'Data Structures',
        videoUrl: 'https://www.youtube.com/embed/kqtD5dpn9C8',
        duration: 65,
        order: 2
      },
      {
        title: 'Functions & Modules',
        videoUrl: 'https://www.youtube.com/embed/9Os0o3wzS_I',
        duration: 55,
        order: 3
      }
    ]
  },
  {
    title: 'Machine Learning A-Z',
    description: 'Learn to create AI and Machine Learning models. Master supervised and unsupervised learning.',
    category: 'Data Science',
    level: 'Intermediate',
    price: 129.99,
    discountPrice: 79.99,
    tags: ['machine learning', 'ai', 'python', 'data science'],
    whatYouWillLearn: [
      'Machine Learning fundamentals',
      'Supervised and Unsupervised Learning',
      'Neural Networks',
      'Deep Learning basics'
    ],
    lessons: [
      {
        title: 'Introduction to ML',
        videoUrl: 'https://www.youtube.com/embed/GwIo9gDZCVQ',
        duration: 40,
        order: 1,
        isFree: true
      },
      {
        title: 'Supervised Learning',
        videoUrl: 'https://www.youtube.com/embed/4qJaSmVhP1U',
        duration: 70,
        order: 2
      },
      {
        title: 'Neural Networks',
        videoUrl: 'https://www.youtube.com/embed/aircAruvnKk',
        duration: 80,
        order: 3
      }
    ]
  }
];

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/lms-platform', {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    console.log('🗑️  Clearing existing data...');
    await User.deleteMany({});
    await Course.deleteMany({});

    // Create users
    console.log('👥 Creating users...');
    const createdUsers = [];
    
    for (const userData of sampleUsers) {
      const user = await User.create(userData);
      createdUsers.push(user);
      console.log(`   ✓ Created user: ${user.email} (${user.role})`);
    }

    // Create courses
    console.log('📚 Creating courses...');
    const instructorUser = createdUsers.find(u => u.role === 'instructor');
    
    for (const courseData of sampleCourses) {
      const course = await Course.create({
        ...courseData,
        instructor: instructorUser._id,
        isPublished: true
      });
      
      // Add to instructor's created courses
      instructorUser.createdCourses.push(course._id);
      
      console.log(`   ✓ Created course: ${course.title}`);
    }

    // Save instructor updates
    await instructorUser.save();

    // Enroll student in first course
    const studentUser = createdUsers.find(u => u.role === 'student');
    const firstCourse = await Course.findOne();
    
    studentUser.enrolledCourses.push({
      course: firstCourse._id,
      progress: 75,
      completedLessons: [
        { lessonId: 'lesson1', completedAt: new Date() }
      ]
    });
    await studentUser.save();
    
    firstCourse.totalEnrollments += 1;
    firstCourse.enrolledStudents.push(studentUser._id);
    await firstCourse.save();

    console.log('✓ Enrolled student in Web Development course');

    console.log('\n✅ Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Users: ${createdUsers.length}`);
    console.log(`   - Courses: ${sampleCourses.length}`);
    console.log(`   - Enrollments: 1`);
    
    console.log('\n🔐 Login Credentials:');
    console.log('   Admin: admin@lms.com / password123');
    console.log('   Instructor: instructor@lms.com / password123');
    console.log('   Student: student@lms.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

// Run seed
seedDatabase();
