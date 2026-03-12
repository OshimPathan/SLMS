/**
 * seed.js — SmartLib MongoDB Seed
 * Run: node src/seed.js   (from the backend/ directory)
 */
require('dotenv').config();
const bcrypt         = require('bcrypt');
const QRCode         = require('qrcode');
const { connectDB }  = require('./db');
const User           = require('./models/User');
const Category       = require('./models/Category');
const Book           = require('./models/Book');
const LibrarySetting = require('./models/LibrarySetting');
const Counter        = require('./models/Counter');

async function seed() {
  await connectDB();
  console.log('\n🌱 Seeding SmartLib MongoDB database...\n');

  // ─── Clear existing data ─────────────────────────────────────────────────
  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Book.deleteMany({}),
    LibrarySetting.deleteMany({}),
    Counter.deleteMany({}),
  ]);
  console.log('✔  Cleared existing seed data');

  // ─── Library Settings ────────────────────────────────────────────────────
  const defaultSettings = [
    { settingKey: 'fine_per_day',            settingValue: '0.50',    description: 'Fine charged per overdue day (USD)' },
    { settingKey: 'max_borrow_days',         settingValue: '14',      description: 'Default loan period in days' },
    { settingKey: 'max_renewals',            settingValue: '2',       description: 'Max renewal count per issue' },
    { settingKey: 'renewal_days',            settingValue: '7',       description: 'Days added per renewal' },
    { settingKey: 'reservation_expiry_days', settingValue: '3',       description: 'Days before uncollected reservation expires' },
    { settingKey: 'max_books_per_student',   settingValue: '3',       description: 'Max simultaneous borrows for students' },
    { settingKey: 'max_books_per_staff',     settingValue: '5',       description: 'Max simultaneous borrows for staff' },
    { settingKey: 'overdue_reminder_days',   settingValue: '1',       description: 'Days before due date to send reminder' },
    { settingKey: 'library_name',            settingValue: 'SmartLib', description: 'Library display name' },
    { settingKey: 'library_email',           settingValue: '',        description: 'Library contact email' },
  ];
  await LibrarySetting.insertMany(defaultSettings);
  console.log('✔  Library settings seeded');

  // ─── Admin User ──────────────────────────────────────────────────────────
  const adminHash = await bcrypt.hash('admin123', 12);
  const admin = await User.create({
    name:         'Admin User',
    email:        'admin@smartlib.edu',
    passwordHash:  adminHash,
    role:         'admin',
    staffId:      'ADM-001',
    department:   'Administration',
  });

  // ─── Staff Users ─────────────────────────────────────────────────────────
  const staffHash = await bcrypt.hash('staff123', 12);
  await User.create({ name: 'Sarah Johnson', email: 'sarah@smartlib.edu',   passwordHash: staffHash, role: 'staff', staffId: 'STF-001', department: 'Library Services' });
  await User.create({ name: 'Michael Chen',  email: 'michael@smartlib.edu', passwordHash: staffHash, role: 'staff', staffId: 'STF-002', department: 'Cataloging' });

  // ─── Student Users ────────────────────────────────────────────────────────
  const studHash = await bcrypt.hash('student123', 12);
  await User.create({ name: 'Alice Brown',    email: 'alice@student.edu',   passwordHash: studHash, role: 'student', studentId: 'STU-2024-001', department: 'Computer Science' });
  await User.create({ name: 'Bob Wilson',     email: 'bob@student.edu',     passwordHash: studHash, role: 'student', studentId: 'STU-2024-002', department: 'Mathematics' });
  await User.create({ name: 'Carol Davis',    email: 'carol@student.edu',   passwordHash: studHash, role: 'student', studentId: 'STU-2024-003', department: 'Literature' });
  await User.create({ name: 'David Martinez', email: 'david@student.edu',   passwordHash: studHash, role: 'student', studentId: 'STU-2024-004', department: 'Physics' });
  await User.create({ name: 'Emma Thompson',  email: 'emma@student.edu',    passwordHash: studHash, role: 'student', studentId: 'STU-2024-005', department: 'Data Science' });
  console.log('✔  Users seeded (1 admin, 2 staff, 5 students)');

  // ─── Categories ───────────────────────────────────────────────────────────
  const categoryData = [
    { name: 'Computer Science', color: '#6366f1', icon: 'Monitor',    description: 'Programming, algorithms, software engineering' },
    { name: 'Artificial Intelligence', color: '#8b5cf6', icon: 'Brain', description: 'ML, deep learning, neural networks' },
    { name: 'Data Science',     color: '#06b6d4', icon: 'BarChart2',  description: 'Statistics, data analysis, visualization' },
    { name: 'Networking',       color: '#10b981', icon: 'Wifi',       description: 'Computer networks and security' },
    { name: 'Mathematics',      color: '#f59e0b', icon: 'Calculator', description: 'Calculus, algebra, statistics' },
    { name: 'Literature',       color: '#ec4899', icon: 'BookOpen',   description: 'Fiction, poetry, classic novels' },
    { name: 'History & Society',color: '#f97316', icon: 'Globe',      description: 'History, sociology, cultural studies' },
  ];
  const categories = [];
  for (const c of categoryData) {
    const cat = await Category.create({ ...c, createdBy: admin._id });
    categories.push(cat);
  }
  console.log(`✔  Categories seeded (${categories.length})`);

  // Build a simple name → ObjectId map
  const catMap = {};
  categories.forEach(c => { catMap[c.name] = c._id; });

  // ─── Books ────────────────────────────────────────────────────────────────
  const bookData = [
    // [title, author, isbn, categoryName, publisher, edition, copies, shelf, description, tags]
    ['Introduction to Algorithms', 'Thomas H. Cormen', '978-0262033848', 'Computer Science',
     'MIT Press', '4th', 5, 'A-101', 'Classic CS algorithms textbook', ['algorithms', 'cs']],

    ['Clean Code', 'Robert C. Martin', '978-0132350884', 'Computer Science',
     'Prentice Hall', '1st', 3, 'A-102', 'A handbook of agile software craftsmanship', ['software', 'clean-code']],

    ['Artificial Intelligence: A Modern Approach', 'Stuart Russell', '978-0136042594', 'Artificial Intelligence',
     'Pearson', '4th', 4, 'B-201', 'Comprehensive AI textbook', ['ai', 'machine-learning']],

    ['Python for Data Science Handbook', 'Jake VanderPlas', '978-1491912058', 'Data Science',
     "O'Reilly", '1st', 6, 'C-301', 'Python data science tools and techniques', ['python', 'data-science']],

    ['Computer Networks', 'Andrew S. Tanenbaum', '978-0132126953', 'Networking',
     'Pearson', '5th', 3, 'D-401', 'Comprehensive networking guide', ['networking', 'protocols']],

    ['Calculus: Early Transcendentals', 'James Stewart', '978-1285741550', 'Mathematics',
     'Cengage', '8th', 5, 'E-501', 'Standard calculus textbook', ['calculus', 'mathematics']],

    ['To Kill a Mockingbird', 'Harper Lee', '978-0061935466', 'Literature',
     'HarperCollins', '1st', 4, 'F-601', 'Classic American novel', ['fiction', 'classic']],

    ['Sapiens', 'Yuval Noah Harari', '978-0062316097', 'History & Society',
     'Harper', '1st', 3, 'G-701', 'A brief history of humankind', ['history', 'society']],

    ['Deep Learning', 'Ian Goodfellow', '978-0262035613', 'Artificial Intelligence',
     'MIT Press', '1st', 2, 'B-202', 'Deep learning comprehensive guide', ['deep-learning', 'ai']],

    ['Data Structures and Algorithm Analysis', 'Mark Allen Weiss', '978-0132576277', 'Computer Science',
     'Pearson', '3rd', 4, 'A-103', 'DS and algorithms in C++', ['algorithms', 'data-structures']],

    ['The Great Gatsby', 'F. Scott Fitzgerald', '978-0743273565', 'Literature',
     'Scribner', '1st', 5, 'F-602', 'Classic American fiction', ['fiction', 'classic']],

    ['Linear Algebra and Its Applications', 'David C. Lay', '978-0321982384', 'Mathematics',
     'Pearson', '5th', 4, 'E-502', 'Linear algebra textbook', ['linear-algebra', 'mathematics']],

    ['Network Security Essentials', 'William Stallings', '978-0134527338', 'Networking',
     'Pearson', '6th', 3, 'D-402', 'Network security fundamentals', ['security', 'networking']],

    ['Machine Learning', 'Tom M. Mitchell', '978-0070428072', 'Artificial Intelligence',
     'McGraw-Hill', '1st', 2, 'B-203', 'Introduction to machine learning', ['machine-learning', 'ai']],

    ['Statistics for Data Science', 'Peter Bruce', '978-1492072942', 'Data Science',
     "O'Reilly", '2nd', 3, 'C-302', 'Practical statistics for data scientists', ['statistics', 'data-science']],
  ];

  // Some books have eBook URLs (for demo purposes)
  const ebookUrls = {
    'Clean Code': 'https://archive.org/details/clean-code-demo',
    'Python for Data Science Handbook': 'https://jakevdp.github.io/PythonDataScienceHandbook/',
    'Deep Learning': 'https://www.deeplearningbook.org/',
    'Sapiens': 'https://archive.org/details/sapiens-demo',
  };

  let booksCreated = 0;
  for (const [title, author, isbn, catName, publisher, edition, copies, shelf, description, tags] of bookData) {
    const qrData = JSON.stringify({ title, author, isbn });
    const qrCode = await QRCode.toDataURL(qrData);
    const ebookUrl = ebookUrls[title] || null;
    await Book.create({
      title, author, isbn,
      category:       catMap[catName],
      publisher,
      edition,
      language:       'English',
      totalCopies:    copies,
      availableCopies: copies,
      shelfLocation:  shelf,
      description,
      qrCode,
      condition:      'good',
      tags,
      addedBy:        admin._id,
      ...(ebookUrl ? { ebookUrl, hasEbook: true } : {}),
    });
    booksCreated++;
  }

  // Update bookCount on each category
  for (const cat of categories) {
    const count = await Book.countDocuments({ category: cat._id });
    await Category.findByIdAndUpdate(cat._id, { bookCount: count });
  }

  console.log(`✔  Books seeded (${booksCreated})`);

  console.log('\n✅ Seeding complete!\n');
  console.log('Test credentials:');
  console.log('  Admin:   admin@smartlib.edu   / admin123');
  console.log('  Staff:   sarah@smartlib.edu   / staff123');
  console.log('  Student: alice@student.edu    / student123\n');
  process.exit(0);
}

seed().catch(err => {
  console.error('Seed error:', err);
  process.exit(1);
});
