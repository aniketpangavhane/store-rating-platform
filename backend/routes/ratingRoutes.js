const express = require('express');
const router = express.Router();
const ratingController = require('../controllers/ratingController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');

// Submit Rating (Normal Users only)
router.post('/', verifyToken, ratingController.submitRating);

// Get Ratings for a Store (Store Owner only)
router.get('/:storeId', verifyToken, checkRole(['STORE_OWNER', 'ADMIN']), ratingController.getStoreRatings);

module.exports = router;