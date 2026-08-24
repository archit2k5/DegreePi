import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { connectDB } from './config/db.js';
import { College } from './models/College.js';
import { User } from './models/User.js';
import { Course } from './models/Course.js';
import { Note } from './models/Note.js';
import { Lecture } from './models/Lecture.js';
import { UserActivity } from './models/UserActivity.js';

dotenv.config();

const sampleColleges = [
  {
    name: 'Massachusetts Institute of Technology',
    slug: 'mit',
    branding: {
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/0c/MIT_logo.svg/320px-MIT_logo.svg.png',
      primaryColor: '#A31F34', // Cardinal Red
      accentColor: '#4b5563', // Charcoal Gray
      tagline: 'Mens et Manus — Mind and Hand',
      description: 'World-renowned research university pioneering science, engineering, and artificial intelligence education.',
    },
  },
  {
    name: 'Stanford University',
    slug: 'stanford',
    branding: {
      logoUrl: 'https://identity.stanford.edu/wp-content/uploads/sites/3/2020/06/block-s-right.png',
      primaryColor: '#8C1515', // Cardinal Red
      accentColor: '#007C92', // Pacific Teal
      tagline: 'Die Luft der Freiheit weht — The wind of freedom blows',
      description: 'Leading institution in innovation, computer science, biomedical engineering, and entrepreneurship.',
    },
  },
  {
    name: 'UC Berkeley',
    slug: 'berkeley',
    branding: {
      logoUrl: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a1/Seal_of_University_of_California%2C_Berkeley.svg/320px-Seal_of_University_of_California%2C_Berkeley.svg.png',
      primaryColor: '#003262', // Berkeley Blue
      accentColor: '#FDB515', // California Gold
      tagline: 'Fiat Lux — Let there be light',
      description: 'The premier public university driving breakthroughs in distributed systems, AI, and social sciences.',
    },
  },
  {
    name: 'IIT Delhi',
    slug: 'iitd',
    branding: {
      logoUrl: 'https://upload.wikimedia.org/wikipedia/en/thumb/f/fd/Indian_Institute_of_Technology_Delhi_Logo.svg/320px-Indian_Institute_of_Technology_Delhi_Logo.svg.png',
      primaryColor: '#C0392B', // IIT Rust
      accentColor: '#1E3A8A', // Tech Navy
      tagline: 'Excellence in Scientific Research & Engineering',
      description: 'India’s foremost institute of technological excellence, computer science research, and engineering leadership.',
    },
  },
];

