const express = require('express');
const router = express.Router();
const {
  getHolidays,
  addHoliday,
  getUpcomingEvents,
  getNotifications,
  markNotificationRead,
  getLogs,
} = require('../controllers/miscController');
const { protect, authorize } = require('../middleware/auth');

// @route   GET /api/misc/holidays
// @desc    Get all holidays
// @access  Public
router.get('/holidays', getHolidays);

// @route   POST /api/misc/holidays
// @desc    Add a holiday
// @access  Private (HR / Admin)
router.post('/holidays', protect, authorize('HR', 'Admin'), addHoliday);

// @route   GET /api/misc/upcoming-events
// @desc    Get organization events
// @access  Private
router.get('/upcoming-events', protect, getUpcomingEvents);

// @route   GET /api/misc/notifications
// @desc    Get current user notifications
// @access  Private
router.get('/notifications', protect, getNotifications);

// @route   PUT /api/misc/notifications/:id
// @desc    Mark notification as read
// @access  Private
router.put('/notifications/:id', protect, markNotificationRead);

// @route   GET /api/misc/logs
// @desc    Get system logs
// @access  Private (Admin)
router.get('/logs', protect, authorize('Admin'), getLogs);

module.exports = router;
