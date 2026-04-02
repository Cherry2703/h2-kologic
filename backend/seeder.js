const { User, Attendance, Leave, LeaveBalance, Event, Holiday, Regularization, Notification, Log } = require('./models');
const sequelize = require('./config/database');
const { addDays, subYears, format } = require('date-fns');

const seed = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('Database synced (Syncing Ledger)...');

    // 1. Create Users (Admin, HR, Manager, Employee)
    const admin = await User.create({
      employeeId: 'ADM001',
      firstName: 'Vikram',
      lastName: 'Aditya',
      email: 'admin@hrms.com',
      password: 'adminpassword123',
      phone: '9876543210',
      role: 'Admin',
      designation: 'Chief Technology Officer',
      department: 'Technology',
      employmentType: 'Full-time',
      dateOfBirth: '1985-05-15',
      gender: 'Male',
      dateOfJoining: '2020-01-01',
      currentAddress: 'Banjara Hills, Road No 12, Hyderabad',
      bankName: 'HDFC Bank',
      accountNumber: '50100234567890',
      ifscCode: 'HDFC0001234'
    });

    const hr = await User.create({
      employeeId: 'HR001',
      firstName: 'Anjali',
      lastName: 'Sharma',
      email: 'hr@hrms.com',
      password: 'hrpassword123',
      phone: '9876543211',
      role: 'HR',
      designation: 'HR Director',
      department: 'Human Resources',
      employmentType: 'Full-time',
      dateOfBirth: '1990-08-20',
      gender: 'Female',
      dateOfJoining: '2021-06-15',
      reportsToId: null,
      currentAddress: 'Gachibowli, DLF Cyber City, Hyderabad',
      bankName: 'ICICI Bank',
      accountNumber: '001205678912',
      ifscCode: 'ICIC0000012'
    });

    // Explicitly set HR to report to themselves (as per requirement: HR manager is HR)
    hr.reportsToId = hr.id;
    await hr.save();

    const manager = await User.create({
      employeeId: 'MGR001',
      firstName: 'Rahul',
      lastName: 'Verma',
      email: 'manager@hrms.com',
      password: 'managerpassword123',
      phone: '9876543212',
      role: 'Manager',
      designation: 'Engineering Manager',
      department: 'Engineering',
      employmentType: 'Full-time',
      dateOfBirth: '1988-12-10',
      gender: 'Male',
      dateOfJoining: subYears(new Date(), 3).toISOString().slice(0, 10), // 3 years ago
      reportsToId: hr.id, // Manager reports to HR
      currentAddress: 'Kondapur, Hitech City, Hyderabad',
      bankName: 'Axis Bank',
      accountNumber: '91201004567890',
      ifscCode: 'UTIB0000123'
    });

    const employee = await User.create({
      employeeId: 'EMP001',
      firstName: 'John',
      lastName: 'Employee',
      email: 'employee@hrms.com',
      password: 'employeepassword123',
      phone: '9876543213',
      role: 'Employee',
      designation: 'Software Engineer',
      department: 'Engineering',
      employmentType: 'Full-time',
      // Set Birthday precisely 5 days from now for testing
      dateOfBirth: format(subYears(addDays(new Date(), 5), 28), 'yyyy-MM-dd'), 
      gender: 'Male',
      // Set Joining precisely 10 days from now (2 years ago) for anniversary testing
      dateOfJoining: format(subYears(addDays(new Date(), 10), 2), 'yyyy-MM-dd'),
      reportsToId: manager.id, // Employee reports to Manager
      currentAddress: 'Madhapur, Inorbit Mall Road, Hyderabad',
      bankName: 'State Bank of India',
      accountNumber: '34567890123',
      ifscCode: 'SBIN0004567'
    });

    // 2. Initialize Leave Balances
    const users = [admin, hr, manager, employee];
    for (const user of users) {
      await LeaveBalance.create({
        userId: user.id,
        earned_leave: 15,
        sick_leave: 12,
        casual_leave: 10,
        wfh_days: 20
      });
    }

    // 3. Seed 2026 Indian Holidays (Comprehensive)
    const holidays = [
      { name: 'Republic Day', date: '2026-01-26', description: 'National Holiday' },
      { name: 'Good Friday', date: '2026-04-03', description: 'Gazetted Holiday' },
      { name: 'Eid al-Fitr', date: '2026-03-20', description: 'Religious Holiday' },
      { name: 'Ambedkar Jayanti', date: '2026-04-14', description: 'National Holiday' },
      { name: 'Independence Day', date: '2026-08-15', description: 'National Holiday' },
      { name: 'Gandhi Jayanti', date: '2026-10-02', description: 'National Holiday' },
      { name: 'Christmas', date: '2026-12-25', description: 'Gazetted Holiday' }
    ];
    await Holiday.bulkCreate(holidays);

    // 4. Seed Organization Events in next 15 days
    const events = [
      { title: 'Q2 Planning Workshop', date: format(addDays(new Date(), 2), 'yyyy-MM-dd'), description: 'Strategic session' },
      { title: 'Tech Stack Upgrade Prep', date: format(addDays(new Date(), 12), 'yyyy-MM-dd'), description: 'Internal team sync' }
    ];
    await Event.bulkCreate(events);

    // 5. Seed Approved Leave (Employee on Leave in 3 days)
    await Leave.create({
      userId: employee.id,
      leaveType: 'Earned',
      startDate: format(addDays(new Date(), 3), 'yyyy-MM-dd'),
      endDate: format(addDays(new Date(), 5), 'yyyy-MM-dd'),
      totalDays: 3,
      reason: 'Personal break',
      status: 'APPROVED',
      approvedById: manager.id
    });

    // Yesterday's Attendance for timer/image testing
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().slice(0, 10);

    await Attendance.create({
      userId: employee.id,
      date: yesterdayStr,
      clockIn: new Date(yesterday.setHours(9, 5, 0)),
      clockOut: new Date(yesterday.setHours(18, 15, 0)),
      clockInImage: 'uploads/sample-in.jpg',
      clockOutImage: 'uploads/sample-out.jpg',
      status: 'Present'
    });

    console.log('Seed success: HRMS Ledger Initialized with Dynamic 15-Day Logic.');
  } catch (err) {
    console.error('Seed Error:', err);
  } finally {
    process.exit();
  }
};

seed();
