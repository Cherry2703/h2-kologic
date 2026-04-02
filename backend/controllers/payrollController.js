const { Payroll, User, Log, Notification } = require('../models');

// @desc    Generate payslip (HR/Admin)
// @route   POST /api/payroll/generate
// @access  Private (HR/Admin)
const generatePayroll = async (req, res) => {
  try {
    const { userId, month, year, basicSalary, allowances, deductions } = req.body;
    
    // Check if payroll already exists for this user and month/year
    const existing = await Payroll.findOne({ where: { userId, month, year } });
    if (existing) {
      return res.status(400).json({ message: 'Payroll for this month already exists for this user.' });
    }

    const netSalary = parseFloat(basicSalary) + parseFloat(allowances) - parseFloat(deductions);

    const payroll = await Payroll.create({
      userId,
      month,
      year,
      basicSalary,
      allowances,
      deductions,
      netSalary,
      status: 'GENERATED',
    });

    // Notify Employee
    const io = req.app.get('io');
    await Notification.create({
      userId,
      title: 'Payslip Generated',
      message: `Your payslip for ${month}/${year} has been generated. Net Salary: ${netSalary}`,
      type: 'PayrollNotification',
    });
    io.to(userId).emit('notification', { message: 'New payslip generated.' });

    // Log the action
    await Log.create({
      userId: req.user.id,
      action: 'Generate Payroll',
      category: 'Payroll',
      details: `Generated payroll for ${userId} for ${month}/${year}.`,
    });

    res.status(201).json(payroll);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get user payslips
// @route   GET /api/payroll/my-payslips
// @access  Private
const getMyPayslips = async (req, res) => {
  try {
    const payslips = await Payroll.findAll({
      where: { userId: req.user.id },
      order: [['year', 'DESC'], ['month', 'DESC']],
    });
    res.json(payslips);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get all payroll records (HR/Admin)
// @route   GET /api/payroll
// @access  Private (HR/Admin)
const getAllPayroll = async (req, res) => {
  try {
    const payrolls = await Payroll.findAll({
      include: [{ model: User, attributes: ['firstName', 'lastName', 'employeeId'] }],
      order: [['year', 'DESC'], ['month', 'DESC']],
    });
    res.json(payrolls);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { generatePayroll, getMyPayslips, getAllPayroll };
