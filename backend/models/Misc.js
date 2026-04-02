const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Payroll = sequelize.define('Payroll', {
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
  month: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  year: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  basicSalary: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  allowances: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  deductions: {
    type: DataTypes.FLOAT,
    defaultValue: 0,
  },
  netSalary: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  payslipUrl: {
    type: DataTypes.STRING, // File path
  },
  status: {
    type: DataTypes.ENUM('DRAFT', 'GENERATED', 'PAID'),
    defaultValue: 'DRAFT',
  },
}, {
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'month', 'year'],
    }
  ],
});

const Notification = sequelize.define('Notification', {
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
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  type: {
    type: DataTypes.STRING, // 'LeaveRequest', 'Approval', 'System', etc.
  },
  isRead: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
});

const Log = sequelize.define('Log', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  details: {
    type: DataTypes.TEXT,
  },
  category: {
    type: DataTypes.STRING, // 'Auth', 'User', 'Attendance', 'Leave', 'Payroll', etc.
  },
});

module.exports = { Payroll, Notification, Log };
