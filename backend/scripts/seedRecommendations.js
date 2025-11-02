require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User = require('../models/User');
const HealthRecommendation = require('../models/HealthRecommendation');

// Base recommendations data (25 recommendations - 5 of each type)
const baseRecommendationsData = [
  // Nutrition Recommendations (5)
  {
    category: 'Nutrition',
    title: 'Stay Hydrated - Drink More Water',
    description: 'Proper hydration is essential for overall health. Aim to drink at least 8 glasses of water daily to maintain optimal body function.',
    actionableSteps: [
      { step: 'Carry a water bottle with you throughout the day' },
      { step: 'Set reminders to drink water every 2 hours' },
      { step: 'Start your day with a glass of water' },
      { step: 'Include water-rich foods like fruits and vegetables in your diet' },
      { step: 'Monitor your urine color - light yellow indicates good hydration' }
    ],
    externalLinks: [{
      url: 'https://www.cdc.gov/nutrition/data-statistics/plain-water-the-healthier-choice.html',
      description: 'CDC - Water & Nutrition'
    }],
    priority: 'Medium'
  },
  {
    category: 'Nutrition',
    title: 'Eat a Balanced Diet with Fruits and Vegetables',
    description: 'Include a variety of colorful fruits and vegetables in your daily meals. Aim for at least 5 servings per day for optimal nutrition.',
    actionableSteps: [
      { step: 'Add one fruit or vegetable to each meal' },
      { step: 'Try a new vegetable or fruit each week' },
      { step: 'Keep fresh fruits visible for easy access' },
      { step: 'Prepare vegetable snacks ahead of time' },
      { step: 'Experiment with different cooking methods to enhance flavors' }
    ],
    externalLinks: [{
      url: 'https://www.myplate.gov/eat-healthy/fruits',
      description: 'MyPlate - Fruits & Vegetables Guide'
    }],
    priority: 'High'
  },
  {
    category: 'Nutrition',
    title: 'Reduce Processed Foods and Added Sugars',
    description: 'Limit consumption of processed foods and beverages high in added sugars. Focus on whole, unprocessed foods for better health.',
    actionableSteps: [
      { step: 'Read food labels to identify added sugars' },
      { step: 'Cook more meals at home using fresh ingredients' },
      { step: 'Choose whole grains over refined grains' },
      { step: 'Limit sugary drinks and replace with water or herbal tea' },
      { step: 'Plan meals ahead to avoid processed convenience foods' }
    ],
    externalLinks: [{
      url: 'https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/sugar/added-sugars',
      description: 'American Heart Association - Added Sugars'
    }],
    priority: 'High'
  },
  {
    category: 'Nutrition',
    title: 'Eat Regular Meals - Don\'t Skip Breakfast',
    description: 'Eating regular, balanced meals helps maintain stable blood sugar levels and provides consistent energy throughout the day.',
    actionableSteps: [
      { step: 'Start with a nutritious breakfast every morning' },
      { step: 'Eat meals at consistent times each day' },
      { step: 'Include protein, healthy fats, and carbohydrates in each meal' },
      { step: 'Plan healthy snacks between meals if needed' },
      { step: 'Listen to your body\'s hunger and fullness cues' }
    ],
    externalLinks: [{
      url: 'https://www.eatright.org/food/nutrition/eating-as-a-family/why-breakfast-is-still-important',
      description: 'Academy of Nutrition - Importance of Breakfast'
    }],
    priority: 'Medium'
  },
  {
    category: 'Nutrition',
    title: 'Limit Sodium Intake for Heart Health',
    description: 'High sodium intake can contribute to high blood pressure. Aim to consume less than 2,300mg of sodium per day.',
    actionableSteps: [
      { step: 'Check nutrition labels for sodium content' },
      { step: 'Use herbs and spices instead of salt when cooking' },
      { step: 'Rinse canned foods to reduce sodium' },
      { step: 'Limit processed and restaurant foods high in sodium' },
      { step: 'Cook from scratch to control sodium levels' }
    ],
    externalLinks: [{
      url: 'https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/sodium',
      description: 'American Heart Association - Sodium & Salt'
    }],
    priority: 'Medium'
  },
  // Exercise Recommendations (5)
  {
    category: 'Exercise',
    title: 'Aim for 150 Minutes of Moderate Exercise Weekly',
    description: 'Regular physical activity is crucial for maintaining good health. Aim for at least 150 minutes of moderate-intensity exercise per week.',
    actionableSteps: [
      { step: 'Start with 30 minutes of walking 5 days a week' },
      { step: 'Find activities you enjoy to stay motivated' },
      { step: 'Track your exercise using a fitness app or journal' },
      { step: 'Gradually increase intensity as your fitness improves' },
      { step: 'Include variety to prevent boredom' }
    ],
    externalLinks: [{
      url: 'https://www.cdc.gov/physicalactivity/basics/index.htm',
      description: 'CDC - Physical Activity Guidelines'
    }],
    priority: 'High'
  },
  {
    category: 'Exercise',
    title: 'Include Strength Training in Your Routine',
    description: 'Strength training helps build muscle mass, improve bone density, and boost metabolism. Include it 2-3 times per week.',
    actionableSteps: [
      { step: 'Start with bodyweight exercises like push-ups and squats' },
      { step: 'Gradually add resistance with weights or resistance bands' },
      { step: 'Focus on proper form to prevent injuries' },
      { step: 'Allow rest days between strength training sessions' },
      { step: 'Consult a fitness trainer if you\'re new to strength training' }
    ],
    externalLinks: [{
      url: 'https://www.cdc.gov/physicalactivity/basics/adults/index.htm',
      description: 'CDC - Strength Training for Adults'
    }],
    priority: 'Medium'
  },
  {
    category: 'Exercise',
    title: 'Take Walking Breaks Throughout the Day',
    description: 'Incorporating short walking breaks throughout your day can significantly improve your overall activity level and health.',
    actionableSteps: [
      { step: 'Take a 5-10 minute walk every hour if you sit for work' },
      { step: 'Use stairs instead of elevators when possible' },
      { step: 'Park farther away to get extra steps' },
      { step: 'Walk during phone calls or meetings when possible' },
      { step: 'Set a daily step goal and track your progress' }
    ],
    externalLinks: [{
      url: 'https://www.heart.org/en/healthy-living/fitness/walking',
      description: 'American Heart Association - Walking for Health'
    }],
    priority: 'Low'
  },
  {
    category: 'Exercise',
    title: 'Stretch Daily to Improve Flexibility',
    description: 'Daily stretching can improve flexibility, reduce muscle tension, and help prevent injuries. Make it part of your routine.',
    actionableSteps: [
      { step: 'Spend 10 minutes stretching in the morning or evening' },
      { step: 'Focus on major muscle groups' },
      { step: 'Hold each stretch for 15-30 seconds' },
      { step: 'Never stretch to the point of pain' },
      { step: 'Consider yoga or Pilates classes for structured stretching' }
    ],
    externalLinks: [{
      url: 'https://www.mayoclinic.org/healthy-lifestyle/fitness/in-depth/stretching/art-20047931',
      description: 'Mayo Clinic - Stretching Guide'
    }],
    priority: 'Low'
  },
  {
    category: 'Exercise',
    title: 'Find an Exercise Buddy for Motivation',
    description: 'Exercising with a partner or group can increase motivation, accountability, and make workouts more enjoyable.',
    actionableSteps: [
      { step: 'Ask a friend or family member to join you' },
      { step: 'Join a local fitness group or class' },
      { step: 'Find online workout communities for support' },
      { step: 'Schedule regular workout sessions together' },
      { step: 'Celebrate milestones and achievements together' }
    ],
    externalLinks: [{
      url: 'https://www.heart.org/en/healthy-living/fitness/getting-active/getting-active--staying-active',
      description: 'American Heart Association - Staying Active'
    }],
    priority: 'Low'
  },
  // Lifestyle Recommendations (5)
  {
    category: 'Lifestyle',
    title: 'Get 7-9 Hours of Quality Sleep Each Night',
    description: 'Adequate sleep is essential for physical and mental health. Prioritize getting 7-9 hours of quality sleep per night.',
    actionableSteps: [
      { step: 'Maintain a consistent sleep schedule, even on weekends' },
      { step: 'Create a relaxing bedtime routine' },
      { step: 'Keep your bedroom cool, dark, and quiet' },
      { step: 'Avoid screens and blue light 1 hour before bed' },
      { step: 'Limit caffeine and alcohol, especially in the evening' }
    ],
    externalLinks: [{
      url: 'https://www.cdc.gov/sleep/about_sleep/index.html',
      description: 'CDC - Sleep and Sleep Disorders'
    }],
    priority: 'High'
  },
  {
    category: 'Lifestyle',
    title: 'Manage Stress Through Relaxation Techniques',
    description: 'Chronic stress can negatively impact your health. Learn and practice stress management techniques regularly.',
    actionableSteps: [
      { step: 'Practice deep breathing exercises daily' },
      { step: 'Try meditation or mindfulness for 10 minutes daily' },
      { step: 'Engage in hobbies and activities you enjoy' },
      { step: 'Maintain a healthy work-life balance' },
      { step: 'Consider talking to a counselor if stress becomes overwhelming' }
    ],
    externalLinks: [{
      url: 'https://www.cdc.gov/emotional-wellbeing/mental-health/index.html',
      description: 'CDC - Mental Health & Stress Management'
    }],
    priority: 'Medium'
  },
  {
    category: 'Lifestyle',
    title: 'Limit Screen Time Before Bed',
    description: 'Excessive screen time, especially before bed, can disrupt sleep patterns and affect your overall well-being.',
    actionableSteps: [
      { step: 'Set a screen curfew 1 hour before bedtime' },
      { step: 'Use blue light filters on devices in the evening' },
      { step: 'Replace evening screen time with reading or relaxation' },
      { step: 'Keep electronic devices out of the bedroom' },
      { step: 'Set boundaries for work-related screen time after hours' }
    ],
    externalLinks: [{
      url: 'https://www.sleepfoundation.org/how-sleep-works/how-electronics-affect-sleep',
      description: 'Sleep Foundation - Electronics and Sleep'
    }],
    priority: 'Low'
  },
  {
    category: 'Lifestyle',
    title: 'Build and Maintain Social Connections',
    description: 'Strong social connections contribute to better mental health, reduced stress, and longer life expectancy.',
    actionableSteps: [
      { step: 'Schedule regular time with friends and family' },
      { step: 'Join clubs or groups with shared interests' },
      { step: 'Reach out to old friends you haven\'t spoken to' },
      { step: 'Volunteer in your community to meet new people' },
      { step: 'Be present and engaged during social interactions' }
    ],
    externalLinks: [{
      url: 'https://www.cdc.gov/emotional-wellbeing/social-connectedness/index.html',
      description: 'CDC - Social Connectedness'
    }],
    priority: 'Medium'
  },
  {
    category: 'Lifestyle',
    title: 'Practice Mindfulness and Gratitude',
    description: 'Regular mindfulness practice and expressing gratitude can improve mental well-being and overall life satisfaction.',
    actionableSteps: [
      { step: 'Start a daily gratitude journal' },
      { step: 'Take 5 minutes each morning for mindful breathing' },
      { step: 'Practice being present in daily activities' },
      { step: 'Reflect on three positive things each day' },
      { step: 'Try guided meditation apps or videos' }
    ],
    externalLinks: [{
      url: 'https://www.health.harvard.edu/healthbeat/giving-thanks-can-make-you-happier',
      description: 'Harvard Health - Benefits of Gratitude'
    }],
    priority: 'Low'
  },
  // Medical Recommendations (5)
  {
    category: 'Medical',
    title: 'Schedule Regular Health Check-ups',
    description: 'Regular preventive health check-ups help detect potential health issues early and maintain optimal health.',
    actionableSteps: [
      { step: 'Schedule annual physical exams with your primary care provider' },
      { step: 'Keep track of your medical appointments in a calendar' },
      { step: 'Bring a list of questions and concerns to appointments' },
      { step: 'Follow up on recommended screenings and tests' },
      { step: 'Maintain a personal health record of test results' }
    ],
    externalLinks: [{
      url: 'https://www.cdc.gov/prevention/index.html',
      description: 'CDC - Preventive Care'
    }],
    priority: 'High'
  },
  {
    category: 'Medical',
    title: 'Stay Up-to-Date with Vaccinations',
    description: 'Keeping vaccinations current is crucial for preventing serious illnesses and protecting both yourself and your community.',
    actionableSteps: [
      { step: 'Review your vaccination records annually' },
      { step: 'Consult with your healthcare provider about recommended vaccines' },
      { step: 'Get an annual flu vaccine' },
      { step: 'Stay informed about new vaccine recommendations' },
      { step: 'Keep a record of all vaccinations received' }
    ],
    externalLinks: [{
      url: 'https://www.cdc.gov/vaccines/adults/index.html',
      description: 'CDC - Adult Vaccination Information'
    }],
    priority: 'High'
  },
  {
    category: 'Medical',
    title: 'Know Your Family Medical History',
    description: 'Understanding your family medical history helps your healthcare provider assess your risk for certain conditions.',
    actionableSteps: [
      { step: 'Talk to family members about their health history' },
      { step: 'Document known conditions, causes of death, and ages of onset' },
      { step: 'Share this information with your healthcare provider' },
      { step: 'Update your family history as you learn new information' },
      { step: 'Consider genetic counseling if recommended' }
    ],
    externalLinks: [{
      url: 'https://www.cdc.gov/genomics/public/famhist.htm',
      description: 'CDC - Family Health History'
    }],
    priority: 'Medium'
  },
  {
    category: 'Medical',
    title: 'Take Medications as Prescribed',
    description: 'Following medication instructions exactly as prescribed by your healthcare provider is essential for treatment effectiveness and safety.',
    actionableSteps: [
      { step: 'Take medications at the same time each day' },
      { step: 'Use a pill organizer to stay organized' },
      { step: 'Set reminders for medication times' },
      { step: 'Never stop taking medications without consulting your doctor' },
      { step: 'Keep a list of all medications, including over-the-counter drugs' }
    ],
    externalLinks: [{
      url: 'https://www.fda.gov/consumers/consumer-updates/follow-prescription-drug-directions-carefully',
      description: 'FDA - Medication Safety'
    }],
    priority: 'High'
  },
  {
    category: 'Medical',
    title: 'Monitor Your Health Metrics Regularly',
    description: 'Regular monitoring of key health metrics like blood pressure, weight, and blood sugar helps detect changes early.',
    actionableSteps: [
      { step: 'Track your vital signs using the HealthPlus app' },
      { step: 'Schedule regular monitoring based on your healthcare provider\'s recommendations' },
      { step: 'Keep a log of your measurements' },
      { step: 'Share trends with your healthcare provider' },
      { step: 'Know your target ranges for each metric' }
    ],
    externalLinks: [{
      url: 'https://www.cdc.gov/healthyweight/assessing/index.html',
      description: 'CDC - Assessing Your Weight'
    }],
    priority: 'Medium'
  },
  // Wellness Recommendations (5)
  {
    category: 'Wellness',
    title: 'Practice Regular Self-Care',
    description: 'Self-care activities are essential for maintaining physical, mental, and emotional well-being. Make time for yourself regularly.',
    actionableSteps: [
      { step: 'Schedule dedicated self-care time each week' },
      { step: 'Identify activities that help you relax and recharge' },
      { step: 'Practice saying no to avoid overcommitment' },
      { step: 'Engage in activities that bring you joy' },
      { step: 'Remember that self-care is not selfish, it\'s necessary' }
    ],
    externalLinks: [{
      url: 'https://www.nimh.nih.gov/health/topics/caring-for-your-mental-health',
      description: 'NIMH - Caring for Your Mental Health'
    }],
    priority: 'Medium'
  },
  {
    category: 'Wellness',
    title: 'Spend Time Outdoors Daily',
    description: 'Spending time in nature has been shown to reduce stress, improve mood, and boost overall well-being.',
    actionableSteps: [
      { step: 'Take a 15-minute walk outside each day' },
      { step: 'Eat lunch outdoors when weather permits' },
      { step: 'Plan weekend activities in nature' },
      { step: 'Start a small garden or tend to houseplants' },
      { step: 'Practice outdoor activities like hiking or biking' }
    ],
    externalLinks: [{
      url: 'https://www.nps.gov/articles/health-benefits-of-nature.htm',
      description: 'National Park Service - Health Benefits of Nature'
    }],
    priority: 'Low'
  },
  {
    category: 'Wellness',
    title: 'Maintain a Work-Life Balance',
    description: 'Balancing work responsibilities with personal life is crucial for preventing burnout and maintaining overall wellness.',
    actionableSteps: [
      { step: 'Set clear boundaries between work and personal time' },
      { step: 'Take regular breaks during work hours' },
      { step: 'Use vacation days to rest and recharge' },
      { step: 'Avoid checking work emails after hours' },
      { step: 'Prioritize activities outside of work that you enjoy' }
    ],
    externalLinks: [{
      url: 'https://www.cdc.gov/niosh/topics/worklife/default.html',
      description: 'CDC - Work-Life Balance'
    }],
    priority: 'Medium'
  },
  {
    category: 'Wellness',
    title: 'Cultivate Healthy Relationships',
    description: 'Healthy relationships contribute significantly to your emotional and mental well-being. Invest time in nurturing them.',
    actionableSteps: [
      { step: 'Communicate openly and honestly with loved ones' },
      { step: 'Set aside quality time for relationships' },
      { step: 'Practice active listening' },
      { step: 'Resolve conflicts respectfully' },
      { step: 'Surround yourself with positive, supportive people' }
    ],
    externalLinks: [{
      url: 'https://www.cdc.gov/emotional-wellbeing/social-connectedness/affect-health.htm',
      description: 'CDC - How Social Connection Impacts Health'
    }],
    priority: 'Medium'
  },
  {
    category: 'Wellness',
    title: 'Engage in Hobbies and Creative Activities',
    description: 'Regular engagement in hobbies and creative pursuits can reduce stress, boost mood, and enhance overall life satisfaction.',
    actionableSteps: [
      { step: 'Identify activities you enjoy or want to try' },
      { step: 'Schedule regular time for hobbies each week' },
      { step: 'Join clubs or classes related to your interests' },
      { step: 'Try new creative activities like painting, writing, or music' },
      { step: 'Don\'t worry about perfection - focus on enjoyment' }
    ],
    externalLinks: [{
      url: 'https://www.health.harvard.edu/blog/the-importance-of-hobbies-for-stress-relief-2020110221556',
      description: 'Harvard Health - Hobbies and Stress Relief'
    }],
    priority: 'Low'
  }
];

