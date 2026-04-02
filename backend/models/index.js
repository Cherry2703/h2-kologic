const sequelize = require('../config/database');
const User = require('./User');
const Attendance = require('./Attendance');
const { Leave, LeaveBalance } = require('./Leave');
const Regularization = require('./Regularization');
const { Holiday, Event } = require('./Event');
const { Payroll, Notification, Log } = require('./Misc');

// Associations

// Hierarchy
User.belongsTo(User, { as: 'ReportsTo', foreignKey: 'reportsToId' });
User.hasMany(User, { as: 'Subordinates', foreignKey: 'reportsToId' });

// Attendance
User.hasMany(Attendance, { foreignKey: 'userId' });
Attendance.belongsTo(User, { foreignKey: 'userId' });

// Leave
User.hasMany(Leave, { foreignKey: 'userId' });
Leave.belongsTo(User, { foreignKey: 'userId' });
User.hasMany(Leave, { as: 'ApprovedLeaves', foreignKey: 'approvedById' });
Leave.belongsTo(User, { as: 'ApprovedBy', foreignKey: 'approvedById' });

// LeaveBalance
User.hasOne(LeaveBalance, { foreignKey: 'userId' });
LeaveBalance.belongsTo(User, { foreignKey: 'userId' });

// Regularization
User.hasMany(Regularization, { foreignKey: 'userId' });
Regularization.belongsTo(User, { foreignKey: 'userId' });
Attendance.hasOne(Regularization, { foreignKey: 'attendanceId' });
Regularization.belongsTo(Attendance, { foreignKey: 'attendanceId' });
User.hasMany(Regularization, { as: 'ApprovedRegularizations', foreignKey: 'approvedById' });
Regularization.belongsTo(User, { as: 'ApprovedBy', foreignKey: 'approvedById' });

// Payroll
User.hasMany(Payroll, { foreignKey: 'userId' });
Payroll.belongsTo(User, { foreignKey: 'userId' });

// Notification
User.hasMany(Notification, { foreignKey: 'userId' });
Notification.belongsTo(User, { foreignKey: 'userId' });

// Log
User.hasMany(Log, { foreignKey: 'userId' });
Log.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
  sequelize,
  User,
  Attendance,
  Leave,
  LeaveBalance,
  Regularization,
  Holiday,
  Event,
  Payroll,
  Notification,
  Log,
};
