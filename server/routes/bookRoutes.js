const express = require('express');
const router = express.Router();
const {
  getBooks,
  getNearbyBooks,
  getCommunityStats,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
  reportBook,
} = require('../controllers/bookController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

router.get('/nearby', getNearbyBooks);
router.get('/stats', getCommunityStats);
router.get('/', getBooks);
router.get('/:id', getBookById);

router.post('/', protect, upload.single('image'), createBook);
router.put('/:id', protect, upload.single('image'), updateBook);
router.delete('/:id', protect, deleteBook);
router.post('/:id/report', protect, reportBook);

module.exports = router;
