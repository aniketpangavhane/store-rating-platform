const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/signup', authController.signup);
router.post('/login', authController.login);

// ⭐ NEW
router.put(
  '/change-password',
  verifyToken,
  authController.updatePassword
);

module.exports = router;
