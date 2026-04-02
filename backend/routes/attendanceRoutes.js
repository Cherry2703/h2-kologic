const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { protect, authorize } = require('../middleware/auth');
const { clockIn, clockOut, getAttendanceStats } = require('../controllers/attendanceController');

// Multer Disk Storage setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const userId = req.user.id;
    const uploadPath = path.join(__dirname, '..', 'uploads', `${userId}`);
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const today = new Date().toISOString().slice(0, 10);
    const type = req.originalUrl.includes('clock-in') ? 'clockin' : 'clockout';
    cb(null, `${today}-${type}.jpg`);
  },
});

const upload = multer({ storage: storage });

// @route   POST /api/attendance/clock-in
// @desc    Clock-in with image capture
// @access  Private
router.post('/clock-in', protect, upload.single('image'), clockIn);

// @route   POST /api/attendance/clock-out
// @desc    Clock-out with image capture
// @access  Private
router.post('/clock-out', protect, upload.single('image'), clockOut);

// @route   GET /api/attendance/stats
// @desc    Get attendance stats
// @access  Private (All roles)
router.get('/stats', protect, authorize('Employee', 'Manager', 'HR', 'Admin'), getAttendanceStats);

module.exports = router;
