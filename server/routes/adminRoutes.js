const express = require('express');
const router = express.Router();
const {
  getAdminStats,
  getAllUsers,
  updateUserRole,
  deleteUserAdmin,
  getAllBooksAdmin,
  deleteBookAdmin,
  getReportsAdmin,
  updateReportStatus,
  createCategory,
  deleteCategory,
} = require('../controllers/adminController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.use(protect, adminOnly);

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/role', updateUserRole);
router.delete('/users/:id', deleteUserAdmin);
router.get('/books', getAllBooksAdmin);
router.delete('/books/:id', deleteBookAdmin);
router.get('/reports', getReportsAdmin);
router.patch('/reports/:id', updateReportStatus);
router.post('/categories', createCategory);
router.delete('/categories/:id', deleteCategory);

module.exports = router;
