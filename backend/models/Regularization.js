const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Regularization = sequelize.define('Regularization', {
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
  attendanceId: {
    type: DataTypes.UUID,
    references: {
      model: 'Attendances',
      key: 'id',
    },
  },
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  requestedClockIn: {
    type: DataTypes.DATE,
  },
  requestedClockOut: {
    type: DataTypes.DATE,
  },
  reason: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED'),
    defaultValue: 'PENDING',
  },
  approvedById: {
    type: DataTypes.UUID,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
});

module.exports = Regularization;
