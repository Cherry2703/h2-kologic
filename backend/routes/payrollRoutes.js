const express = require('express');
const router = express.Router();
const { generatePayroll, getMyPayslips, getAllPayroll } = require('../controllers/payrollController');
const { protect, authorize } = require('../middleware/auth');

// @route   POST /api/payroll/generate
// @desc    Generate payslip
// @access  Private (HR / Admin)
router.post('/generate', protect, authorize('HR', 'Admin'), generatePayroll);

// @route   GET /api/payroll/my-payslips
// @desc    Get user payslips
// @access  Private
router.get('/my-payslips', protect, getMyPayslips);

// @route   GET /api/payroll
// @desc    Get all payroll records
// @access  Private (HR / Admin)
router.get('/', protect, authorize('HR', 'Admin'), getAllPayroll);

module.exports = router;
