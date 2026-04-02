const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Attendance = sequelize.define('Attendance', {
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
  date: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  clockIn: {
    type: DataTypes.DATE, // Timestamp
  },
  clockOut: {
    type: DataTypes.DATE, // Timestamp
  },
  clockInImage: {
    type: DataTypes.STRING, // File path
  },
  clockOutImage: {
    type: DataTypes.STRING, // File path
  },
  status: {
    type: DataTypes.ENUM('Present', 'Absent', 'Leave', 'Half Day', 'WFH'),
    defaultValue: 'Absent',
  },
  isLate: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'date'],
    }
  ],
});

module.exports = Attendance;
