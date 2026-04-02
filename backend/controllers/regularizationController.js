const { Regularization, Attendance, User, Log, Notification } = require('../models');

// @desc    Request attendance regularization
// @route   POST /api/regularization/request
// @access  Private
const requestRegularization = async (req, res) => {
  try {
    const { date, requestedClockIn, requestedClockOut, reason } = req.body;
    const userId = req.user.id;

    // Check if regularization already exists for this date and user
    const existing = await Regularization.findOne({ where: { userId, date, status: 'PENDING' } });
    if (existing) {
      return res.status(400).json({ message: 'A pending regularization request already exists for this date.' });
    }

    const regularization = await Regularization.create({
      userId,
      date,
      requestedClockIn,
      requestedClockOut,
      reason,
      status: 'PENDING',
    });

    // Notify Manager
    const io = req.app.get('io');
    if (req.user.reportsToId) {
      const notification = await Notification.create({
        userId: req.user.reportsToId,
        title: 'New Regularization Request',
        message: `${req.user.firstName} ${req.user.lastName} has requested regularization for ${date} (Requested: ${new Date(requestedClockIn).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - ${new Date(requestedClockOut).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}). Reason: ${reason}`,
        type: 'RegularizationRequest',
      });
      io.to(req.user.reportsToId).emit('notification', notification);
    }

    // Log the action
    await Log.create({
      userId,
      action: 'Request Regularization',
      category: 'Attendance',
      details: `User requested regularization for ${date}.`,
    });

    res.status(201).json(regularization);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Approve/Reject regularization
// @route   PUT /api/regularization/status/:id
// @access  Private (Manager/HR/Admin)
const updateRegularizationStatus = async (req, res) => {
  try {
    const { status } = req.body; // 'APPROVED' or 'REJECTED'
    const regularization = await Regularization.findByPk(req.params.id, { include: [User] });

    if (!regularization) return res.status(404).json({ message: 'Regularization record not found.' });
    if (regularization.status !== 'PENDING') return res.status(400).json({ message: 'Already processed.' });

    if (status === 'APPROVED') {
      // Find or create attendance entry and update it
      let attendance = await Attendance.findOne({ where: { userId: regularization.userId, date: regularization.date } });
      if (!attendance) {
        attendance = await Attendance.create({
          userId: regularization.userId,
          date: regularization.date,
          status: 'Present',
          clockIn: regularization.requestedClockIn,
          clockOut: regularization.requestedClockOut,
        });
      } else {
        attendance.clockIn = regularization.requestedClockIn;
        attendance.clockOut = regularization.requestedClockOut;
        attendance.status = 'Present';
        await attendance.save();
      }
      regularization.status = 'APPROVED';
      regularization.approvedById = req.user.id;
      regularization.attendanceId = attendance.id;
      await regularization.save();
    } else {
      regularization.status = 'REJECTED';
      regularization.approvedById = req.user.id;
      await regularization.save();
    }

    // Notify Employee
    const io = req.app.get('io');
    await Notification.create({
      userId: regularization.userId,
      title: `Regularization ${status}`,
      message: `Your regularization request for ${regularization.date} has been ${status.toLowerCase()} by ${req.user.firstName} ${req.user.lastName}.`,
      type: 'RegularizationResponse',
    });
    io.to(regularization.userId).emit('notification', { message: `Regularization ${status.toLowerCase()}.` });

    // Log the action
    await Log.create({
      userId: req.user.id,
      action: `Regularization ${status}`,
      category: 'Attendance',
      details: `${status} regularization for user: ${regularization.User.firstName} ${regularization.User.lastName} for date: ${regularization.date}`,
    });

    res.json(regularization);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all regularization requests (Manager/HR/Admin)
// @route   GET /api/regularization
// @access  Private
const getAllRegularizations = async (req, res) => {
  try {
    const whereClause = {};
    if (req.user.role === 'Employee') {
      whereClause.userId = req.user.id;
    }

    const regularizations = await Regularization.findAll({
      where: whereClause,
      include: [{ model: User, attributes: ['firstName', 'lastName', 'employeeId'] }],
    });
    res.json(regularizations);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { requestRegularization, updateRegularizationStatus, getAllRegularizations };
