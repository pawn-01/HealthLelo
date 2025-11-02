require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const NewsFeed = require('../models/NewsFeed');

const newsFeedData = [
  {
    title: 'Welcome to HealthPlus!',
    content: 'Thank you for joining our health tracking platform. Start logging your activities and vital signs to unlock achievements and track your progress!',
    type: 'Feature Update',
    priority: 'High',
    targetAudience: 'New Users',
    publishedAt: new Date(),
    expiresAt: null
  },
  {
    title: 'Daily Exercise Improves Mental Health',
    content: 'Recent studies show that just 30 minutes of daily exercise can significantly improve mood and reduce stress levels. Try incorporating a daily walk or light workout into your routine.',
    type: 'Health Tip',
    priority: 'Medium',
    targetAudience: 'All',
    publishedAt: new Date(),
    expiresAt: null
  },
  {
    title: 'New Dashboard Customization Feature',
    content: 'You can now customize your dashboard layout and choose which widgets to display. Click the "Customize" button to get started!',
    type: 'Feature Update',
    priority: 'High',
    targetAudience: 'All',
    publishedAt: new Date(),
    expiresAt: null
  },
  {
    title: 'Stay Hydrated This Summer',
    content: 'Proper hydration is crucial for maintaining good health. Aim for 8-10 glasses of water per day, especially during hot weather or when exercising.',
    type: 'Health Tip',
    priority: 'Medium',
    targetAudience: 'All',
    publishedAt: new Date(),
    expiresAt: null
  },
  {
    title: 'Track Your Progress Weekly',
    content: 'Regularly logging your fitness activities and vital signs helps you identify patterns and make informed health decisions. Set a weekly reminder!',
    type: 'Wellness News',
    priority: 'Low',
    targetAudience: 'Active Users',
    publishedAt: new Date(),
    expiresAt: null
  },
  {
    title: 'Sleep Quality Matters',
    content: 'Getting 7-9 hours of quality sleep each night is essential for physical and mental recovery. Maintain a consistent sleep schedule for best results.',
    type: 'Health Tip',
    priority: 'Medium',
    targetAudience: 'All',
    publishedAt: new Date(),
    expiresAt: null
  }
];

const seedNewsFeed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    let created = 0;
    let skipped = 0;

    for (const itemData of newsFeedData) {
      const existing = await NewsFeed.findOne({ title: itemData.title });

      if (!existing) {
        await NewsFeed.create(itemData);
        created++;
        console.log(`✓ Created: ${itemData.title}`);
      } else {
        skipped++;
        console.log(`- Already exists: ${itemData.title}`);
      }
    }

    console.log(`\n✅ Seeding complete!`);
    console.log(`   Created: ${created} news feed items`);
    console.log(`   Skipped: ${skipped} news feed items`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding news feed:', error);
    process.exit(1);
  }
};

seedNewsFeed();

