const express = require('express');
const router = express.Router();
const { requestRegularization, updateRegularizationStatus, getAllRegularizations } = require('../controllers/regularizationController');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/regularization/request
// @desc    Request attendance regularization
// @access  Private
router.post('/request', protect, requestRegularization);

// @route   PUT /api/regularization/status/:id
// @desc    Approve or reject regularization
// @access  Private (Manager/HR/Admin)
router.put('/status/:id', protect, authorize('Manager', 'HR', 'Admin'), updateRegularizationStatus);

// @route   GET /api/regularization
// @desc    Get regularization requests (Personal for employees, all for others)
// @access  Private (All roles)
router.get('/', protect, authorize('Employee', 'Manager', 'HR', 'Admin'), getAllRegularizations);

module.exports = router;
