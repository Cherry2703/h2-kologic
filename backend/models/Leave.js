const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Leave = sequelize.define('Leave', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  leaveType: {
    type: DataTypes.ENUM('Earned', 'Sick', 'Casual', 'Comp Off', 'Maternity', 'WFH', 'Half Day'),
    allowNull: false,
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'),
    defaultValue: 'PENDING',
  },
  approvedById: {
    type: DataTypes.UUID,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  totalDays: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
});

const LeaveBalance = sequelize.define('LeaveBalance', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    unique: true,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  earned_leave: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  sick_leave: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  casual_leave: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  comp_off: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  maternity_leave: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  wfh_days: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
});

module.exports = { Leave, LeaveBalance };
