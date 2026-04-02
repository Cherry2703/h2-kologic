const { Leave, LeaveBalance, User, Log, Notification } = require('../models');

// @desc    Apply for leave
// @route   POST /api/leaves/apply
// @access  Private
const applyLeave = async (req, res) => {
  try {
    const { leaveType, startDate, endDate, reason } = req.body;
    const userId = req.user.id;

    // Calculate total days
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const totalDays = leaveType === 'Half Day' ? 0.5 : (Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1);

    // Initial check: if LeaveBalance is enough (optional, usually applied check is on approval)
    const balance = await LeaveBalance.findOne({ where: { userId } });
    if (!balance) return res.status(404).json({ message: 'Leave balance record not found.' });

    const leave = await Leave.create({
      userId,
      leaveType,
      startDate,
      endDate,
      reason,
      totalDays,
      status: 'PENDING',
    });

    // Notify Manager
    const io = req.app.get('io');
    if (req.user.reportsToId) {
      const notification = await Notification.create({
        userId: req.user.reportsToId,
        title: 'New Leave Application',
        message: `${req.user.firstName} ${req.user.lastName} has applied for ${totalDays} day(s) of ${leaveType} leave from ${startDate} to ${endDate}. Reason: ${reason}`,
        type: 'LeaveRequest',
      });
      io.to(req.user.reportsToId).emit('notification', notification);
    }

    // Log the action
    await Log.create({
      userId,
      action: 'Apply Leave',
      category: 'Leave',
      details: `User applied for ${totalDays} day(s) of ${leaveType} leave.`,
    });

    res.status(201).json(leave);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Approve/Reject leave
// @route   PUT /api/leaves/status/:id
// @access  Private (Manager/HR/Admin)
const updateLeaveStatus = async (req, res) => {
  try {
    const { status } = req.body; // status: 'APPROVED' or 'REJECTED'
    const leaveId = req.params.id;

    const leave = await Leave.findByPk(leaveId, { include: [User] });
    if (!leave) return res.status(404).json({ message: 'Leave record not found.' });
    if (leave.status !== 'PENDING') return res.status(400).json({ message: 'Already processed.' });

    if (status === 'APPROVED') {
      const balance = await LeaveBalance.findOne({ where: { userId: leave.userId } });
      const fieldMapping = {
        'Earned': 'earned_leave',
        'Sick': 'sick_leave',
        'Casual': 'casual_leave',
        'Comp Off': 'comp_off',
        'Maternity': 'maternity_leave',
        'Half Day': 'sick_leave', // Assuming half day deducts from sick leave or casual. For this demo, let's use sick.
        'WFH': 'wfh_days'
      };

      const field = fieldMapping[leave.leaveType];
      if (field && field !== 'wfh_days') {
        if (balance[field] < leave.totalDays) {
          return res.status(400).json({ message: 'Insufficient leave balance.' });
        }
        balance[field] -= leave.totalDays;
        await balance.save();
      } else if (field === 'wfh_days') {
        balance.wfh_days += leave.totalDays;
        await balance.save();
      }

      leave.status = 'APPROVED';
      leave.approvedById = req.user.id;
      await leave.save();
    } else {
      leave.status = 'REJECTED';
      leave.approvedById = req.user.id;
      await leave.save();
    }

    // Notify Employee
    const io = req.app.get('io');
    await Notification.create({
      userId: leave.userId,
      title: `Leave ${status}`,
      message: `Your ${leave.leaveType} leave request for ${leave.startDate} to ${leave.endDate} has been ${status.toLowerCase()} by ${req.user.firstName} ${req.user.lastName}.`,
      type: 'LeaveResponse',
    });
    io.to(leave.userId).emit('notification', { message: `Leave ${status.toLowerCase()}.` });

    // Log the action
    await Log.create({
      userId: req.user.id,
      action: `Leave ${status}`,
      category: 'Leave',
      details: `${status} leave for user: ${leave.User.firstName} ${leave.User.lastName}`,
    });

    res.json(leave);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Cancel leave
// @route   PUT /api/leaves/cancel/:id
// @access  Private
const cancelLeave = async (req, res) => {
  try {
    const leave = await Leave.findByPk(req.params.id);
    if (!leave) return res.status(404).json({ message: 'Leave record not found.' });

    // Revert balance if already approved
    if (leave.status === 'APPROVED') {
      const balance = await LeaveBalance.findOne({ where: { userId: leave.userId } });
      const fieldMapping = {
        'Earned': 'earned_leave',
        'Sick': 'sick_leave',
        'Casual': 'casual_leave',
        'Comp Off': 'comp_off',
        'Maternity': 'maternity_leave',
        'Half Day': 'sick_leave',
        'WFH': 'wfh_days'
      };
      
      const field = fieldMapping[leave.leaveType];
      if (field && field !== 'wfh_days') {
        balance[field] += leave.totalDays;
        await balance.save();
      } else if (field === 'wfh_days') {
        balance.wfh_days -= leave.totalDays;
        await balance.save();
      }
    }

    leave.status = 'CANCELLED';
    await leave.save();

    // Log the action
    await Log.create({
      userId: req.user.id,
      action: 'Cancel Leave',
      category: 'Leave',
      details: `User cancelled their leave request.`,
    });

    res.json(leave);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

const getAllLeaves = async (req, res) => {
  try {
    const whereClause = {};
    if (req.user.role === 'Employee') {
      whereClause.userId = req.user.id;
    }

    const leaves = await Leave.findAll({
      where: whereClause,
      include: [
        { model: User, attributes: ['firstName', 'lastName', 'employeeId'] },
        { model: User, as: 'ApprovedBy', attributes: ['firstName', 'lastName'] }
      ],
    });
    res.json(leaves);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { applyLeave, updateLeaveStatus, cancelLeave, getAllLeaves };