const seedRecommendations = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Get all users
    const users = await User.find({});
    console.log(`Found ${users.length} users`);

    if (users.length === 0) {
      console.log('No users found. Please create a user first.');
      process.exit(0);
    }

    let totalCreated = 0;
    let totalSkipped = 0;

    // For each user, ensure all 25 base recommendations exist
    for (const user of users) {
      console.log(`\nProcessing user: ${user.email}`);
      
      for (const recData of baseRecommendationsData) {
        // Check if this recommendation already exists for this user
        const existing = await HealthRecommendation.findOne({
          user: user._id,
          title: recData.title
        });

        if (!existing) {
          // Create the recommendation for this user
          await HealthRecommendation.create({
            user: user._id,
            ...recData
          });
          totalCreated++;
          console.log(`  ✓ Created: ${recData.title}`);
        } else {
          totalSkipped++;
          console.log(`  - Already exists: ${recData.title}`);
        }
      }
    }

    console.log(`\n✅ Seeding complete!`);
    console.log(`   Created: ${totalCreated} recommendations`);
    console.log(`   Skipped: ${totalSkipped} recommendations`);
    console.log(`\nTotal base recommendations: ${baseRecommendationsData.length} per user`);
    console.log(`   - Nutrition: 5`);
    console.log(`   - Exercise: 5`);
    console.log(`   - Lifestyle: 5`);
    console.log(`   - Medical: 5`);
    console.log(`   - Wellness: 5`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding recommendations:', error);
    process.exit(1);
  }
};

// Run the seed function
seedRecommendations();

