const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const { sequelize } = require('./models');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static Folders
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api/uploads', express.static(path.join(__dirname, 'uploads')));

// Socket.io initialization
app.set('io', io);
io.on('connection', (socket) => {
  console.log('New client connected', socket.id);

  socket.on('join', (userId) => {
    socket.join(userId);
    console.log(`User joined: ${userId}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Basic Route
app.get('/', (req, res) => {
  res.send('HRMS API is running...');
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/attendance', require('./routes/attendanceRoutes'));
app.use('/api/leaves', require('./routes/leaveRoutes'));
app.use('/api/regularization', require('./routes/regularizationRoutes'));
app.use('/api/payroll', require('./routes/payrollRoutes'));
app.use('/api/misc', require('./routes/miscRoutes'));

// Initialize Cron Jobs
const { initCronJobs } = require('./utils/cronJobs');
initCronJobs();

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');
    
    // Ensure database directory exists
    const fs = require('fs');
    const dbDir = path.dirname(path.resolve(process.env.DB_PATH || './database/hrms.db'));
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true });
    }

    // Sync Database
    try {
      await sequelize.sync();
      console.log('Database synced.');
    } catch (syncError) {
      if (syncError.name === 'SequelizeDatabaseError' && syncError.parent?.code === 'SQLITE_ERROR') {
         console.warn('Database sync warning (likely index already exists):', syncError.message);
      } else {
        throw syncError;
      }
    }

    server.listen(PORT, () => {
      console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
  } catch (error) {
    console.error('Unable to connect to the database:', error);
  }
};

startServer();