async function seed() {
  try {
    console.log('[Seed] Connecting to MongoDB...');
    await connectDB();

    console.log('[Seed] Clearing existing collections...');
    await Promise.all([
      College.deleteMany({}),
      User.deleteMany({}),
      Course.deleteMany({}),
      Note.deleteMany({}),
      Lecture.deleteMany({}),
      UserActivity.deleteMany({}),
    ]);

    console.log('[Seed] Creating colleges...');
    const createdColleges = await College.insertMany(sampleColleges);
    const mit = createdColleges.find((c) => c.slug === 'mit');
    const stanford = createdColleges.find((c) => c.slug === 'stanford');
    const berkeley = createdColleges.find((c) => c.slug === 'berkeley');
    const iitd = createdColleges.find((c) => c.slug === 'iitd');

    console.log('[Seed] Creating demo users...');
    const hashedPass = await bcrypt.hash('password123', 10);

    const usersData = [
      {
        name: 'MIT Admin',
        email: 'admin@mit.edu',
        passwordHash: hashedPass,
        role: 'admin',
        collegeId: mit._id,
      },
      {
        name: 'Prof. Erik Demaine',
        email: 'instructor@mit.edu',
        passwordHash: hashedPass,
        role: 'instructor',
        collegeId: mit._id,
      },
      {
        name: 'Alice Student',
        email: 'alice@mit.edu',
        passwordHash: hashedPass,
        role: 'student',
        collegeId: mit._id,
      },
      {
        name: 'Prof. Andrew Ng',
        email: 'instructor@stanford.edu',
        passwordHash: hashedPass,
        role: 'instructor',
        collegeId: stanford._id,
      },
      {
        name: 'Prof. John DeNero',
        email: 'instructor@berkeley.edu',
        passwordHash: hashedPass,
        role: 'instructor',
        collegeId: berkeley._id,
      },
    ];

    const createdUsers = await User.insertMany(usersData);
    const mitInstructor = createdUsers.find((u) => u.email === 'instructor@mit.edu');
    const stanfordInstructor = createdUsers.find((u) => u.email === 'instructor@stanford.edu');
    const berkeleyInstructor = createdUsers.find((u) => u.email === 'instructor@berkeley.edu');

    console.log('[Seed] Creating courses...');
    const coursesData = [
      // MIT Courses
      {
        title: 'Introduction to Algorithms',
        code: '6.006',
        department: 'Computer Science',
        description: 'Mathematical foundations of computation, asymptotic analysis, divide and conquer, dynamic programming, and graph search algorithms.',
        collegeId: mit._id,
      },
      {
        title: 'Linear Algebra & Applications',
        code: '18.06',
        department: 'Mathematics',
        description: 'Vector spaces, determinants, eigenvalues and eigenvectors, singular value decomposition, and positive definite matrices with Prof. Gilbert Strang.',
        collegeId: mit._id,
      },
      {
        title: 'Classical Mechanics',
        code: '8.01SC',
        department: 'Physics',
        description: 'Newtonian mechanics, momentum, conservation laws, rotational motion, gravitation, and harmonic oscillators.',
        collegeId: mit._id,
      },

      // Stanford Courses
      {
        title: 'Machine Learning',
        code: 'CS229',
        department: 'Computer Science',
        description: 'Comprehensive graduate-level overview of supervised and unsupervised learning, deep representations, SVMs, clustering, and reinforcement learning.',
        collegeId: stanford._id,
      },
      {
        title: 'Deep Learning for Computer Vision',
        code: 'CS231n',
        department: 'Computer Science',
        description: 'Convolutional neural networks, object detection, generative modeling, vision transformers, and attention mechanisms.',
        collegeId: stanford._id,
      },

      // UC Berkeley Courses
      {
        title: 'Structure & Interpretation of Computer Programs',
        code: 'CS61A',
        department: 'Computer Science',
        description: 'Abstraction techniques, recursion, object-oriented programming, interpreters, and functional programming paradigms.',
        collegeId: berkeley._id,
      },
      {
        title: 'Introduction to Artificial Intelligence',
        code: 'CS188',
        department: 'Computer Science',
        description: 'Informed search, adversarial games, Markov decision processes, reinforcement learning, Bayes nets, and hidden Markov models.',
        collegeId: berkeley._id,
      },

      // IIT Delhi Courses
      {
        title: 'Data Structures and Algorithms',
        code: 'COL106',
        department: 'Computer Science',
        description: 'Trees, balanced search structures, heaps, hashing, amortized analysis, and graph processing algorithms.',
        collegeId: iitd._id,
      },
    ];

    const createdCourses = await Course.insertMany(coursesData);
    const mitAlgo = createdCourses.find((c) => c.code === '6.006');
    const mitLinAlg = createdCourses.find((c) => c.code === '18.06');
    const stanfordML = createdCourses.find((c) => c.code === 'CS229');
    const berkeley61A = createdCourses.find((c) => c.code === 'CS61A');

    console.log('[Seed] Creating sample notes...');
    const notesData = [
      {
        title: 'Lecture 1 Notes: Algorithmic Thinking, Peak Finding',
        collegeId: mit._id,
        courseId: mitAlgo._id,
        fileUrl: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec01/',
        fileType: 'application/pdf',
        fileSize: 1048576,
        uploadedBy: mitInstructor._id,
      },
      {
        title: 'Lecture 2 Notes: Models of Computation, Document Distance',
        collegeId: mit._id,
        courseId: mitAlgo._id,
        fileUrl: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/mit6_006f11_lec02/',
        fileType: 'application/pdf',
        fileSize: 850000,
        uploadedBy: mitInstructor._id,
      },
      {
        title: 'Comprehensive Linear Algebra Handbook (Strang Summary)',
        collegeId: mit._id,
        courseId: mitLinAlg._id,
        fileUrl: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/resources/mit18_06s10_summary/',
        fileType: 'application/pdf',
        fileSize: 2400000,
        uploadedBy: mitInstructor._id,
      },
      {
        title: 'Supervised Learning & Gradient Descent Formulas',
        collegeId: stanford._id,
        courseId: stanfordML._id,
        fileUrl: 'https://cs229.stanford.edu/notes2022fall/cs229-notes1.pdf',
        fileType: 'application/pdf',
        fileSize: 1540000,
        uploadedBy: stanfordInstructor._id,
      },
      {
        title: 'Python Environments, Recursion & Higher-Order Functions',
        collegeId: berkeley._id,
        courseId: berkeley61A._id,
        fileUrl: 'https://composingprograms.com/',
        fileType: 'application/pdf',
        fileSize: 920000,
        uploadedBy: berkeleyInstructor._id,
      },
    ];

    await Note.insertMany(notesData);

    console.log('[Seed] Creating sample YouTube video lectures...');
    const lecturesData = [
      // MIT 6.006 Lectures
      {
        title: 'Lec 1 | MIT 6.006 Introduction to Algorithms: Peak Finding',
        collegeId: mit._id,
        courseId: mitAlgo._id,
        youtubeVideoId: 'HtSuA80QTyo',
        durationSeconds: 3180,
        description: 'Introduction to algorithmic thinking and 1D/2D Peak Finding algorithms with runtime asymptotic analysis.',
        order: 1,
      },
      {
        title: 'Lec 2 | MIT 6.006: Models of Computation & Python Cost Model',
        collegeId: mit._id,
        courseId: mitAlgo._id,
        youtubeVideoId: 'Zc54gFhdpLA',
        durationSeconds: 3050,
        description: 'Random Access Machine model, Pointer Machine model, and asymptotic comparison.',
        order: 2,
      },
      {
        title: 'Lec 3 | MIT 6.006: Insertion Sort, Merge Sort',
        collegeId: mit._id,
        courseId: mitAlgo._id,
        youtubeVideoId: 'Kg4bqm1hzMQ',
        durationSeconds: 3200,
        description: 'Divide and conquer sorting algorithms, recurrence trees, and merge subroutine.',
        order: 3,
      },

      // MIT 18.06 Linear Algebra Lectures
      {
        title: 'Lec 1 | MIT 18.06 Linear Algebra: The Geometry of Linear Equations',
        collegeId: mit._id,
        courseId: mitLinAlg._id,
        youtubeVideoId: 'QVKj3LADCnA',
        durationSeconds: 2390,
        description: 'Row and column pictures of matrix equations Ax = b with Prof. Gilbert Strang.',
        order: 1,
      },
      {
        title: 'Lec 2 | MIT 18.06: Elimination with Matrices',
        collegeId: mit._id,
        courseId: mitLinAlg._id,
        youtubeVideoId: 'FX4C-JpTFgY',
        durationSeconds: 2860,
        description: 'Gaussian elimination, matrix multiplication operations, and inverse matrices.',
        order: 2,
      },

      // Stanford CS229 Lectures
      {
        title: 'Lecture 1: Introduction to Machine Learning | Stanford CS229 (Autumn 2018)',
        collegeId: stanford._id,
        courseId: stanfordML._id,
        youtubeVideoId: 'jGwO_UgTS7I',
        durationSeconds: 4620,
        description: 'Overview of supervised learning, linear regression, cost function, and gradient descent by Andrew Ng.',
        order: 1,
      },
      {
        title: 'Lecture 2: Linear Regression and Gradient Descent | Stanford CS229',
        collegeId: stanford._id,
        courseId: stanfordML._id,
        youtubeVideoId: '4b4MUYve_U8',
        durationSeconds: 4780,
        description: 'Batch and stochastic gradient descent, the normal equation, and matrix derivatives.',
        order: 2,
      },

      // UC Berkeley CS61A Lectures
      {
        title: 'CS 61A Fall 2020 Lecture 1: Welcome & Course Overview',
        collegeId: berkeley._id,
        courseId: berkeley61A._id,
        youtubeVideoId: 'x3e_hYdY5mI',
        durationSeconds: 2950,
        description: 'Functions, expressions, names, call expressions, and python programming model.',
        order: 1,
      },
    ];

    await Lecture.insertMany(lecturesData);

    console.log('\n========================================');
    console.log('✅ Database seeded successfully!');
    console.log('Sample Accounts (Password: password123):');
    console.log('  • Admin (MIT): admin@mit.edu');
    console.log('  • Instructor (MIT): instructor@mit.edu');
    console.log('  • Student (MIT): alice@mit.edu');
    console.log('  • Instructor (Stanford): instructor@stanford.edu');
    console.log('========================================\n');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  }
}

seed();
