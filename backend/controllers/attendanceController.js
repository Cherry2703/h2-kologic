const { Attendance, User, Log } = require('../models');
const path = require('path');
const fs = require('fs');

// @desc    Clock-in with image capture
// @route   POST /api/attendance/clock-in
// @access  Private
const clockIn = async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const userId = req.user.id;

    // Check if user already clocked in today
    let attendance = await Attendance.findOne({ where: { userId, date: today } });
    if (attendance && attendance.clockIn) {
      return res.status(400).json({ message: 'Already clocked in today.' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Image capture is required for clock-in.' });
    }

    // Store path relative to the backend root for database consistency
    const clockInImage = req.file.path.replace(/\\/g, '/').split('backend/').pop();

    if (attendance) {
      attendance.clockIn = new Date();
      attendance.clockInImage = clockInImage;
      attendance.status = 'Present';
      await attendance.save();
    } else {
      attendance = await Attendance.create({
        userId,
        date: today,
        clockIn: new Date(),
        clockInImage,
        status: 'Present',
      });
    }

    // Log the action
    await Log.create({
      userId,
      action: 'Clock-In',
      category: 'Attendance',
      details: `User clocked in at ${new Date().toLocaleTimeString()} with image capture.`,
    });

    res.status(200).json(attendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Clock-out with image capture
// @route   POST /api/attendance/clock-out
// @access  Private
const clockOut = async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const userId = req.user.id;

    let attendance = await Attendance.findOne({ where: { userId, date: today } });
    if (!attendance || !attendance.clockIn) {
      return res.status(400).json({ message: 'Please clock-in first.' });
    }
    if (attendance.clockOut) {
      return res.status(400).json({ message: 'Already clocked out today.' });
    }

    if (!req.file) {
      return res.status(400).json({ message: 'Image capture is required for clock-out.' });
    }

    // Store path relative to the backend root for database consistency
    const clockOutImage = req.file.path.replace(/\\/g, '/').split('backend/').pop();

    attendance.clockOut = new Date();
    attendance.clockOutImage = clockOutImage;
    await attendance.save();

    // Log the action
    await Log.create({
      userId,
      action: 'Clock-Out',
      category: 'Attendance',
      details: `User clocked out at ${new Date().toLocaleTimeString()} with image capture.`,
    });

    res.status(200).json(attendance);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get attendance stats (Manager/HR/Admin)
// @route   GET /api/attendance/stats
// @access  Private
const getAttendanceStats = async (req, res) => {
  try {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().slice(0, 10);

    const whereClause = { date: targetDate };
    if (req.user.role === 'Employee') {
      whereClause.userId = req.user.id;
    }

    const stats = await Attendance.findAll({
      where: whereClause,
      include: [{ model: User, attributes: ['firstName', 'lastName', 'employeeId'] }],
    });

    res.json(stats);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { clockIn, clockOut, getAttendanceStats };
