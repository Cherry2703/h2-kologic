const jwt = require('jsonwebtoken');
const { User, Log } = require('../models');
const { validationResult } = require('express-validator');

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(401).json({ message: 'The provided email was not found in our records.' });
    }

    if (!(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Incorrect password. Please verify and try again.' });
    }

    // Success path
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    });

    // Log the action
    await Log.create({
      userId: user.id,
      action: 'Secure Login',
      category: 'Auth',
      details: `Successful login session initialized from endpoint: ${req.ip}`,
    });

    res.json({
      id: user.id,
      employeeId: user.employeeId,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      token,
    });
  } catch (error) {
    console.error('CRITICAL LOGIN ERROR:', error);
    res.status(500).json({ message: 'Internal server error during authentication.' });
  }
};

// @desc    Update user password
// @route   PUT /api/auth/update-password
// @access  Private
const updatePassword = async (req, res) => {
  const { oldPassword, newPassword } = req.body;

  try {
    const user = await User.findByPk(req.user.id);

    if (user && (await user.comparePassword(oldPassword))) {
      user.password = newPassword;
      await user.save();

      // Log the action
      await Log.create({
        userId: user.id,
        action: 'Password Update',
        category: 'Auth',
        details: 'User successfully updated their password.',
      });

      res.status(200).json({ message: 'Password updated successfully' });
    } else {
      res.status(401).json({ message: 'Invalid old password' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { login, updatePassword };
