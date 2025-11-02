const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Initialize app
const app = express();

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Routes
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/profile', require('./routes/profileRoutes'));
app.use('/api/v1/fitness-activities', require('./routes/fitnessRoutes'));
app.use('/api/v1/fitness-goals', require('./routes/fitnessGoalRoutes'));
app.use('/api/v1/vital-signs', require('./routes/vitalSignRoutes'));
app.use('/api/v1/vital-sign-reminders', require('./routes/vitalSignReminderRoutes'));
app.use('/api/v1/notifications', require('./routes/notificationRoutes'));
app.use('/api/v1/recommendations', require('./routes/recommendationRoutes'));
app.use('/api/v1/appointments', require('./routes/appointmentRoutes'));
app.use('/api/v1/healthcare-providers', require('./routes/healthcareProviderRoutes'));
app.use('/api/v1/educational-resources', require('./routes/educationalResourceRoutes'));
app.use('/api/v1/dashboard', require('./routes/dashboardRoutes'));

// Root route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Healthpulse API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/v1/auth',
      profile: '/api/v1/profile',
      fitness: '/api/v1/fitness-activities',
      goals: '/api/v1/fitness-goals',
      vitalSigns: '/api/v1/vital-signs',
      vitalSignReminders: '/api/v1/vital-sign-reminders',
      notifications: '/api/v1/notifications',
      recommendations: '/api/v1/recommendations',
      appointments: '/api/v1/appointments',
      providers: '/api/v1/healthcare-providers',
      resources: '/api/v1/educational-resources',
      dashboard: '/api/v1/dashboard'
    }
  });
});

// Error handler middleware (must be last)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  
  // Start reminder scheduler
  try {
    const reminderScheduler = require('./jobs/reminderScheduler');
    reminderScheduler.startReminderScheduler();
    console.log('Reminder scheduler initialized');
  } catch (error) {
    console.error('Error starting reminder scheduler:', error);
  }
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`);
  // Close server & exit process
  server.close(() => process.exit(1));
});

