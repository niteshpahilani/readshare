const User = require('../models/User');
const Book = require('../models/Book');
const Report = require('../models/Report');
const Category = require('../models/Category');
const { formatPublicBook } = require('../utils/haversine');

const DEFAULT_CATEGORIES = [
  { name: 'School Books', description: 'Primary, secondary, Matric, O Level & A Level textbooks' },
  { name: 'University & College', description: 'Engineering, medical, business & undergraduate textbooks' },
  { name: 'Competitive Exams', description: 'MDCAT, ECAT, CSS, SAT & university entry test prep' },
  { name: 'Literature & Fiction', description: 'Novels, poetry, Urdu & English classics' },
  { name: 'Reference & General', description: 'Dictionaries, encyclopedias, self-help & skill guides' },
  { name: 'Children & Young Adult', description: 'Storybooks, early readers & illustrated learning books' },
  { name: 'Islamic & History', description: 'History, culture, biographies & Islamic studies' },
];

/**
 * Ensures default categories exist in the Category collection on first read.
 */
const ensureDefaultCategories = async () => {
  const count = await Category.countDocuments();
  if (count === 0) {
    await Category.insertMany(DEFAULT_CATEGORIES);
  }
};

/**
 * @desc    Get platform-wide statistics for Admin Dashboard
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
const getAdminStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalBooks,
      availableBooks,
      reservedBooks,
      donatedBooks,
      pendingReports,
      categoryBreakdown,
      boardBreakdown,
    ] = await Promise.all([
      User.countDocuments(),
      Book.countDocuments(),
      Book.countDocuments({ status: 'Available' }),
      Book.countDocuments({ status: 'Reserved' }),
      Book.countDocuments({ status: 'Donated' }),
      Report.countDocuments({ status: 'Pending' }),
      Book.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Book.aggregate([
        { $match: { educationBoard: { $ne: '' } } },
        { $group: { _id: '$educationBoard', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    res.json({
      stats: {
        totalUsers,
        totalBooks,
        availableBooks,
        reservedBooks,
        donatedBooks,
        pendingReports,
      },
      categoryBreakdown: categoryBreakdown.map((item) => ({
        name: item._id || 'Other',
        count: item.count,
      })),
      boardBreakdown: boardBreakdown.map((item) => ({
        name: item._id,
        count: item.count,
      })),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all registered users
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json({ users });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a user's role (user/admin)
 * @route   PATCH /api/admin/users/:id/role
 * @access  Private/Admin
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role value.' });
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot change your own admin role.' });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.json({ message: 'User role updated.', user });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a user and their listings
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
const deleteUserAdmin = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own account from here.' });
    }
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await Book.deleteMany({ user: user._id });
    await Report.deleteMany({ user: user._id });
    await user.deleteOne();

    res.json({ message: 'User and their listings deleted.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all book listings for moderation
 * @route   GET /api/admin/books
 * @access  Private/Admin
 */
const getAllBooksAdmin = async (req, res, next) => {
  try {
    const docs = await Book.find()
      .populate('user', 'name email city')
      .sort({ createdAt: -1 });
    res.json({ books: docs.map((doc) => formatPublicBook(doc)) });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete any book listing (moderation)
 * @route   DELETE /api/admin/books/:id
 * @access  Private/Admin
 */
const deleteBookAdmin = async (req, res, next) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ message: 'Book listing not found.' });
    }

    await Report.deleteMany({ book: book._id });
    await book.deleteOne();

    res.json({ message: 'Listing deleted by moderator.' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all reported listings
 * @route   GET /api/admin/reports
 * @access  Private/Admin
 */
const getReportsAdmin = async (req, res, next) => {
  try {
    const reports = await Report.find()
      .populate({
        path: 'book',
        select: 'title author category city area status image',
      })
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({ reports });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update report status (Pending / Reviewed / Dismissed)
 * @route   PATCH /api/admin/reports/:id
 * @access  Private/Admin
 */
const updateReportStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Reviewed', 'Dismissed'].includes(status)) {
      return res.status(400).json({ message: 'Invalid report status.' });
    }

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!report) {
      return res.status(404).json({ message: 'Report not found.' });
    }

    res.json({ message: 'Report status updated.', report });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get active categories (public)
 * @route   GET /api/categories
 * @access  Public
 */
const getCategories = async (req, res, next) => {
  try {
    await ensureDefaultCategories();
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ categories });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create a category (Admin)
 * @route   POST /api/admin/categories
 * @access  Private/Admin
 */
const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Category name is required.' });
    }

    const category = await Category.create({
      name: name.trim(),
      description: (description || '').trim(),
    });
    res.status(201).json({ message: 'Category created.', category });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a category (Admin)
 * @route   DELETE /api/admin/categories/:id
 * @access  Private/Admin
 */
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found.' });
    }
    if (category.name === 'School Books') {
      return res.status(400).json({ message: 'The core "School Books" category cannot be removed.' });
    }
    await category.deleteOne();
    res.json({ message: 'Category removed.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAdminStats,
  getAllUsers,
  updateUserRole,
  deleteUserAdmin,
  getAllBooksAdmin,
  deleteBookAdmin,
  getReportsAdmin,
  updateReportStatus,
  getCategories,
  createCategory,
  deleteCategory,
};
