const express = require('express');
const router = express.Router();
const { getUserDashboard, getMyListings } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.get('/dashboard', protect, getUserDashboard);
router.get('/my-listings', protect, getMyListings);

module.exports = router;
