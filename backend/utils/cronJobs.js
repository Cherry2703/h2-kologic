const cron = require('node-cron');
const { User, Attendance, Leave, LeaveBalance, Notification, Holiday, Log } = require('../models');
const { Op } = require('sequelize');
const { format, isWeekend } = require('date-fns');

const initCronJobs = () => {
  console.log('Initializing HRMS Enterprise Scheduler...');

  // 1. Monthly Auto Credit: Add 1.25 earned leave every 1st day of month
  cron.schedule('0 0 1 * *', async () => {
    console.log('Running monthly leave accrual cron job...');
    try {
      const activeUsers = await User.findAll({ where: { status: 'Active' } });
      for (const user of activeUsers) {
        const balance = await LeaveBalance.findOne({ where: { userId: user.id } });
        if (balance) {
          balance.earned_leave += 1.25;
          await balance.save();
        }
      }
      
      await Log.create({
        action: 'Monthly Leave Accrual',
        category: 'System',
        details: `Auto-credited 1.25 earned leave to ${activeUsers.length} active users.`,
      });

      console.log('Monthly leave accrual completed.');
    } catch (error) {
      console.error('Error in monthly leave accrual:', error);
    }
  });

  // 2. Morning Clock-in Reminders (10 AM, 11 AM, 12 PM)
  cron.schedule('0 10,11,12 * * *', async () => {
    console.log(`Running Clock-in Reminder Job at ${new Date().toLocaleTimeString()}`);
    try {
      const today = new Date();
      const todayStr = format(today, 'yyyy-MM-dd');

      if (isWeekend(today)) return;
      const isHoliday = await Holiday.findOne({ where: { date: todayStr } });
      if (isHoliday) return;

      const users = await User.findAll({ 
        where: { role: { [Op.ne]: 'Admin' }, status: 'Active' } 
      });

      for (const user of users) {
        const attendance = await Attendance.findOne({ where: { userId: user.id, date: todayStr } });
        if (attendance && attendance.clockIn) continue;

        const leave = await Leave.findOne({ 
          where: { 
            userId: user.id, 
            status: 'APPROVED',
            [Op.and]: [
              { startDate: { [Op.lte]: todayStr } },
              { endDate: { [Op.gte]: todayStr } }
            ]
          } 
        });
        if (leave) continue;

        await Notification.create({
          userId: user.id,
          title: 'Immediate Clock-in Required',
          message: `Hello ${user.firstName}, system detects you haven't clocked in for your shift today. Please record your attendance now.`,
          type: 'Attendance'
        });
      }
    } catch (error) {
      console.error('Scheduler Error (Clock-in):', error);
    }
  });

  // 3. Evening Clock-out Reminders (9 PM)
  cron.schedule('0 21 * * *', async () => {
    console.log(`Running Clock-out Safety Job at ${new Date().toLocaleTimeString()}`);
    try {
      const todayStr = format(new Date(), 'yyyy-MM-dd');

      const activeSessions = await Attendance.findAll({
        where: { 
          date: todayStr,
          clockIn: { [Op.ne]: null },
          clockOut: null
        }
      });

      for (const session of activeSessions) {
        await Notification.create({
          userId: session.userId,
          title: 'Shift Closure Pending',
          message: `Your work session is still active. Please capture your clock-out image to close your daily attendance ledger.`,
          type: 'Attendance'
        });
      }
    } catch (error) {
      console.error('Scheduler Error (Clock-out):', error);
    }
  });

  console.log('Cron jobs fully initialized.');
};

module.exports = { initCronJobs };
