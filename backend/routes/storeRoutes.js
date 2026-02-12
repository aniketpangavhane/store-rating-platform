const express = require('express');
const router = express.Router();
const storeController = require('../controllers/storeController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');


// OPTIONAL AUTH
const optionalAuth = (req, res, next) => {
  const token = req.header('Authorization');

  if (!token) return next();

  try {
    const jwt = require('jsonwebtoken');
    const tokenString = token.startsWith('Bearer ')
      ? token.slice(7)
      : token;

    const decoded = jwt.verify(
      tokenString,
      process.env.JWT_SECRET
    );

    req.user = decoded;
  } catch (err) {}

  next();
};


// GET STORES
router.get('/', optionalAuth, storeController.getAllStores);


// OWNER DASHBOARD
router.get(
  '/owner/dashboard',
  verifyToken,
  checkRole(['STORE_OWNER']),
  storeController.getOwnerDashboard
);


// CREATE STORE
router.post(
  '/',
  verifyToken,
  checkRole(['ADMIN']),
  storeController.createStore
);


// UPDATE STORE
router.put(
  '/:id',
  verifyToken,
  checkRole(['ADMIN']),
  storeController.updateStore
);


// DELETE STORE
router.delete(
  '/:id',
  verifyToken,
  checkRole(['ADMIN']),
  storeController.deleteStore
);

module.exports = router;
