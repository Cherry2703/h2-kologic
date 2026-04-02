const express = require('express');
const router = express.Router();
const {
  getProfile,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/users/profile
// @desc    Get current user profile
// @access  Private
router.get('/profile', protect, getProfile);

// @route   GET /api/users
// @desc    Get employees (HR / Admin see all, Managers see team)
// @access  Private (Manager / HR / Admin)
router.get('/', protect, authorize('Manager', 'HR', 'Admin'), getAllUsers);

// @route   POST /api/users
// @desc    Create new employee
// @access  Private (HR / Admin)
router.post('/', protect, authorize('HR', 'Admin'), createUser);

// @route   PUT /api/users/:id
// @desc    Update employee
// @access  Private (HR / Admin)
router.put('/:id', protect, authorize('HR', 'Admin'), updateUser);

// @route   DELETE /api/users/:id
// @desc    Delete employee
// @access  Private (HR / Admin)
router.delete('/:id', protect, authorize('HR', 'Admin'), deleteUser);

module.exports = router;
