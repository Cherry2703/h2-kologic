const express = require('express');
const router = express.Router();
const { check } = require('express-validator');
const { login, updatePassword } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// @route   POST /api/auth/login
// @desc    Authenticate user & get token
// @access  Public
router.post(
  '/login',
  [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').exists(),
  ],
  login
);

// @route   PUT /api/auth/update-password
// @desc    Update user password
// @access  Private
router.put(
  '/update-password',
  protect,
  [
    check('oldPassword', 'Old password is required').exists(),
    check('newPassword', 'New password must be at least 6 characters').isLength({ min: 6 }),
  ],
  updatePassword
);

module.exports = router;
