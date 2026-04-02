const express = require('express');
const router = express.Router();
const { applyLeave, updateLeaveStatus, cancelLeave, getAllLeaves } = require('../controllers/leaveController');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/leaves/apply
// @desc    Apply for leave
// @access  Private
router.post('/apply', protect, applyLeave);

// @route   PUT /api/leaves/status/:id
// @desc    Approve or reject leave
// @access  Private (Manager/HR/Admin)
router.put('/status/:id', protect, authorize('Manager', 'HR', 'Admin'), updateLeaveStatus);

// @route   PUT /api/leaves/cancel/:id
// @desc    Cancel leave
// @access  Private
router.put('/cancel/:id', protect, cancelLeave);

// @route   GET /api/leaves
// @desc    Get leave requests (Personal for employees, all for others)
// @access  Private (All roles)
router.get('/', protect, authorize('Employee', 'Manager', 'HR', 'Admin'), getAllLeaves);

module.exports = router;
