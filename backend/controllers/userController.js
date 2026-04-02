const { User, LeaveBalance, Log } = require('../models');
const { validationResult } = require('express-validator');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getProfile = async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      include: [
        { model: User, as: 'ReportsTo', attributes: ['id', 'firstName', 'lastName', 'email', 'designation'] },
        { model: LeaveBalance },
      ],
    });

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all employees (HR / Admin)
// @route   GET /api/users
// @access  Private (HR / Admin)
const getAllUsers = async (req, res) => {
  try {
    let whereClause = {};
    if (req.user.role === 'Manager') {
      whereClause.reportsToId = req.user.id;
    }

    const users = await User.findAll({
      where: whereClause,
      attributes: { exclude: ['password'] },
    });
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Create new employee (HR / Admin)
// @route   POST /api/users
// @access  Private (HR / Admin)
const createUser = async (req, res) => {
  try {
    const user = await User.create(req.body);

    // Create initial leave balance
    await LeaveBalance.create({
      userId: user.id,
      earned_leave: 0,
      sick_leave: 5,
      casual_leave: 5,
      comp_off: 0,
      maternity_leave: user.gender === 'Female' ? 180 : 0,
      wfh_days: 0,
    });

    // Log the action
    await Log.create({
      userId: req.user.id,
      action: 'Create Employee',
      category: 'User',
      details: `Created new employee: ${user.firstName} ${user.lastName} (${user.employeeId})`,
    });

    res.status(201).json(user);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update employee (HR / Admin)
// @route   PUT /api/users/:id
// @access  Private (HR / Admin)
const updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.update(req.body);

    // Log the action
    await Log.create({
      userId: req.user.id,
      action: 'Update Employee',
      category: 'User',
      details: `Updated employee: ${user.firstName} ${user.lastName} (${user.employeeId})`,
    });

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete employee (HR / Admin)
// @route   DELETE /api/users/:id
// @access  Private (HR / Admin)
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    await user.destroy();

    // Log the action
    await Log.create({
      userId: req.user.id,
      action: 'Delete Employee',
      category: 'User',
      details: `Deleted employee: ${user.firstName} ${user.lastName} (${user.employeeId})`,
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = {
  getProfile,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
};
