/**
 * Reminder Scheduler Job
 * This job checks for reminders that need to be sent and creates notifications
 * 
 * To run this, you can:
 * 1. Use node-cron package
 * 2. Use a task scheduler
 * 3. Call this function periodically from your server
 */

const notificationService = require('../services/notificationService');

// Run reminder check every minute
exports.startReminderScheduler = () => {
  console.log('Reminder scheduler started - checking reminders every minute');
  
  // Check reminders every minute
  setInterval(async () => {
    try {
      await notificationService.processReminders();
    } catch (error) {
      console.error('Error in reminder scheduler:', error);
    }
  }, 60000); // 60 seconds
};

// For manual trigger (useful for testing)
exports.processRemindersNow = async () => {
  try {
    await notificationService.processReminders();
    console.log('Reminders processed successfully');
  } catch (error) {
    console.error('Error processing reminders:', error);
    throw error;
  }
};

