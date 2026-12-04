const Book = require('../models/Book');
const { formatPublicBook } = require('../utils/haversine');

/**
 * @desc    Get summary statistics and recent books for the logged-in user dashboard
 * @route   GET /api/users/dashboard
 * @access  Private
 */
const getUserDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [totalBooks, availableBooks, reservedBooks, donatedBooks, recentDocs] = await Promise.all([
      Book.countDocuments({ user: userId }),
      Book.countDocuments({ user: userId, status: 'Available' }),
      Book.countDocuments({ user: userId, status: 'Reserved' }),
      Book.countDocuments({ user: userId, status: 'Donated' }),
      Book.find({ user: userId }).sort({ createdAt: -1 }).limit(5),
    ]);

    res.json({
      stats: {
        totalBooks,
        availableBooks,
        reservedBooks,
        donatedBooks,
      },
      recentBooks: recentDocs.map((doc) => formatPublicBook(doc)),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all book listings created by the logged-in user
 * @route   GET /api/users/my-listings
 * @access  Private
 */
const getMyListings = async (req, res, next) => {
  try {
    const filter = { user: req.user._id };
    if (req.query.status && req.query.status !== 'All') {
      filter.status = req.query.status;
    }

    const docs = await Book.find(filter).sort({ createdAt: -1 });
    res.json({
      books: docs.map((doc) => formatPublicBook(doc)),
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserDashboard,
  getMyListings,
};
