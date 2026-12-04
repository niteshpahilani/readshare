export const DEFAULT_CATEGORIES = [
  'School Books',
  'University & College',
  'Competitive Exams',
  'Literature & Fiction',
  'Reference & General',
  'Children & Young Adult',
  'Islamic & History',
];

export const CLASS_GRADES = [
  'Nursery',
  'KG',
  'Class 1',
  'Class 2',
  'Class 3',
  'Class 4',
  'Class 5',
  'Class 6',
  'Class 7',
  'Class 8',
  'Class 9',
  'Class 10',
  'Class 11',
  'Class 12',
  'Other',
];

export const EDUCATION_BOARDS = [
  'Karachi Board (BSEK)',
  'Cambridge (O Level)',
  'Cambridge (A Level)',
  'Federal Board (FBISE)',
  'Sindh Board',
  'Punjab Board',
  'Other',
];

export const SUBJECTS = [
  'Mathematics',
  'Physics',
  'Chemistry',
  'Biology',
  'Computer Science',
  'English',
  'Urdu',
  'Islamiat',
  'Pakistan Studies',
  'General Science',
  'Other',
];

export const BOOK_TYPES = [
  'Textbook',
  'Reference Book',
  'Notes',
  'Past Papers',
  'Guide Book',
  'Other',
];

export const BOOK_CONDITIONS = ['Like New', 'Good', 'Fair', 'Acceptable'];

export const BOOK_STATUSES = ['Available', 'Reserved', 'Donated'];

export const CITIES = ['Karachi', 'Lahore', 'Islamabad'];

export const CITY_AREAS = {
  Karachi: [
    'Gulshan-e-Iqbal',
    'North Nazimabad',
    'Saddar',
    'DHA',
    'Clifton',
    'Korangi',
    'Gulistan-e-Johar',
    'Federal B Area',
    'Malir',
    'Nazimabad',
  ],
  Lahore: ['Gulberg', 'Model Town', 'Johar Town', 'DHA Lahore'],
  Islamabad: ['F-6', 'F-7', 'F-10', 'G-11'],
};

export const KARACHI_AREA_COORDS = {
  'Gulshan-e-Iqbal': [24.9204, 67.0922],
  'North Nazimabad': [24.9408, 67.0394],
  Saddar: [24.8556, 67.0285],
  DHA: [24.8054, 67.0644],
  Clifton: [24.8138, 67.0299],
  Korangi: [24.8387, 67.1526],
  'Gulistan-e-Johar': [24.918, 67.1319],
  'Federal B Area': [24.9336, 67.0662],
  Malir: [24.8937, 67.1965],
  Nazimabad: [24.9143, 67.0321],
};

export const DISTANCE_OPTIONS = [
  { label: 'Within 2 KM', value: '2' },
  { label: 'Within 5 KM', value: '5' },
  { label: 'Within 10 KM', value: '10' },
  { label: 'Within 20 KM', value: '20' },
  { label: 'All nearby books', value: 'all' },
];

export const WHATSAPP_PREFILL_MESSAGE =
  'Hello! I found your book on BookBridge. Is it still available? I am interested in collecting it.';

export const EDITORIAL_FALLBACK_COVER = '/book-cover-fallback.svg';
