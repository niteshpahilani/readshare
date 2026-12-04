const User = require('../models/User');
const Book = require('../models/Book');
const Category = require('../models/Category');
const Report = require('../models/Report');
const { getAreaCoordinates } = require('./locationData');

const CATEGORIES = [
  { name: 'School Books', description: 'Primary, secondary, Matric, O Level & A Level textbooks' },
  { name: 'University & College', description: 'Engineering, medical, business & undergraduate textbooks' },
  { name: 'Competitive Exams', description: 'MDCAT, ECAT, CSS, SAT & university entry test prep' },
  { name: 'Literature & Fiction', description: 'Novels, poetry, Urdu & English classics' },
  { name: 'Reference & General', description: 'Dictionaries, encyclopedias, self-help & skill guides' },
  { name: 'Children & Young Adult', description: 'Storybooks, early readers & illustrated learning books' },
  { name: 'Islamic & History', description: 'History, culture, biographies & Islamic studies' },
];

const findOrCreateUser = async (userData) => {
  const existing = await User.findOne({ email: userData.email.toLowerCase() });
  if (existing) return existing;
  return User.create(userData);
};

const seedInitialData = async ({ reset = false } = {}) => {
  if (reset) {
    await Report.deleteMany();
    await Book.deleteMany();
    await User.deleteMany();
    await Category.deleteMany();
  } else {
    const existingBooks = await Book.countDocuments();
    if (existingBooks > 0) return;
  }

  // Upsert categories safely so pre-existing categories never cause E11000 errors
  await Promise.all(
    CATEGORIES.map((cat) =>
      Category.updateOne({ name: cat.name }, { $setOnInsert: cat }, { upsert: true })
    )
  );

  const adminUser = await findOrCreateUser({
    name: 'Ayesha Siddiqui',
    email: 'admin@bookbridge.org',
    password: 'password123',
    phone: '03001234567',
    city: 'Karachi',
    role: 'admin',
  });

  const donorOne = await findOrCreateUser({
    name: 'Hamza Tariq',
    email: 'hamza@bookbridge.org',
    password: 'password123',
    phone: '03212345678',
    city: 'Karachi',
    role: 'user',
  });

  const donorTwo = await findOrCreateUser({
    name: 'Zainab Raza',
    email: 'zainab@bookbridge.org',
    password: 'password123',
    phone: '03339876543',
    city: 'Karachi',
    role: 'user',
  });

  const sampleBooks = [
    {
      title: 'Mathematics for Class 9 (Science Group)',
      author: 'Sindh Textbook Board',
      description:
        'Complete Class 9 Mathematics textbook prescribed for Karachi Board (BSEK). Clean pages with very light pencil markings on two exercise chapters. Ideal for students starting Matric Part 1.',
      category: 'School Books',
      condition: 'Good',
      image:
        'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=800&q=80',
      user: donorOne._id,
      phone: '03212345678',
      whatsapp: '923212345678',
      city: 'Karachi',
      area: 'Gulshan-e-Iqbal',
      classGrade: 'Class 9',
      educationBoard: 'Karachi Board (BSEK)',
      subject: 'Mathematics',
      bookType: 'Textbook',
      status: 'Available',
    },
    {
      title: 'Cambridge O Level Physics (3rd Edition)',
      author: 'Tom Duncan & Heather Kennett',
      description:
        'Hodder Education Cambridge O Level Physics textbook. Includes all syllabus topics with clear diagrams and worked examples. Kept in protective plastic cover.',
      category: 'School Books',
      condition: 'Like New',
      image: 'https://covers.openlibrary.org/b/isbn/9781444176421-L.jpg',
      user: donorTwo._id,
      phone: '03339876543',
      whatsapp: '923339876543',
      city: 'Karachi',
      area: 'DHA',
      classGrade: 'Class 10',
      educationBoard: 'Cambridge (O Level)',
      subject: 'Physics',
      bookType: 'Textbook',
      status: 'Available',
    },
    {
      title: 'Cambridge International AS & A Level Chemistry',
      author: 'Lawrie Ryan & Roger Norris',
      description:
        'Comprehensive Cambridge A Level Chemistry coursebook with concepts summary. Helpful for both AS and A2 students preparing for May/June exams.',
      category: 'School Books',
      condition: 'Good',
      image: 'https://covers.openlibrary.org/b/isbn/9781107638457-L.jpg',
      user: donorTwo._id,
      phone: '03339876543',
      whatsapp: '923339876543',
      city: 'Karachi',
      area: 'Clifton',
      classGrade: 'Class 12',
      educationBoard: 'Cambridge (A Level)',
      subject: 'Chemistry',
      bookType: 'Textbook',
      status: 'Available',
    },
    {
      title: 'Federal Board Biology Class 11 (HSSC-I)',
      author: 'National Book Foundation',
      description:
        'Official FBISE Biology textbook for Class 11 Pre-Medical students. No torn pages, diagrams are crisp and highlighted carefully for revision.',
      category: 'School Books',
      condition: 'Good',
      image:
        'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=80',
      user: donorOne._id,
      phone: '03212345678',
      whatsapp: '923212345678',
      city: 'Karachi',
      area: 'North Nazimabad',
      classGrade: 'Class 11',
      educationBoard: 'Federal Board (FBISE)',
      subject: 'Biology',
      bookType: 'Textbook',
      status: 'Available',
    },
    {
      title: 'Karachi Board Computer Science Class 9 Notes & Past Papers',
      author: 'Compiled Academic Series',
      description:
        'Five-year solved past papers and chapter-wise short questions for BSEK Class 9 Computer Science. Great exam preparation resource.',
      category: 'School Books',
      condition: 'Fair',
      image:
        'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=800&q=80',
      user: donorOne._id,
      phone: '03212345678',
      whatsapp: '923212345678',
      city: 'Karachi',
      area: 'Federal B Area',
      classGrade: 'Class 9',
      educationBoard: 'Karachi Board (BSEK)',
      subject: 'Computer Science',
      bookType: 'Past Papers',
      status: 'Available',
    },
    {
      title: 'Introduction to Algorithms (CLRS 3rd Edition)',
      author: 'Thomas H. Cormen',
      description:
        'Essential university computer science textbook covering data structures, graph algorithms, and dynamic programming. Donating after graduating.',
      category: 'University & College',
      condition: 'Good',
      image: 'https://covers.openlibrary.org/b/isbn/9780262033848-L.jpg',
      user: adminUser._id,
      phone: '03001234567',
      whatsapp: '923001234567',
      city: 'Karachi',
      area: 'Gulistan-e-Johar',
      subject: 'Computer Science',
      bookType: 'Reference Book',
      status: 'Available',
    },
    {
      title: 'Oxford Progressive English Book 5',
      author: 'Rachel Redford',
      description:
        'Primary school English reader and comprehension workbook for Class 5 students. Lightly used, exercises untouched.',
      category: 'School Books',
      condition: 'Like New',
      image:
        'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=800&q=80',
      user: donorTwo._id,
      phone: '03339876543',
      whatsapp: '923339876543',
      city: 'Karachi',
      area: 'Saddar',
      classGrade: 'Class 5',
      educationBoard: 'Other',
      subject: 'English',
      bookType: 'Textbook',
      status: 'Available',
    },
    {
      title: 'To Kill a Mockingbird',
      author: 'Harper Lee',
      description:
        'Classic paperback edition in great reading condition. Happy to pass it along to another reader in the community.',
      category: 'Literature & Fiction',
      condition: 'Good',
      image: 'https://covers.openlibrary.org/b/isbn/9780060935467-L.jpg',
      user: donorOne._id,
      phone: '03212345678',
      whatsapp: '923212345678',
      city: 'Karachi',
      area: 'Nazimabad',
      status: 'Available',
    },
    {
      title: 'Physics for Class 9 (Sindh Board / BSEK)',
      author: 'Sindh Textbook Board Jamshoro',
      description:
        'Class 9 Physics textbook with solved numericals written neatly on sticky notes. Ready for any Matric student in Karachi.',
      category: 'School Books',
      condition: 'Good',
      image:
        'https://images.unsplash.com/photo-1532012197267-da84d127e765?auto=format&fit=crop&w=800&q=80',
      user: donorTwo._id,
      phone: '03339876543',
      whatsapp: '923339876543',
      city: 'Karachi',
      area: 'Malir',
      classGrade: 'Class 9',
      educationBoard: 'Sindh Board',
      subject: 'Physics',
      bookType: 'Textbook',
      status: 'Available',
    },
    {
      title: 'Cambridge O Level Chemistry (Hodder Education)',
      author: 'Bryan Earl & Doug Wilford',
      description:
        'Clear and well-maintained O Level Chemistry textbook with practical questions and periodic table guide.',
      category: 'School Books',
      condition: 'Like New',
      image:
        'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
      user: adminUser._id,
      phone: '03001234567',
      whatsapp: '923001234567',
      city: 'Karachi',
      area: 'DHA',
      classGrade: 'Class 10',
      educationBoard: 'Cambridge (O Level)',
      subject: 'Chemistry',
      bookType: 'Textbook',
      status: 'Available',
    },
    {
      title: 'MDCAT Biology & Chemistry Practice Bank',
      author: 'Pre-Med Prep Collective',
      description:
        'Full practice MCQs and quick formula sheets for students preparing for medical college entrance tests.',
      category: 'Competitive Exams',
      condition: 'Good',
      image:
        'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=800&q=80',
      user: donorOne._id,
      phone: '03212345678',
      whatsapp: '923212345678',
      city: 'Karachi',
      area: 'Gulshan-e-Iqbal',
      subject: 'Biology',
      bookType: 'Guide Book',
      status: 'Available',
    },
    {
      title: 'Cambridge O Level Mathematics D (4024) Past Papers',
      author: 'Redspot Publishing',
      description:
        'Topical and yearly worked solutions for O Level Math 4024. Already donated to a student in Korangi.',
      category: 'School Books',
      condition: 'Good',
      image:
        'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=800&q=80',
      user: donorOne._id,
      phone: '03212345678',
      whatsapp: '923212345678',
      city: 'Karachi',
      area: 'Korangi',
      classGrade: 'Class 10',
      educationBoard: 'Cambridge (O Level)',
      subject: 'Mathematics',
      bookType: 'Past Papers',
      status: 'Donated',
    },
  ];

  const booksWithLocations = sampleBooks.map((book) => ({
    ...book,
    location: {
      type: 'Point',
      coordinates: getAreaCoordinates(book.city, book.area),
    },
  }));

  await Book.insertMany(booksWithLocations);
  console.log(`Seeded ${booksWithLocations.length} sample books.`);
};

module.exports = { seedInitialData };
