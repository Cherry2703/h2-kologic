const { Holiday, Event, Notification, Log, User, Leave } = require('../models');
const { Op } = require('sequelize');
const { addDays, format, parseISO, isWithinInterval, setYear } = require('date-fns');

// @desc    Get all holidays
const getHolidays = async (req, res) => {
  try {
    const holidays = await Holiday.findAll();
    res.json(holidays);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Add a holiday
const addHoliday = async (req, res) => {
  try {
    const holiday = await Holiday.create(req.body);
    
    // Create notifications for all active users
    const users = await User.findAll({ where: { status: 'Active' } });
    const notifications = users.map(user => ({
      userId: user.id,
      title: 'New Holiday Added',
      message: `A new holiday "${holiday.name}" has been added for ${holiday.date}.`,
      type: 'Holiday',
    }));
    await Notification.bulkCreate(notifications);

    // Socket notification
    const io = req.app.get('io');
    if (io) {
      // Emit full notification objects to each user (or a generic one if broadcast)
      // For performance in bulk, we just emit one generic event and client can refresh or we skip for bulk.
      // But for single actions, we should emit the full object.
      io.emit('notification', { 
        title: 'New Holiday', 
        message: `New holiday added: ${holiday.name} on ${holiday.date}`,
        type: 'Holiday'
      });
    }

    await Log.create({
      userId: req.user.id,
      action: 'Add Holiday',
      category: 'System',
      details: `Added new holiday: ${holiday.name} on ${holiday.date}`,
    });
    res.status(201).json(holiday);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get upcoming events for next 15 days
// @route   GET /api/misc/upcoming-events
// @access  Private
const getUpcomingEvents = async (req, res) => {
  try {
    const now = new Date();
    const fifteenDaysLater = addDays(now, 15);
    const result = [];

    // 1. Fetch Approved Leaves in window
    const leaves = await Leave.findAll({
      where: {
        status: 'APPROVED',
        [Op.or]: [
          { startDate: { [Op.between]: [format(now, 'yyyy-MM-dd'), format(fifteenDaysLater, 'yyyy-MM-dd')] } },
          { endDate: { [Op.between]: [format(now, 'yyyy-MM-dd'), format(fifteenDaysLater, 'yyyy-MM-dd')] } }
        ]
      },
      include: [{ model: User, attributes: ['firstName', 'lastName', 'photo'] }]
    });

    leaves.forEach(l => {
      result.push({
        type: 'Leave',
        title: `${l.User.firstName} on ${l.leaveType} Leave`,
        startDate: l.startDate,
        endDate: l.endDate,
        date: l.startDate, // For sorting
        user: l.User
      });
    });

    // 2. Fetch Active Users for Birthdays and Anniversaries
    const users = await User.findAll({
      where: { status: 'Active' },
      attributes: ['firstName', 'lastName', 'dateOfBirth', 'dateOfJoining', 'photo']
    });

    users.forEach(user => {
      // Birthday check
      const dob = parseISO(user.dateOfBirth);
      const bdayThisYear = setYear(dob, now.getFullYear());
      const bdayNextYear = setYear(dob, now.getFullYear() + 1);

      const bdayDate = isWithinInterval(bdayThisYear, { start: now, end: fifteenDaysLater }) 
        ? bdayThisYear 
        : (isWithinInterval(bdayNextYear, { start: now, end: fifteenDaysLater }) ? bdayNextYear : null);

      if (bdayDate) {
        result.push({
          type: 'Birthday',
          title: `Birthday: ${user.firstName} ${user.lastName}`,
          date: format(bdayDate, 'yyyy-MM-dd'),
          user
        });
      }

      // Anniversary check
      const doj = parseISO(user.dateOfJoining);
      const annThisYear = setYear(doj, now.getFullYear());
      const annNextYear = setYear(doj, now.getFullYear() + 1);

      const annDate = isWithinInterval(annThisYear, { start: now, end: fifteenDaysLater }) 
        ? annThisYear 
        : (isWithinInterval(annNextYear, { start: now, end: fifteenDaysLater }) ? annNextYear : null);

      if (annDate) {
        const years = annDate.getFullYear() - doj.getFullYear();
        if (years > 0) {
          // Prettify year count
          const suffix = ["th", "st", "nd", "rd"][(years % 10 > 3 || Math.floor(years % 100 / 10) === 1) ? 0 : years % 10];
          result.push({
            type: 'Anniversary',
            title: `${years}${suffix} Work Anniversary: ${user.firstName}`,
            date: format(annDate, 'yyyy-MM-dd'),
            user
          });
        }
      }
    });

    // 3. Organization Events & Holidays (Already in previous logic, but filtering for 15 days)
    const [holidays, events] = await Promise.all([
      Holiday.findAll({ where: { date: { [Op.between]: [format(now, 'yyyy-MM-dd'), format(fifteenDaysLater, 'yyyy-MM-dd')] } } }),
      Event.findAll({ where: { date: { [Op.between]: [format(now, 'yyyy-MM-dd'), format(fifteenDaysLater, 'yyyy-MM-dd')] } } })
    ]);

    holidays.forEach(h => result.push({ type: 'Holiday', title: h.name, date: h.date }));
    events.forEach(e => result.push({ type: 'Event', title: e.title, date: e.date }));

    // Sort by date
    result.sort((a, b) => parseISO(a.date) - parseISO(b.date));

    res.json(result);
  } catch (error) {
    console.error('Upcoming Events Error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user notifications
const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
    });
    res.json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Mark notification as read
const markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findByPk(req.params.id);
    if (!notification || notification.userId !== req.user.id) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    notification.isRead = true;
    await notification.save();
    res.json(notification);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get system logs
const getLogs = async (req, res) => {
  try {
    const logs = await Log.findAll({
      include: [{ model: User, attributes: ['firstName', 'lastName', 'email', 'role'] }],
      order: [['createdAt', 'DESC']],
    });
    res.json(logs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getHolidays,
  addHoliday,
  getUpcomingEvents,
  getNotifications,
  markNotificationRead,
  getLogs,
};
