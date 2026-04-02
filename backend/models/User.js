const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  // Identity
  employeeId: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
  },
  firstName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  middleName: {
    type: DataTypes.STRING,
  },
  lastName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  email: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false,
    validate: {
      isEmail: true,
    },
  },
  alternateEmail: {
    type: DataTypes.STRING,
    validate: {
      isEmail: true,
    },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  alternatePhone: {
    type: DataTypes.STRING,
  },
  photo: {
    type: DataTypes.STRING, // File path to photo
  },
  // Personal Info
  dateOfBirth: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  gender: {
    type: DataTypes.ENUM('Male', 'Female', 'Other'),
    allowNull: false,
  },
  bloodGroup: {
    type: DataTypes.STRING,
  },
  maritalStatus: {
    type: DataTypes.ENUM('Single', 'Married', 'Divorced', 'Widowed'),
  },
  // Government IDs
  panNumber: {
    type: DataTypes.STRING,
    unique: true,
  },
  aadharNumber: {
    type: DataTypes.STRING,
    unique: true,
  },
  passportNumber: {
    type: DataTypes.STRING,
    unique: true,
  },
  // Employment
  designation: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  department: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  employmentType: {
    type: DataTypes.ENUM('Full-time', 'Part-time', 'Contract', 'Intern'),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('Active', 'Inactive', 'Terminated'),
    defaultValue: 'Active',
  },
  dateOfJoining: {
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  // Address
  currentAddress: {
    type: DataTypes.TEXT,
  },
  permanentAddress: {
    type: DataTypes.TEXT,
  },
  city: {
    type: DataTypes.STRING,
  },
  state: {
    type: DataTypes.STRING,
  },
  country: {
    type: DataTypes.STRING,
  },
  pincode: {
    type: DataTypes.STRING,
  },
  // Emergency
  emergencyContactName: {
    type: DataTypes.STRING,
  },
  emergencyContactRelation: {
    type: DataTypes.STRING,
  },
  emergencyContactPhone: {
    type: DataTypes.STRING,
  },
  // Bank
  bankName: {
    type: DataTypes.STRING,
  },
  accountNumber: {
    type: DataTypes.STRING,
  },
  ifscCode: {
    type: DataTypes.STRING,
  },
  // Previous Employment
  previousCompanyName: {
    type: DataTypes.STRING,
  },
  previousDesignation: {
    type: DataTypes.STRING,
  },
  previousFromDate: {
    type: DataTypes.DATEONLY,
  },
  previousToDate: {
    type: DataTypes.DATEONLY,
  },
  relievingLetter: {
    type: DataTypes.STRING, // File path
  },
  // Education
  degree: {
    type: DataTypes.STRING,
  },
  degreeName: {
    type: DataTypes.STRING,
  },
  educationFrom: {
    type: DataTypes.DATEONLY,
  },
  educationTo: {
    type: DataTypes.DATEONLY,
  },
  marksOrGrade: {
    type: DataTypes.STRING,
  },
  provisionalCertificate: {
    type: DataTypes.STRING, // File path
  },
  consolidatedMarksMemo: {
    type: DataTypes.STRING, // File path
  },
  // System
  role: {
    type: DataTypes.ENUM('Employee', 'Manager', 'HR', 'Admin'),
    defaultValue: 'Employee',
  },
  reportsToId: {
    type: DataTypes.UUID,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
}, {
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(user.password, salt);
      }
    },
  },
});

User.prototype.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = User;
