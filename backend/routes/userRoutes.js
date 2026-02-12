const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');


// CREATE USER
router.post(
  '/',
  verifyToken,
  checkRole(['ADMIN']),
  userController.createUser
);


// SEARCH USERS
router.get(
  '/search',
  verifyToken,
  checkRole(['ADMIN']),
  userController.searchUsers
);


// GET ALL USERS
router.get(
  '/',
  verifyToken,
  checkRole(['ADMIN']),
  userController.getAllUsers
);


// UPDATE USER
router.put(
  '/:id',
  verifyToken,
  checkRole(['ADMIN']),
  userController.updateUser
);


// DELETE USER
router.delete(
  '/:id',
  verifyToken,
  checkRole(['ADMIN']),
  userController.deleteUser
);


// DASHBOARD STATS
router.get(
  '/dashboard-stats',
  verifyToken,
  checkRole(['ADMIN']),
  userController.getDashboardStats
);

module.exports = router;
