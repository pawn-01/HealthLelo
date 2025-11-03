const Profile = require('../models/Profile');
const VitalSign = require('../models/VitalSign');
const FitnessActivity = require('../models/FitnessActivity');
const HealthRecommendation = require('../models/HealthRecommendation');

// Helper function to randomly select items from an array
const selectRandomItems = (array, count) => {
  if (!array || array.length === 0) return [];
  const shuffled = [...array].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

// Hardcoded base recommendations for all users
const getBaseRecommendations = () => {
  return [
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
};

// Generate personalized health recommendations based on user profile and data
const generateRecommendations = async (userId) => {
  const profile = await Profile.findOne({ user: userId });
  if (!profile) return [];

  const recommendations = [];
  
  // Add base hardcoded recommendations
  const baseRecommendations = getBaseRecommendations();
  recommendations.push(...baseRecommendations);
  
  // Check weight status
  if (profile.weight && profile.height) {
    const heightInMeters = profile.height.unit === 'cm' 
      ? profile.height.value / 100 
      : profile.height.value * 0.3048;
    const weightInKg = profile.weight.unit === 'kg'
      ? profile.weight.value
      : profile.weight.value * 0.453592;
    
    const bmi = weightInKg / (heightInMeters * heightInMeters);
    
    // Check medical conditions before recommending weight management
    const medicalConditions = profile.medicalConditions || [];
    const conditions = medicalConditions.map(mc => mc.toLowerCase());
    const hasEatingDisorder = conditions.some(mc => 
      mc.includes('eating disorder') || mc.includes('anorexia') || mc.includes('bulimia')
    );
    
    if (!hasEatingDisorder) {
      if (bmi < 18.5) {
        recommendations.push({
          category: 'Nutrition',
          title: 'Underweight - Consider Healthy Weight Gain',
          description: 'Your BMI suggests you may be underweight. Consult with a healthcare provider or certified nutritionist for a safe, healthy weight gain plan.',
          actionableSteps: [
            { step: 'Consult with a healthcare provider or certified nutritionist before making dietary changes' },
            { step: 'Increase calorie intake gradually with nutrient-dense foods' },
            { step: 'Focus on strength training exercises with proper guidance' },
            { step: 'Monitor weight changes weekly and report to your healthcare provider' },
            { step: 'Avoid rapid weight gain which can be unhealthy' }
          ],
          externalLinks: [{
            url: 'https://www.eatright.org/health/wellness/your-overall-health/healthy-weight-gain',
            description: 'Academy of Nutrition and Dietetics - Healthy Weight Gain'
          }],
          priority: 'High'
        });
      } else if (bmi > 25 && bmi < 30) {
        recommendations.push({
          category: 'Exercise',
          title: 'Maintain Healthy Weight',
          description: 'Your BMI suggests focusing on weight management through a balanced approach. Regular exercise and a balanced diet can help, but always consult your healthcare provider.',
          actionableSteps: [
            { step: 'Aim for at least 150 minutes of moderate exercise per week (after doctor approval)' },
            { step: 'Incorporate strength training 2-3 times per week' },
            { step: 'Track your daily calorie intake with a healthcare provider\'s guidance' },
            { step: 'Consult with a healthcare provider or registered dietitian for personalized advice' },
            { step: 'Make gradual changes rather than drastic diets' }
          ],
          externalLinks: [{
            url: 'https://www.cdc.gov/healthyweight/index.html',
            description: 'CDC - Healthy Weight Information'
          }],
          priority: 'Medium'
        });
      } else if (bmi >= 30) {
        recommendations.push({
          category: 'Medical',
          title: 'Weight Management Consultation',
          description: 'Your BMI indicates it would be beneficial to work with healthcare professionals for safe and effective weight management.',
          actionableSteps: [
            { step: 'Schedule a consultation with your healthcare provider' },
            { step: 'Consider working with a registered dietitian' },
            { step: 'Develop a personalized weight management plan with medical supervision' },
            { step: 'Start with small, sustainable lifestyle changes' },
            { step: 'Monitor progress with regular medical check-ups' }
          ],
          externalLinks: [{
            url: 'https://www.niddk.nih.gov/health-information/weight-management',
            description: 'NIH - Weight Management Resources'
          }],
          priority: 'High'
        });
      }
    }
  }

  // Check vital signs - fetch once to reuse later (get latest by createdAt)
  let recentVitalSigns = await VitalSign.find({ user: userId })
    .sort({ createdAt: -1, date: -1 })
    .limit(30); // Get more to check for latest abnormal readings

  // Get latest vital sign for each type to check if currently abnormal
  const vitalTypes = await VitalSign.distinct('type', { user: userId });
  const latestVitalsByType = {};
  for (const type of vitalTypes) {
    const latest = await VitalSign.findOne({ user: userId, type })
      .sort({ createdAt: -1, date: -1 })
      .lean();
    if (latest) {
      latestVitalsByType[type] = latest;
    }
  }
  
  // Get currently abnormal vitals (latest reading is abnormal)
  const currentlyAbnormalVitals = Object.values(latestVitalsByType).filter(vs => vs.isAbnormal);
  const abnormalTypes = [...new Set(currentlyAbnormalVitals.map(vs => vs.type))];
  
  // Prioritize recommendations based on abnormal vitals
  if (abnormalTypes.length > 0) {
    abnormalTypes.forEach(type => {
      if (type === 'Blood Pressure') {
        const bpMedicalOptions = [
          {
            category: 'Medical',
            title: 'Monitor Blood Pressure - Action Required',
            description: 'Your latest blood pressure readings are outside the normal range. This requires immediate medical attention. Please consult with your healthcare provider before making any changes to your lifestyle or medications.',
            actionableSteps: [
              { step: 'Schedule an appointment with your healthcare provider immediately' },
              { step: 'Continue monitoring blood pressure daily at the same time as recommended by your doctor' },
              { step: 'Follow your healthcare provider\'s dietary recommendations regarding sodium intake' },
              { step: 'Engage in physical activity only as approved by your healthcare provider' },
              { step: 'Manage stress through relaxation techniques approved by your doctor' },
              { step: 'Take medications exactly as prescribed' }
            ],
            externalLinks: [{
              url: 'https://www.heart.org/en/health-topics/high-blood-pressure',
              description: 'American Heart Association - High Blood Pressure'
            }],
            priority: 'High'
          },
          {
            category: 'Medical',
            title: 'Hypertension Management - Immediate Healthcare Consultation',
            description: 'Your elevated blood pressure readings require prompt medical evaluation. Consult with your healthcare provider to develop an appropriate management plan.',
            actionableSteps: [
              { step: 'Contact your healthcare provider as soon as possible' },
              { step: 'Keep a blood pressure log for your next appointment' },
              { step: 'Follow medication instructions exactly if prescribed' },
              { step: 'Avoid salt and processed foods until medical consultation' },
              { step: 'Rest and avoid strenuous activities until cleared by your doctor' }
            ],
            externalLinks: [{
              url: 'https://www.heart.org/en/health-topics/high-blood-pressure',
              description: 'American Heart Association - High Blood Pressure'
            }],
            priority: 'High'
          }
        ];
        
        const bpNutritionOptions = [
          {
            category: 'Nutrition',
            title: 'Lower Sodium Intake for Blood Pressure Management',
            description: 'Based on your abnormal blood pressure readings, reducing sodium intake is crucial. Consult with your healthcare provider for specific dietary recommendations.',
            actionableSteps: [
              { step: 'Consult your healthcare provider for daily sodium limits' },
              { step: 'Read food labels to identify sodium content' },
              { step: 'Use herbs and spices instead of salt when cooking' },
              { step: 'Rinse canned foods to reduce sodium' },
              { step: 'Cook from scratch to control sodium levels' },
              { step: 'Limit processed and restaurant foods' }
            ],
            externalLinks: [{
              url: 'https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/sodium',
              description: 'American Heart Association - Sodium & Salt'
            }],
            priority: 'High'
          },
          {
            category: 'Nutrition',
            title: 'DASH Diet for Blood Pressure Control',
            description: 'The DASH (Dietary Approaches to Stop Hypertension) diet is proven to help lower blood pressure. Please discuss with your healthcare provider before starting.',
            actionableSteps: [
              { step: 'Increase intake of fruits and vegetables to 8-10 servings daily' },
              { step: 'Choose whole grains instead of refined grains' },
              { step: 'Include low-fat dairy products' },
              { step: 'Opt for lean proteins like fish, poultry, and legumes' },
              { step: 'Limit sodium to less than 2,300mg per day' },
              { step: 'Consult with a dietitian for personalized meal planning' }
            ],
            externalLinks: [{
              url: 'https://www.nhlbi.nih.gov/education/dash-eating-plan',
              description: 'NIH - DASH Eating Plan'
            }],
            priority: 'High'
          }
        ];
        
        const bpLifestyleOptions = [
          {
            category: 'Lifestyle',
            title: 'Reduce Stress to Lower Blood Pressure',
            description: 'Chronic stress can contribute to elevated blood pressure. Adopt stress-management techniques as approved by your healthcare provider.',
            actionableSteps: [
              { step: 'Practice deep breathing exercises for 10 minutes daily' },
              { step: 'Try meditation or mindfulness techniques' },
              { step: 'Engage in gentle physical activity if approved by your doctor' },
              { step: 'Prioritize adequate sleep (7-9 hours nightly)' },
              { step: 'Consider talking to a counselor about stress management' }
            ],
            externalLinks: [{
              url: 'https://www.heart.org/en/healthy-living/healthy-lifestyle/stress-management',
              description: 'American Heart Association - Stress Management'
            }],
            priority: 'Medium'
          }
        ];
        
        // Select 1 Medical, 1 Nutrition, and randomly include Lifestyle
        const selectedMedical = selectRandomItems(bpMedicalOptions, 1);
        const selectedNutrition = selectRandomItems(bpNutritionOptions, 1);
        const selectedLifestyle = selectRandomItems(bpLifestyleOptions, Math.floor(Math.random() * 2)); // 0 or 1
        
        recommendations.push(...selectedMedical, ...selectedNutrition, ...selectedLifestyle);
      }
      
      if (type === 'Heart Rate') {
        const hrOptions = [
          {
            category: 'Medical',
            title: 'Irregular Heart Rate Detected - Consult Healthcare Provider',
            description: 'Your latest heart rate readings are outside the normal range. Please consult with your healthcare provider before making any lifestyle changes.',
            actionableSteps: [
              { step: 'Schedule an appointment with your healthcare provider for evaluation' },
              { step: 'Avoid caffeine and stimulants only if recommended by your doctor' },
              { step: 'Practice stress management techniques as appropriate' },
              { step: 'Ensure adequate sleep (7-9 hours) as recommended' },
              { step: 'Follow all medical advice from your healthcare provider' }
            ],
            externalLinks: [{
              url: 'https://www.heart.org/en/health-topics/arrhythmia',
              description: 'American Heart Association - Arrhythmia Information'
            }],
            priority: 'High'
          },
          {
            category: 'Medical',
            title: 'Abnormal Heart Rhythm - Cardiac Evaluation Needed',
            description: 'Your heart rate irregularities warrant immediate medical assessment. Contact your healthcare provider for a comprehensive cardiac evaluation.',
            actionableSteps: [
              { step: 'Contact your healthcare provider immediately' },
              { step: 'Document when heart rate irregularities occur and any associated symptoms' },
              { step: 'Avoid strenuous activities until medically cleared' },
              { step: 'Limit alcohol and caffeine intake' },
              { step: 'Follow all prescribed cardiac medications if any' }
            ],
            externalLinks: [{
              url: 'https://www.heart.org/en/health-topics/arrhythmia',
              description: 'American Heart Association - Arrhythmia Information'
            }],
            priority: 'High'
          },
          {
            category: 'Lifestyle',
            title: 'Heart Rate Management Through Breathing Exercises',
            description: 'Practicing controlled breathing can help regulate irregular heart rhythms. Discuss with your healthcare provider before starting.',
            actionableSteps: [
              { step: 'Practice deep, slow breathing exercises twice daily' },
              { step: 'Try the 4-7-8 breathing technique: inhale 4s, hold 7s, exhale 8s' },
              { step: 'Avoid stimulants that may affect heart rate' },
              { step: 'Stay well-hydrated throughout the day' },
              { step: 'Get adequate rest and sleep' }
            ],
            externalLinks: [{
              url: 'https://www.health.harvard.edu/mind-and-mood/relaxation-techniques-breath-control-helps-quell-erratic-stress',
              description: 'Harvard Health - Breathing Techniques'
            }],
            priority: 'Medium'
          }
        ];
        
        const selected = selectRandomItems(hrOptions, 1);
        recommendations.push(...selected);
      }
      
      if (type === 'Blood Sugar') {
        const sugarMedicalOptions = [
          {
            category: 'Medical',
            title: 'Blood Sugar Levels Out of Range - Medical Attention Needed',
            description: 'Your latest blood sugar readings are outside the normal range. Please consult with your healthcare provider immediately for proper management.',
            actionableSteps: [
              { step: 'Schedule an appointment with your healthcare provider immediately' },
              { step: 'Monitor blood sugar levels regularly as recommended by your doctor' },
              { step: 'Follow a balanced meal plan with consistent meal times' },
              { step: 'Take medications as prescribed by your healthcare provider' },
              { step: 'Work with a certified diabetes educator for personalized guidance' }
            ],
            externalLinks: [{
              url: 'https://www.diabetes.org/',
              description: 'American Diabetes Association'
            }],
            priority: 'High'
          },
          {
            category: 'Medical',
            title: 'Abnormal Blood Glucose - Diabetes Screening Recommended',
            description: 'Your blood sugar readings indicate a need for professional evaluation. Early detection and management are crucial for optimal health outcomes.',
            actionableSteps: [
              { step: 'Schedule comprehensive blood sugar testing with your healthcare provider' },
              { step: 'Discuss HbA1c testing for long-term blood sugar assessment' },
              { step: 'Maintain detailed glucose logs for your medical team' },
              { step: 'Follow all medical recommendations promptly' },
              { step: 'Consider consulting with an endocrinologist if advised' }
            ],
            externalLinks: [{
              url: 'https://www.diabetes.org/diabetes/type-2',
              description: 'American Diabetes Association - Type 2 Diabetes'
            }],
            priority: 'High'
          }
        ];
        
        const sugarNutritionOptions = [
          {
            category: 'Nutrition',
            title: 'Blood Sugar Management Through Balanced Nutrition',
            description: 'Based on your abnormal blood sugar readings, maintaining stable blood sugar through a balanced diet is important. Always consult with your healthcare provider before making dietary changes.',
            actionableSteps: [
              { step: 'Follow a balanced meal plan with consistent meal times' },
              { step: 'Monitor carbohydrate intake as recommended by your healthcare provider' },
              { step: 'Include fiber-rich foods in your diet' },
              { step: 'Avoid skipping meals' },
              { step: 'Work with a registered dietitian for personalized meal planning' }
            ],
            externalLinks: [{
              url: 'https://www.diabetes.org/healthy-living/recipes-nutrition',
              description: 'American Diabetes Association - Nutrition Resources'
            }],
            priority: 'High'
          },
          {
            category: 'Nutrition',
            title: 'Carbohydrate Counting for Stable Blood Sugar',
            description: 'Learning to count carbohydrates can help maintain more stable blood sugar levels. Work with a diabetes educator or dietitian for personalized guidance.',
            actionableSteps: [
              { step: 'Learn to identify carbohydrate-containing foods' },
              { step: 'Track carbohydrate intake at each meal' },
              { step: 'Aim for consistent carb amounts at similar times daily' },
              { step: 'Read nutrition labels carefully' },
              { step: 'Keep a food and glucose log to identify patterns' }
            ],
            externalLinks: [{
              url: 'https://www.diabetes.org/healthy-living/recipes-nutrition/understanding-carbs',
              description: 'American Diabetes Association - Carbohydrates'
            }],
            priority: 'High'
          }
        ];
        
        const selectedMedical = selectRandomItems(sugarMedicalOptions, 1);
        const selectedNutrition = selectRandomItems(sugarNutritionOptions, 1);
        recommendations.push(...selectedMedical, ...selectedNutrition);
      }
      
      if (type === 'Temperature') {
        const tempOptions = [
          {
            category: 'Medical',
            title: 'Abnormal Body Temperature - Seek Medical Advice',
            description: 'Your latest temperature reading is outside the normal range. Please consult with your healthcare provider to determine the cause.',
            actionableSteps: [
              { step: 'Schedule an appointment with your healthcare provider' },
              { step: 'Monitor your temperature regularly' },
              { step: 'Stay hydrated and rest as recommended' },
              { step: 'Follow your healthcare provider\'s advice' }
            ],
            externalLinks: [{
              url: 'https://www.cdc.gov/fever/',
              description: 'CDC - Fever Information'
            }],
            priority: 'High'
          },
          {
            category: 'Medical',
            title: 'Fever Management - Medical Evaluation Recommended',
            description: 'Your elevated body temperature may indicate an underlying condition requiring medical attention. Contact your healthcare provider promptly.',
            actionableSteps: [
              { step: 'Contact your healthcare provider, especially if fever persists' },
              { step: 'Monitor temperature every 4-6 hours and document readings' },
              { step: 'Stay well-hydrated with water and electrolyte solutions' },
              { step: 'Get plenty of rest to aid recovery' },
              { step: 'Seek immediate medical attention if fever is very high (>103°F or >39.4°C)' }
            ],
            externalLinks: [{
              url: 'https://www.cdc.gov/fever/',
              description: 'CDC - Fever Information'
            }],
            priority: 'High'
          },
          {
            category: 'Lifestyle',
            title: 'Support Immune System During Fever',
            description: 'While managing an abnormal temperature, focus on rest and hydration to support your immune system.',
            actionableSteps: [
              { step: 'Get 8-10 hours of sleep nightly' },
              { step: 'Stay hydrated with water, herbal teas, and clear broths' },
              { step: 'Avoid strenuous activities until temperature normalizes' },
              { step: 'Eat light, nutrient-dense foods' },
              { step: 'Practice gentle breathing exercises if not too fatigued' }
            ],
            externalLinks: [{
              url: 'https://www.hopkinsmedicine.org/health/conditions-and-diseases/fever',
              description: 'Johns Hopkins - Fever Management'
            }],
            priority: 'Medium'
          }
        ];
        
        const selected = selectRandomItems(tempOptions, 1);
        recommendations.push(...selected);
      }
      
      if (type === 'Cholesterol') {
        const cholMedicalOptions = [
          {
            category: 'Medical',
            title: 'High Cholesterol Levels - Lifestyle Changes Needed',
            description: 'Your latest cholesterol reading is elevated. Work with your healthcare provider to develop a plan for lowering cholesterol through diet and lifestyle changes.',
            actionableSteps: [
              { step: 'Schedule a consultation with your healthcare provider' },
              { step: 'Follow a heart-healthy diet as recommended by your doctor' },
              { step: 'Increase physical activity after doctor approval' },
              { step: 'Limit saturated and trans fats' },
              { step: 'Take medications as prescribed if recommended' }
            ],
            externalLinks: [{
              url: 'https://www.heart.org/en/health-topics/cholesterol',
              description: 'American Heart Association - Cholesterol'
            }],
            priority: 'High'
          },
          {
            category: 'Medical',
            title: 'Elevated Cholesterol - Cardiovascular Risk Management',
            description: 'High cholesterol increases cardiovascular disease risk. Comprehensive management with your healthcare provider is essential for long-term heart health.',
            actionableSteps: [
              { step: 'Undergo comprehensive lipid panel testing as recommended' },
              { step: 'Discuss statin therapy options if appropriate for your risk level' },
              { step: 'Implement lifestyle modifications immediately' },
              { step: 'Set up follow-up cholesterol testing schedule' },
              { step: 'Consider cardiac risk assessment if recommended' }
            ],
            externalLinks: [{
              url: 'https://www.heart.org/en/health-topics/cholesterol/about-cholesterol',
              description: 'American Heart Association - About Cholesterol'
            }],
            priority: 'High'
          }
        ];
        
        const cholNutritionOptions = [
          {
            category: 'Nutrition',
            title: 'Heart-Healthy Diet for Cholesterol Management',
            description: 'Based on your elevated cholesterol levels, following a heart-healthy diet can help. Consult with your healthcare provider for specific recommendations.',
            actionableSteps: [
              { step: 'Limit saturated and trans fats' },
              { step: 'Include omega-3 rich foods like fish' },
              { step: 'Eat more soluble fiber from oats, beans, and fruits' },
              { step: 'Include plant sterols in your diet' },
              { step: 'Work with a registered dietitian for personalized meal planning' }
            ],
            externalLinks: [{
              url: 'https://www.heart.org/en/healthy-living/healthy-eating/eat-smart/fats',
              description: 'American Heart Association - Fats and Oils'
            }],
            priority: 'High'
          },
          {
            category: 'Nutrition',
            title: 'Mediterranean Diet for Cholesterol Reduction',
            description: 'The Mediterranean diet pattern is proven to help lower cholesterol levels. Discuss this approach with your healthcare provider.',
            actionableSteps: [
              { step: 'Increase consumption of fresh fruits and vegetables daily' },
              { step: 'Include healthy fats like olive oil, nuts, and avocados' },
              { step: 'Choose whole grains over refined grains' },
              { step: 'Eat fish at least twice weekly' },
              { step: 'Limit red meat and choose lean poultry in moderation' },
              { step: 'Enjoy moderate amounts of red wine if your doctor approves' }
            ],
            externalLinks: [{
              url: 'https://www.mayoclinic.org/healthy-lifestyle/nutrition-and-healthy-eating/in-depth/mediterranean-diet/art-20047801',
              description: 'Mayo Clinic - Mediterranean Diet'
            }],
            priority: 'High'
          }
        ];
        
        const cholExerciseOptions = [
          {
            category: 'Exercise',
            title: 'Aerobic Exercise for Cholesterol Management',
            description: 'Regular cardiovascular exercise can help improve cholesterol levels. Start slowly after consulting with your healthcare provider.',
            actionableSteps: [
              { step: 'Begin with 30 minutes of moderate exercise most days' },
              { step: 'Choose activities you enjoy like brisk walking, swimming, or cycling' },
              { step: 'Gradually increase intensity as fitness improves' },
              { step: 'Aim for at least 150 minutes of moderate exercise weekly' },
              { step: 'Track progress and celebrate milestones' }
            ],
            externalLinks: [{
              url: 'https://www.heart.org/en/healthy-living/fitness/fitness-basics/aha-recs-for-physical-activity-in-adults',
              description: 'American Heart Association - Exercise Guidelines'
            }],
            priority: 'Medium'
          }
        ];
        
        const selectedMedical = selectRandomItems(cholMedicalOptions, 1);
        const selectedNutrition = selectRandomItems(cholNutritionOptions, 1);
        const selectedExercise = selectRandomItems(cholExerciseOptions, Math.floor(Math.random() * 2)); // 0 or 1
        
        recommendations.push(...selectedMedical, ...selectedNutrition, ...selectedExercise);
      }
    });
  }

  // Check fitness activity levels - fetch once to reuse later
  let recentActivities = await FitnessActivity.find({ user: userId })
    .sort({ date: -1 })
    .limit(30); // Last 30 activities

  if (recentActivities.length < 10) {
    recommendations.push({
      category: 'Exercise',
      title: 'Increase Physical Activity',
      description: 'You\'re not meeting the recommended physical activity levels. Aim for at least 150 minutes of moderate exercise per week.',
      actionableSteps: [
        { step: 'Start with 30 minutes of walking daily' },
        { step: 'Find an activity you enjoy' },
        { step: 'Set realistic weekly fitness goals' },
        { step: 'Track your progress using the fitness tracker' }
      ],
      priority: 'Medium'
    });
  }

  // Check medical conditions - Generate recommendations that don't conflict
  if (profile.medicalConditions && profile.medicalConditions.length > 0) {
    const conditions = profile.medicalConditions.map(mc => mc.toLowerCase());
    
    // Diabetes management
    if (conditions.some(mc => mc.includes('diabetes'))) {
      recommendations.push({
        category: 'Nutrition',
        title: 'Diabetes Management - Balanced Nutrition',
        description: 'Based on your medical history, focus on maintaining stable blood sugar levels through a balanced diet. Always consult with your healthcare provider before making dietary changes.',
        actionableSteps: [
          { step: 'Monitor blood sugar levels regularly as recommended by your doctor' },
          { step: 'Follow a balanced meal plan with consistent meal times' },
          { step: 'Engage in regular physical activity after consulting your healthcare provider' },
          { step: 'Take medications as prescribed' },
          { step: 'Work with a certified diabetes educator for personalized guidance' }
        ],
        externalLinks: [{
          url: 'https://www.diabetes.org/healthy-living/recipes-nutrition',
          description: 'American Diabetes Association - Nutrition Resources'
        }],
        priority: 'High'
      });
    }
    
    // Heart conditions - avoid conflicting advice
    if (conditions.some(mc => mc.includes('heart') || mc.includes('cardiac') || mc.includes('hypertension'))) {
      recommendations.push({
        category: 'Medical',
        title: 'Heart Health Management',
        description: 'Based on your medical history, maintaining heart health is important. Follow your healthcare provider\'s guidance and make lifestyle changes gradually.',
        actionableSteps: [
          { step: 'Follow your prescribed medication regimen exactly' },
          { step: 'Monitor blood pressure regularly if recommended' },
          { step: 'Gradually increase physical activity after doctor approval' },
          { step: 'Follow a heart-healthy diet as recommended by your healthcare provider' },
          { step: 'Schedule regular check-ups with your cardiologist' }
        ],
        externalLinks: [{
          url: 'https://www.heart.org/en/healthy-living',
          description: 'American Heart Association - Healthy Living'
        }],
        priority: 'High'
      });
    }
    
    // Avoid recommendations that conflict with medical conditions
    // Example: Don't recommend high-intensity exercise for heart conditions
    const hasHeartCondition = conditions.some(mc => 
      mc.includes('heart') || mc.includes('cardiac') || mc.includes('hypertension')
    );
    
    if (!hasHeartCondition && recentActivities.length < 10) {
      recommendations.push({
        category: 'Exercise',
        title: 'Increase Physical Activity',
        description: 'You\'re not meeting the recommended physical activity levels. Aim for at least 150 minutes of moderate exercise per week. Always consult your doctor before starting a new exercise program.',
        actionableSteps: [
          { step: 'Start with 30 minutes of walking daily' },
          { step: 'Find an activity you enjoy' },
          { step: 'Set realistic weekly fitness goals' },
          { step: 'Track your progress using the fitness tracker' },
          { step: 'Consult your healthcare provider before beginning any new exercise regimen' }
        ],
        externalLinks: [{
          url: 'https://www.cdc.gov/physicalactivity/basics/index.htm',
          description: 'CDC - Physical Activity Guidelines'
        }],
        priority: 'Medium'
      });
    }
  } else {
    // No medical conditions - safe to recommend general exercise
    if (recentActivities.length < 10) {
      recommendations.push({
        category: 'Exercise',
        title: 'Increase Physical Activity',
        description: 'You\'re not meeting the recommended physical activity levels. Aim for at least 150 minutes of moderate exercise per week.',
        actionableSteps: [
          { step: 'Start with 30 minutes of walking daily' },
          { step: 'Find an activity you enjoy' },
          { step: 'Set realistic weekly fitness goals' },
          { step: 'Track your progress using the fitness tracker' }
        ],
        externalLinks: [{
          url: 'https://www.cdc.gov/physicalactivity/basics/index.htm',
          description: 'CDC - Physical Activity Guidelines'
        }],
        priority: 'Medium'
      });
    }
  }

  // Smart selection: Choose only 1-2 most relevant recommendations per category (total 5-10)
  // Based on user's fitness goals and profile data
  const selectedRecommendations = [];
  const categories = ['Nutrition', 'Exercise', 'Lifestyle', 'Medical', 'Wellness'];
  
  // Get user's fitness goals
  const fitnessGoals = (profile.fitnessGoals || []).map(g => g.goal.toLowerCase());
  
  // Analyze goals to determine what recommendations are most relevant
  const goalKeywords = {
    weight: ['weight', 'lose weight', 'gain weight', 'weight loss', 'weight gain', 'slim', 'overweight', 'underweight'],
    muscle: ['muscle', 'strength', 'build muscle', 'gain muscle', 'bulk'],
    cardio: ['cardio', 'endurance', 'cardiovascular', 'running', 'cycling', 'heart health'],
    nutrition: ['nutrition', 'diet', 'eat', 'food', 'healthy eating', 'meal'],
    stress: ['stress', 'relax', 'mental health', 'anxiety', 'depression'],
    activity: ['activity', 'exercise', 'fitness', 'workout', 'active'],
    sleep: ['sleep', 'rest', 'energy'],
    health: ['health', 'wellness', 'medical', 'condition']
  };
  
  // Function to check if goals match a recommendation
  const matchesGoal = (recTitle, recDescription) => {
    const text = (recTitle + ' ' + recDescription).toLowerCase();
    let matchScore = 0;
    
    // Check each goal against recommendation
    fitnessGoals.forEach(goal => {
      // Weight-related goals
      if (goalKeywords.weight.some(kw => goal.includes(kw))) {
        if (text.includes('weight') || text.includes('sodium') || text.includes('processed') || 
            text.includes('calorie') || text.includes('diet') || text.includes('balanced')) {
          matchScore += 3;
        }
        if (text.includes('exercise') || text.includes('activity')) matchScore += 2;
      }
      
      // Muscle/strength goals
      if (goalKeywords.muscle.some(kw => goal.includes(kw))) {
        if (text.includes('strength') || text.includes('muscle') || text.includes('protein') || 
            text.includes('balanced')) {
          matchScore += 3;
        }
      }
      
      // Cardio/endurance goals
      if (goalKeywords.cardio.some(kw => goal.includes(kw))) {
        if (text.includes('exercise') || text.includes('cardio') || text.includes('walking') || 
            text.includes('activity') || text.includes('heart')) {
          matchScore += 3;
        }
      }
      
      // Nutrition goals
      if (goalKeywords.nutrition.some(kw => goal.includes(kw))) {
        if (text.includes('nutrition') || text.includes('diet') || text.includes('food') || 
            text.includes('eating') || text.includes('meal') || text.includes('fruits') || 
            text.includes('vegetables')) {
          matchScore += 3;
        }
      }
      
      // Stress/mental health goals
      if (goalKeywords.stress.some(kw => goal.includes(kw))) {
        if (text.includes('stress') || text.includes('sleep') || text.includes('relaxation') || 
            text.includes('mindfulness') || text.includes('gratitude') || text.includes('self-care')) {
          matchScore += 3;
        }
      }
      
      // Activity/exercise goals
      if (goalKeywords.activity.some(kw => goal.includes(kw))) {
        if (text.includes('exercise') || text.includes('activity') || text.includes('walking') || 
            text.includes('training') || text.includes('fitness')) {
          matchScore += 3;
        }
      }
      
      // Sleep goals
      if (goalKeywords.sleep.some(kw => goal.includes(kw))) {
        if (text.includes('sleep') || text.includes('rest') || text.includes('bedtime')) {
          matchScore += 3;
        }
      }
      
      // General health goals
      if (goalKeywords.health.some(kw => goal.includes(kw))) {
        if (text.includes('health') || text.includes('check-up') || text.includes('vaccination') || 
            text.includes('medical') || text.includes('monitor')) {
          matchScore += 2;
        }
      }
    });
    
    return matchScore;
  };
  
  // Function to score and select best recommendations for a category
  const selectBestForCategory = (categoryRecs, maxCount = 2) => {
    if (categoryRecs.length === 0) return [];
    
    // Score each recommendation based on priority, goals, and relevance
    const scored = categoryRecs.map(rec => {
      let score = 0;
      
      // Priority scoring: High = 3, Medium = 2, Low = 1
      if (rec.priority === 'High') score += 3;
      else if (rec.priority === 'Medium') score += 2;
      else score += 1;
      
      // Add bonus for recommendations that match user's fitness goals
      const goalMatchScore = matchesGoal(rec.title, rec.description);
      score += goalMatchScore;
      
      // HIGHEST PRIORITY: Recommendations related to abnormal vitals
      const isAbnormalVitalRelated = rec.title.toLowerCase().includes('blood pressure') ||
                                     rec.title.toLowerCase().includes('heart rate') ||
                                     rec.title.toLowerCase().includes('blood sugar') ||
                                     rec.title.toLowerCase().includes('cholesterol') ||
                                     rec.title.toLowerCase().includes('temperature') ||
                                     rec.description.toLowerCase().includes('abnormal') ||
                                     rec.description.toLowerCase().includes('out of range') ||
                                     rec.description.toLowerCase().includes('latest') ||
                                     rec.title.toLowerCase().includes('action required') ||
                                     rec.title.toLowerCase().includes('medical attention');
      if (isAbnormalVitalRelated) score += 50; // Very high bonus for abnormal vital-related recommendations
      
      // Bonus for personalized recommendations (non-base)
      const isPersonalized = !baseRecommendations.some(br => br.title === rec.title);
      if (isPersonalized) score += 10; // Prioritize personalized ones more
      
      return { ...rec, score };
    });
    
    // Sort by score (highest first) and take top maxCount
    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, maxCount)
      .map(({ score, ...rec }) => rec); // Remove score before returning
  };
  
  // Analyze user profile to personalize selection
  let hasWeightIssues = false;
  let hasActivityIssues = false;
  let needsMedicalAttention = false;
  
  // Check BMI
  if (profile.weight && profile.height) {
    const heightInMeters = profile.height.unit === 'cm' 
      ? profile.height.value / 100 
      : profile.height.value * 0.3048;
    const weightInKg = profile.weight.unit === 'kg'
      ? profile.weight.value
      : profile.weight.value * 0.453592;
    const bmi = weightInKg / (heightInMeters * heightInMeters);
    hasWeightIssues = bmi < 18.5 || bmi > 25;
  }
  
  // Check fitness activity (reuse the variable already fetched above)
  hasActivityIssues = recentActivities.length < 10;
  
  // Check medical conditions
  const medicalConditions = profile.medicalConditions || [];
  needsMedicalAttention = medicalConditions.length > 0;
  
  // Check vital signs for stress indicators (already checked above with latestVitalsByType)
  if (currentlyAbnormalVitals.length > 0) {
    needsMedicalAttention = true;
  }
  
  // Determine how many recommendations per category based on goals, profile, and abnormal vitals
  const getRecommendationCount = (category) => {
    let count = 1; // Default: 1 per category (minimum)
    
    // HEAVILY prioritize categories related to abnormal vitals
    if (abnormalTypes.length > 0) {
      if (category === 'Medical') {
        // Always show 2-3 Medical recommendations if there are abnormal vitals
        return Math.min(3, abnormalTypes.length + 1); // At least 2, up to 3
      }
      if (category === 'Nutrition' && (abnormalTypes.includes('Blood Pressure') || abnormalTypes.includes('Blood Sugar') || abnormalTypes.includes('Cholesterol'))) {
        return 2; // Show 2 nutrition recommendations for BP/Sugar/Cholesterol issues
      }
    }
    
    // Check if any goals match this category
    const hasMatchingGoal = fitnessGoals.some(goal => {
      if (category === 'Nutrition') {
        return goalKeywords.nutrition.some(kw => goal.includes(kw)) || 
               goalKeywords.weight.some(kw => goal.includes(kw));
      }
      if (category === 'Exercise') {
        return goalKeywords.activity.some(kw => goal.includes(kw)) || 
               goalKeywords.muscle.some(kw => goal.includes(kw)) ||
               goalKeywords.cardio.some(kw => goal.includes(kw));
      }
      if (category === 'Lifestyle') {
        return goalKeywords.stress.some(kw => goal.includes(kw)) || 
               goalKeywords.sleep.some(kw => goal.includes(kw));
      }
      if (category === 'Medical') {
        return goalKeywords.health.some(kw => goal.includes(kw));
      }
      if (category === 'Wellness') {
        return goalKeywords.stress.some(kw => goal.includes(kw));
      }
      return false;
    });
    
    // If category matches goals OR user has related issues, show 2 recommendations
    if (hasMatchingGoal) {
      count = 2;
    } else if (category === 'Nutrition' && hasWeightIssues) {
      count = 2;
    } else if (category === 'Exercise' && hasActivityIssues) {
      count = 2;
    } else if (category === 'Medical' && needsMedicalAttention) {
      count = 2;
    } else if (category === 'Lifestyle' && abnormalTypes.length > 0) {
      count = 2;
    }
    
    return count;
  };
  
  // Select personalized recommendations for each category based on goals
  for (const category of categories) {
    const categoryBaseRecs = baseRecommendations.filter(r => r.category === category);
    const categoryPersonalRecs = recommendations.filter(r => 
      r.category === category && !baseRecommendations.some(br => br.title === r.title)
    );
    
    // Combine base and personalized, prioritize personalized
    const allCategoryRecs = [...categoryPersonalRecs, ...categoryBaseRecs];
    
    // Get count based on goals and profile
    const selectedCount = getRecommendationCount(category);
    
    const selected = selectBestForCategory(allCategoryRecs, selectedCount);
    selectedRecommendations.push(...selected);
  }
  
  // Ensure total is between 10-15 recommendations
  // If we have more than 15, prioritize those related to abnormal vitals
  if (selectedRecommendations.length > 15) {
    // Score and prioritize recommendations
    const prioritized = selectedRecommendations.map(rec => {
      let priorityScore = 0;
      
      // Highest priority: Recommendations related to abnormal vitals
      const isAbnormalVitalRelated = rec.title.toLowerCase().includes('blood pressure') ||
                                     rec.title.toLowerCase().includes('heart rate') ||
                                     rec.title.toLowerCase().includes('blood sugar') ||
                                     rec.title.toLowerCase().includes('cholesterol') ||
                                     rec.title.toLowerCase().includes('temperature') ||
                                     rec.description.toLowerCase().includes('abnormal') ||
                                     rec.description.toLowerCase().includes('out of range') ||
                                     rec.description.toLowerCase().includes('latest') ||
                                     rec.title.toLowerCase().includes('action required') ||
                                     rec.title.toLowerCase().includes('medical attention');
      if (isAbnormalVitalRelated) priorityScore += 100;
      
      // Personalized recommendations (non-base)
      const isPersonalized = !baseRecommendations.some(br => br.title === rec.title);
      if (isPersonalized) priorityScore += 50;
      
      // Priority level
      if (rec.priority === 'High') priorityScore += 30;
      else if (rec.priority === 'Medium') priorityScore += 20;
      else priorityScore += 10;
      
      // Goal match
      const goalMatch = matchesGoal(rec.title, rec.description);
      priorityScore += goalMatch;
      
      return { ...rec, priorityScore };
    });
    
    // Sort and take top 15
    selectedRecommendations.length = 0; // Clear array
    selectedRecommendations.push(...prioritized
      .sort((a, b) => b.priorityScore - a.priorityScore)
      .slice(0, 15)
      .map(({ priorityScore, ...rec }) => rec));
  }
  
  // Ensure minimum 10 recommendations if possible
  if (selectedRecommendations.length < 10 && recommendations.length >= 10) {
    // Add more recommendations to reach at least 10, prioritizing personalized ones
    const missing = 10 - selectedRecommendations.length;
    const alreadySelected = new Set(selectedRecommendations.map(r => r.title));
    const remaining = recommendations.filter(r => !alreadySelected.has(r.title));
    
    // Prioritize remaining personalized recommendations
    const sortedRemaining = remaining
      .map(rec => {
        let score = 0;
        const isPersonalized = !baseRecommendations.some(br => br.title === rec.title);
        if (isPersonalized) score += 10;
        if (rec.priority === 'High') score += 5;
        const goalMatch = matchesGoal(rec.title, rec.description);
        score += goalMatch;
        return { ...rec, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, missing)
      .map(({ score, ...rec }) => rec);
    
    selectedRecommendations.push(...sortedRemaining);
  }
  
  // Save selected recommendations (only the personalized ones)
  const savedRecommendations = [];
  
  // Get existing recommendation titles
  const existingTitles = new Set();
  const existingRecs = await HealthRecommendation.find({
    user: userId,
    title: { $in: selectedRecommendations.map(r => r.title) }
  });
  existingRecs.forEach(rec => existingTitles.add(rec.title));
  
  // Create only the selected recommendations that don't exist
  for (const rec of selectedRecommendations) {
    if (!existingTitles.has(rec.title)) {
      const newRec = await HealthRecommendation.create({
        user: userId,
        ...rec
      });
      savedRecommendations.push(newRec);
    } else {
      // Reactivate if ignored
      const existing = existingRecs.find(er => er.title === rec.title);
      if (existing && existing.status === 'Ignored') {
        existing.status = 'Active';
        existing.ignoredAt = undefined;
        await existing.save();
        savedRecommendations.push(existing);
      }
    }
  }
  
  // Also save any personalized recommendations (non-base) that were selected
  const personalizedRecs = recommendations.filter(r => 
    !baseRecommendations.some(br => br.title === r.title) &&
    selectedRecommendations.some(sr => sr.title === r.title)
  );
  
  for (const rec of personalizedRecs) {
    const existingRec = await HealthRecommendation.findOne({
      user: userId,
      title: rec.title,
      status: { $in: ['Active', 'Completed'] }
    });

    if (!existingRec) {
      const newRec = await HealthRecommendation.create({
        user: userId,
        ...rec
      });
      if (!savedRecommendations.some(sr => sr.title === newRec.title)) {
        savedRecommendations.push(newRec);
      }
    }
  }

  return savedRecommendations;
};

// Export getBaseRecommendations function for use in controllers
module.exports = generateRecommendations;
module.exports.getBaseRecommendations = getBaseRecommendations;

