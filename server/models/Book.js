const mongoose = require('mongoose');

const CLASS_GRADES = [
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
  '',
];

const EDUCATION_BOARDS = [
  'Karachi Board (BSEK)',
  'Cambridge (O Level)',
  'Cambridge (A Level)',
  'Federal Board (FBISE)',
  'Sindh Board',
  'Punjab Board',
  'Other',
  '',
];

const SUBJECTS = [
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
  '',
];

const BOOK_TYPES = [
  'Textbook',
  'Reference Book',
  'Notes',
  'Past Papers',
  'Guide Book',
  'Other',
  '',
];

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      maxlength: [140, 'Title cannot exceed 140 characters'],
    },
    author: {
      type: String,
      required: [true, 'Author name is required'],
      trim: true,
      maxlength: [100, 'Author cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Book description is required'],
      trim: true,
      maxlength: [1500, 'Description cannot exceed 1500 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    condition: {
      type: String,
      required: [true, 'Book condition is required'],
      enum: ['Like New', 'Good', 'Fair', 'Acceptable'],
    },
    image: {
      type: String,
      required: [true, 'Book cover image is required'],
    },
    imagePublicId: {
      type: String,
      default: '',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    phone: {
      type: String,
      required: [true, 'Contact phone number is required'],
      trim: true,
    },
    whatsapp: {
      type: String,
      trim: true,
      default: '',
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      default: 'Karachi',
    },
    area: {
      type: String,
      required: [true, 'Area / neighborhood is required'],
      trim: true,
    },
    // GeoJSON Point: [longitude, latitude] — never returned directly in public responses
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number],
        default: [67.0011, 24.8607],
      },
    },
    // Educational fields (required when category === 'School Books')
    classGrade: {
      type: String,
      enum: CLASS_GRADES,
      default: '',
    },
    educationBoard: {
      type: String,
      enum: EDUCATION_BOARDS,
      default: '',
    },
    subject: {
      type: String,
      enum: SUBJECTS,
      default: '',
    },
    bookType: {
      type: String,
      enum: BOOK_TYPES,
      default: '',
    },
    status: {
      type: String,
      enum: ['Available', 'Reserved', 'Donated'],
      default: 'Available',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  }
);

// Geospatial index for location-based nearby book searches
bookSchema.index({ location: '2dsphere' });
// Compound indexes for fast academic and city/area filtering
bookSchema.index({ status: 1, category: 1, classGrade: 1, educationBoard: 1, subject: 1 });
bookSchema.index({ city: 1, area: 1, status: 1 });
bookSchema.index({ title: 'text', author: 'text', subject: 'text', classGrade: 'text' });

module.exports = mongoose.model('Book', bookSchema);
