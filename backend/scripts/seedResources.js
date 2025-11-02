require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const EducationalResource = require('../models/EducationalResource');

// Sample educational resources data
const resourcesData = [
  // Nutrition Resources (5)
  {
    title: 'Understanding Macronutrients: A Complete Guide',
    description: 'Learn about carbohydrates, proteins, and fats and how they fuel your body. This comprehensive guide explains the role of each macronutrient and how to balance them for optimal health.',
    type: 'Article',
    category: 'Nutrition',
    content: {
      url: 'https://www.hsph.harvard.edu/nutritionsource/what-should-you-eat/protein/',
      author: 'Harvard T.H. Chan School of Public Health',
      source: 'Harvard Health Publishing'
    },
    tags: ['nutrition', 'macronutrients', 'diet', 'healthy eating'],
    isFeatured: true,
    rating: { average: 4.5, count: 12 }
  },
  {
    title: 'Mediterranean Diet: Benefits and Meal Plans',
    description: 'Explore the Mediterranean diet pattern, known for its heart-healthy benefits. Discover delicious recipes and meal planning strategies to incorporate this lifestyle.',
    type: 'Video',
    category: 'Nutrition',
    content: {
      url: 'https://www.youtube.com/watch?v=mediterranean-diet',
      duration: 15,
      author: 'Nutrition Expert',
      source: 'Health Channel'
    },
    tags: ['mediterranean diet', 'heart health', 'meal planning'],
    isFeatured: true,
    rating: { average: 4.7, count: 8 }
  },
  {
    title: 'Plant-Based Nutrition: Getting Started',
    description: 'A beginner-friendly guide to plant-based eating. Learn about protein sources, nutrient considerations, and how to transition to a plant-based lifestyle safely.',
    type: 'Article',
    category: 'Nutrition',
    content: {
      url: 'https://www.eatright.org/food/nutrition/vegetarian-and-special-diets',
      author: 'Academy of Nutrition and Dietetics',
      source: 'EatRight.org'
    },
    tags: ['plant-based', 'vegetarian', 'vegan', 'nutrition'],
    rating: { average: 4.3, count: 15 }
  },
  {
    title: 'Understanding Food Labels and Nutrition Facts',
    description: 'Learn how to read and understand nutrition labels to make informed food choices. Decode ingredients lists and understand serving sizes.',
    type: 'Infographic',
    category: 'Nutrition',
    content: {
      url: 'https://www.fda.gov/food/new-nutrition-facts-label/how-understand-and-use-nutrition-facts-label',
      author: 'FDA',
      source: 'U.S. Food and Drug Administration'
    },
    tags: ['food labels', 'nutrition facts', 'shopping guide'],
    rating: { average: 4.6, count: 10 }
  },
  {
    title: 'Hydration and Health: The Science of Water',
    description: 'Discover the critical role of hydration in maintaining health. Learn about daily water needs, signs of dehydration, and the benefits of staying hydrated.',
    type: 'Podcast',
    category: 'Nutrition',
    content: {
      url: 'https://www.cdc.gov/nutrition/data-statistics/plain-water-the-healthier-choice.html',
      duration: 25,
      author: 'Health Podcast Network',
      source: 'CDC Nutrition'
    },
    tags: ['hydration', 'water', 'health basics'],
    rating: { average: 4.4, count: 7 }
  },
  // Exercise Resources (5)
  {
    title: 'Getting Started with Strength Training',
    description: 'A comprehensive guide to strength training for beginners. Learn proper form, workout routines, and how to progress safely in your fitness journey.',
    type: 'Video',
    category: 'Exercise',
    content: {
      url: 'https://www.youtube.com/watch?v=strength-training',
      duration: 20,
      author: 'Fitness Coach',
      source: 'Fitness Channel'
    },
    tags: ['strength training', 'weight lifting', 'fitness'],
    isFeatured: true,
    rating: { average: 4.8, count: 18 }
  },
  {
    title: 'Cardiovascular Exercise: Heart Health Guide',
    description: 'Understand the benefits of cardio exercise for heart health. Learn about different types of cardio, target heart rate zones, and creating effective cardio routines.',
    type: 'Article',
    category: 'Exercise',
    content: {
      url: 'https://www.heart.org/en/healthy-living/fitness/fitness-basics',
      author: 'American Heart Association',
      source: 'American Heart Association'
    },
    tags: ['cardio', 'heart health', 'aerobic exercise'],
    rating: { average: 4.5, count: 14 }
  },
  {
    title: 'Yoga for Beginners: Flexibility and Mindfulness',
    description: 'An introduction to yoga practice focusing on basic poses, breathing techniques, and the mental health benefits of regular yoga practice.',
    type: 'Video',
    category: 'Exercise',
    content: {
      url: 'https://www.youtube.com/watch?v=yoga-beginners',
      duration: 30,
      author: 'Yoga Instructor',
      source: 'Yoga Channel'
    },
    tags: ['yoga', 'flexibility', 'mindfulness', 'stress relief'],
    rating: { average: 4.6, count: 11 }
  },
  {
    title: 'Running Fundamentals: Form and Technique',
    description: 'Master proper running form to prevent injuries and improve performance. Learn about stride, posture, and breathing techniques for runners.',
    type: 'Article',
    category: 'Exercise',
    content: {
      url: 'https://www.runnersworld.com/training/a20805496/proper-running-form/',
      author: 'Running Expert',
      source: 'Runner\'s World'
    },
    tags: ['running', 'form', 'technique', 'injury prevention'],
    rating: { average: 4.4, count: 9 }
  },
  {
    title: 'Home Workout Routines: No Equipment Needed',
    description: 'Effective workout routines you can do at home without any equipment. Perfect for maintaining fitness during busy schedules or when gym access is limited.',
    type: 'Video',
    category: 'Exercise',
    content: {
      url: 'https://www.youtube.com/watch?v=home-workout',
      duration: 18,
      author: 'Fitness Trainer',
      source: 'Home Fitness'
    },
    tags: ['home workout', 'bodyweight', 'no equipment'],
    rating: { average: 4.7, count: 13 }
  },
  // Mental Health Resources (5)
  {
    title: 'Stress Management Techniques That Work',
    description: 'Evidence-based strategies for managing daily stress. Learn about breathing exercises, mindfulness practices, and lifestyle changes that reduce stress.',
    type: 'Article',
    category: 'Mental Health',
    content: {
      url: 'https://www.cdc.gov/emotional-wellbeing/stress-management/index.html',
      author: 'CDC Mental Health Team',
      source: 'Centers for Disease Control'
    },
    tags: ['stress', 'mental health', 'wellness'],
    isFeatured: true,
    rating: { average: 4.6, count: 16 }
  },
  {
    title: 'Understanding Anxiety and Coping Strategies',
    description: 'Learn about different types of anxiety, recognize symptoms, and discover practical coping strategies. Includes when to seek professional help.',
    type: 'Article',
    category: 'Mental Health',
    content: {
      url: 'https://www.nimh.nih.gov/health/topics/anxiety-disorders',
      author: 'NIMH',
      source: 'National Institute of Mental Health'
    },
    tags: ['anxiety', 'mental health', 'coping strategies'],
    rating: { average: 4.5, count: 12 }
  },
  {
    title: 'Sleep Hygiene: Better Sleep Habits',
    description: 'A comprehensive guide to improving sleep quality through better sleep hygiene. Learn about sleep cycles, bedtime routines, and sleep environment optimization.',
    type: 'Podcast',
    category: 'Mental Health',
    content: {
      url: 'https://www.sleepfoundation.org/sleep-hygiene',
      duration: 28,
      author: 'Sleep Specialist',
      source: 'Sleep Foundation'
    },
    tags: ['sleep', 'sleep hygiene', 'rest', 'wellness'],
    rating: { average: 4.8, count: 19 }
  },
  {
    title: 'Mindfulness Meditation: Getting Started',
    description: 'An introduction to mindfulness meditation practice. Learn basic techniques, benefits, and how to incorporate mindfulness into your daily routine.',
    type: 'Video',
    category: 'Mental Health',
    content: {
      url: 'https://www.youtube.com/watch?v=mindfulness',
      duration: 12,
      author: 'Meditation Teacher',
      source: 'Mindfulness Channel'
    },
    tags: ['mindfulness', 'meditation', 'mental health', 'relaxation'],
    rating: { average: 4.7, count: 15 }
  },
  {
    title: 'Building Resilience: Mental Toughness Guide',
    description: 'Develop emotional resilience and mental toughness to better handle life\'s challenges. Learn practical strategies for building psychological strength.',
    type: 'Article',
    category: 'Mental Health',
    content: {
      url: 'https://www.apa.org/topics/resilience',
      author: 'American Psychological Association',
      source: 'APA'
    },
    tags: ['resilience', 'mental toughness', 'coping'],
    rating: { average: 4.4, count: 10 }
  },
  // Chronic Disease Resources (5)
  {
    title: 'Diabetes Management: Lifestyle and Diet',
    description: 'Comprehensive guide to managing type 2 diabetes through diet, exercise, and lifestyle modifications. Includes meal planning and monitoring strategies.',
    type: 'Article',
    category: 'Chronic Disease',
    content: {
      url: 'https://www.diabetes.org/healthy-living/recipes-nutrition',
      author: 'American Diabetes Association',
      source: 'ADA'
    },
    tags: ['diabetes', 'chronic disease', 'diet', 'management'],
    isFeatured: true,
    rating: { average: 4.6, count: 14 }
  },
  {
    title: 'Hypertension Management and Prevention',
    description: 'Learn about high blood pressure management strategies, including dietary changes (DASH diet), exercise recommendations, and medication considerations.',
    type: 'Article',
    category: 'Chronic Disease',
    content: {
      url: 'https://www.heart.org/en/health-topics/high-blood-pressure',
      author: 'American Heart Association',
      source: 'AHA'
    },
    tags: ['hypertension', 'blood pressure', 'heart health'],
    rating: { average: 4.5, count: 11 }
  },
  {
    title: 'Heart Disease Prevention: What You Need to Know',
    description: 'Evidence-based strategies for preventing heart disease. Learn about risk factors, screening tests, and lifestyle modifications that protect heart health.',
    type: 'Video',
    category: 'Chronic Disease',
    content: {
      url: 'https://www.youtube.com/watch?v=heart-health',
      duration: 22,
      author: 'Cardiologist',
      source: 'Heart Health Channel'
    },
    tags: ['heart disease', 'prevention', 'cardiac health'],
    rating: { average: 4.7, count: 13 }
  },
  {
    title: 'Living with Chronic Pain: Management Strategies',
    description: 'Comprehensive guide to managing chronic pain through various approaches including medication, physical therapy, and alternative treatments.',
    type: 'Article',
    category: 'Chronic Disease',
    content: {
      url: 'https://www.cdc.gov/opioids/patients/index.html',
      author: 'Pain Management Specialist',
      source: 'CDC'
    },
    tags: ['chronic pain', 'pain management', 'health'],
    rating: { average: 4.3, count: 9 }
  },
  {
    title: 'Arthritis: Exercise and Joint Health',
    description: 'Learn safe exercise strategies for people with arthritis. Discover low-impact activities that improve joint mobility and reduce pain without causing further damage.',
    type: 'Video',
    category: 'Chronic Disease',
    content: {
      url: 'https://www.youtube.com/watch?v=arthritis-exercise',
      duration: 16,
      author: 'Physical Therapist',
      source: 'Arthritis Foundation'
    },
    tags: ['arthritis', 'joint health', 'exercise'],
    rating: { average: 4.5, count: 8 }
  },
  // Prevention Resources (5)
  {
    title: 'Cancer Prevention: Lifestyle Factors',
    description: 'Evidence-based recommendations for reducing cancer risk through lifestyle choices. Learn about diet, exercise, and screening recommendations.',
    type: 'Article',
    category: 'Prevention',
    content: {
      url: 'https://www.cancer.gov/about-cancer/causes-prevention',
      author: 'National Cancer Institute',
      source: 'NCI'
    },
    tags: ['cancer', 'prevention', 'health screening'],
    isFeatured: true,
    rating: { average: 4.6, count: 17 }
  },
  {
    title: 'Vaccination Guide: Adult Immunizations',
    description: 'Comprehensive guide to adult vaccinations including flu, COVID-19, and other recommended vaccines. Understand schedules and importance of staying up-to-date.',
    type: 'Infographic',
    category: 'Prevention',
    content: {
      url: 'https://www.cdc.gov/vaccines/adults/index.html',
      author: 'CDC',
      source: 'Centers for Disease Control'
    },
    tags: ['vaccination', 'immunization', 'prevention'],
    rating: { average: 4.8, count: 20 }
  },
  {
    title: 'Health Screenings: What to Get and When',
    description: 'A guide to recommended health screenings by age and gender. Learn about mammograms, colonoscopies, blood tests, and other important preventive health measures.',
    type: 'Article',
    category: 'Prevention',
    content: {
      url: 'https://www.cdc.gov/prevention/index.html',
      author: 'Preventive Medicine Expert',
      source: 'CDC'
    },
    tags: ['screening', 'prevention', 'check-ups'],
    rating: { average: 4.5, count: 12 }
  },
  {
    title: 'Injury Prevention in Sports and Exercise',
    description: 'Learn how to prevent common sports and exercise injuries through proper warm-up, technique, and recovery strategies.',
    type: 'Video',
    category: 'Prevention',
    content: {
      url: 'https://www.youtube.com/watch?v=injury-prevention',
      duration: 14,
      author: 'Sports Medicine Doctor',
      source: 'Sports Health'
    },
    tags: ['injury prevention', 'sports', 'exercise safety'],
    rating: { average: 4.4, count: 10 }
  },
  {
    title: 'Sun Safety and Skin Cancer Prevention',
    description: 'Essential information about protecting your skin from UV damage. Learn about sunscreen, protective clothing, and recognizing early signs of skin cancer.',
    type: 'Article',
    category: 'Prevention',
    content: {
      url: 'https://www.cancer.org/cancer/types/skin-cancer/prevention-and-early-detection.html',
      author: 'Dermatologist',
      source: 'American Cancer Society'
    },
    tags: ['sun safety', 'skin cancer', 'prevention'],
    rating: { average: 4.6, count: 11 }
  },
  // Wellness Resources (5)
  {
    title: 'Holistic Wellness: Mind-Body Connection',
    description: 'Explore the connection between mental and physical health. Learn how stress, sleep, and emotions impact physical wellness and vice versa.',
    type: 'Article',
    category: 'Wellness',
    content: {
      url: 'https://www.health.harvard.edu/staying-healthy/the-mind-body-connection',
      author: 'Wellness Expert',
      source: 'Harvard Health'
    },
    tags: ['wellness', 'holistic health', 'mind-body'],
    isFeatured: true,
    rating: { average: 4.7, count: 14 }
  },
  {
    title: 'Work-Life Balance: Strategies for Wellbeing',
    description: 'Practical tips for achieving better work-life balance to improve overall wellness and reduce burnout. Includes time management and boundary-setting techniques.',
    type: 'Podcast',
    category: 'Wellness',
    content: {
      url: 'https://www.cdc.gov/niosh/topics/worklife/default.html',
      duration: 30,
      author: 'Workplace Wellness Expert',
      source: 'CDC NIOSH'
    },
    tags: ['work-life balance', 'wellness', 'stress management'],
    rating: { average: 4.5, count: 12 }
  },
  {
    title: 'Healthy Aging: Tips for Longevity',
    description: 'Evidence-based strategies for healthy aging including nutrition, exercise, social connections, and cognitive health maintenance.',
    type: 'Article',
    category: 'Wellness',
    content: {
      url: 'https://www.nia.nih.gov/health',
      author: 'Geriatrician',
      source: 'National Institute on Aging'
    },
    tags: ['aging', 'longevity', 'healthy aging'],
    rating: { average: 4.6, count: 13 }
  },
  {
    title: 'Building Healthy Habits: A Science-Based Guide',
    description: 'Learn the science behind habit formation and how to create lasting healthy habits. Includes practical strategies for behavior change.',
    type: 'Video',
    category: 'Wellness',
    content: {
      url: 'https://www.youtube.com/watch?v=healthy-habits',
      duration: 19,
      author: 'Behavioral Scientist',
      source: 'Health Psychology'
    },
    tags: ['habits', 'behavior change', 'wellness'],
    rating: { average: 4.4, count: 11 }
  },
  {
    title: 'Social Connection and Health',
    description: 'Understand the critical role of social relationships in health and longevity. Learn strategies for building and maintaining meaningful connections.',
    type: 'Article',
    category: 'Wellness',
    content: {
      url: 'https://www.cdc.gov/emotional-wellbeing/social-connectedness/index.html',
      author: 'Social Health Researcher',
      source: 'CDC'
    },
    tags: ['social health', 'relationships', 'wellness'],
    rating: { average: 4.5, count: 10 }
  },
  // Medical Resources (5)
  {
    title: 'Understanding Your Blood Test Results',
    description: 'A guide to understanding common blood test results including cholesterol, glucose, and complete blood count. Learn what normal ranges mean.',
    type: 'Article',
    category: 'Medical',
    content: {
      url: 'https://www.healthline.com/health/blood-tests',
      author: 'Medical Laboratory Expert',
      source: 'Healthline'
    },
    tags: ['blood test', 'lab results', 'medical'],
    rating: { average: 4.6, count: 15 }
  },
  {
    title: 'Medication Safety: Best Practices',
    description: 'Essential information about medication safety including interactions, side effects, and proper storage. Learn how to communicate effectively with healthcare providers.',
    type: 'Article',
    category: 'Medical',
    content: {
      url: 'https://www.fda.gov/drugs/special-features/medication-safety',
      author: 'Pharmacist',
      source: 'FDA'
    },
    tags: ['medication', 'safety', 'pharmacy'],
    isFeatured: true,
    rating: { average: 4.7, count: 16 }
  },
  {
    title: 'First Aid Basics: Emergency Preparedness',
    description: 'Essential first aid skills everyone should know. Learn CPR basics, wound care, and how to respond to common emergencies.',
    type: 'Video',
    category: 'Medical',
    content: {
      url: 'https://www.youtube.com/watch?v=first-aid',
      duration: 25,
      author: 'Emergency Medicine Doctor',
      source: 'Red Cross'
    },
    tags: ['first aid', 'emergency', 'safety'],
    rating: { average: 4.8, count: 19 }
  },
  {
    title: 'Telemedicine: Getting Healthcare Online',
    description: 'Guide to using telemedicine services effectively. Learn about virtual appointments, what conditions can be treated remotely, and how to prepare.',
    type: 'Article',
    category: 'Medical',
    content: {
      url: 'https://www.health.harvard.edu/staying-healthy/telemedicine-the-virtual-visit',
      author: 'Telemedicine Expert',
      source: 'Harvard Health'
    },
    tags: ['telemedicine', 'virtual care', 'healthcare'],
    rating: { average: 4.4, count: 9 }
  },
  {
    title: 'Managing Chronic Conditions: Patient Guide',
    description: 'Comprehensive guide for patients managing chronic conditions. Includes treatment adherence, symptom tracking, and communication with healthcare teams.',
    type: 'E-book',
    category: 'Medical',
    content: {
      url: 'https://www.cdc.gov/chronicdisease/index.htm',
      author: 'Chronic Disease Specialist',
      source: 'CDC'
    },
    tags: ['chronic disease', 'patient care', 'management'],
    rating: { average: 4.5, count: 12 }
  },
  // General Resources (5)
  {
    title: 'Health Literacy: Understanding Medical Information',
    description: 'Improve your ability to understand and use health information. Learn how to evaluate health claims and make informed decisions.',
    type: 'Article',
    category: 'General',
    content: {
      url: 'https://www.cdc.gov/healthliteracy/index.html',
      author: 'Health Communication Expert',
      source: 'CDC'
    },
    tags: ['health literacy', 'education', 'general'],
    rating: { average: 4.5, count: 11 }
  },
  {
    title: 'Healthcare System Navigation Guide',
    description: 'Learn how to navigate the healthcare system effectively. Understand insurance, referrals, specialist care, and patient rights.',
    type: 'Article',
    category: 'General',
    content: {
      url: 'https://www.healthcare.gov/using-marketplace-coverage/',
      author: 'Healthcare Navigator',
      source: 'Healthcare.gov'
    },
    tags: ['healthcare system', 'insurance', 'navigation'],
    rating: { average: 4.3, count: 8 }
  },
  {
    title: 'Health Information on the Internet: What to Trust',
    description: 'Guidelines for evaluating online health information. Learn to identify credible sources and avoid misinformation.',
    type: 'Article',
    category: 'General',
    content: {
      url: 'https://www.nih.gov/health-information/nih-clinical-research-trials-you/evaluating-health-information',
      author: 'Health Information Specialist',
      source: 'NIH'
    },
    tags: ['health information', 'credibility', 'research'],
    rating: { average: 4.6, count: 13 }
  },
  {
    title: 'Patient Rights and Responsibilities',
    description: 'Understanding your rights as a patient and your responsibilities in healthcare. Learn about informed consent, privacy, and advocacy.',
    type: 'Article',
    category: 'General',
    content: {
      url: 'https://www.ama-assn.org/delivering-care/ethics/patient-rights',
      author: 'Medical Ethics Expert',
      source: 'American Medical Association'
    },
    tags: ['patient rights', 'ethics', 'healthcare'],
    rating: { average: 4.4, count: 10 }
  },
  {
    title: 'Building a Healthier Home Environment',
    description: 'Tips for creating a healthier living space including air quality, water safety, and reducing environmental health risks.',
    type: 'Article',
    category: 'General',
    content: {
      url: 'https://www.epa.gov/indoor-air-quality-iaq',
      author: 'Environmental Health Expert',
      source: 'EPA'
    },
    tags: ['environmental health', 'home safety', 'wellness'],
    rating: { average: 4.5, count: 9 }
  }
];

const seedResources = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing resources (optional - comment out if you want to keep existing)
    // await EducationalResource.deleteMany({});
    // console.log('Cleared existing resources');

    let created = 0;
    let skipped = 0;

    // Insert resources
    for (const resourceData of resourcesData) {
      // Check if resource with same title already exists
      const existing = await EducationalResource.findOne({ title: resourceData.title });

      if (!existing) {
        await EducationalResource.create(resourceData);
        created++;
        console.log(`✓ Created: ${resourceData.title}`);
      } else {
        skipped++;
        console.log(`- Already exists: ${resourceData.title}`);
      }
    }

    console.log(`\n✅ Seeding complete!`);
    console.log(`   Created: ${created} resources`);
    console.log(`   Skipped: ${skipped} resources`);
    console.log(`\nTotal resources: ${resourcesData.length}`);
    console.log(`   - Nutrition: 5`);
    console.log(`   - Exercise: 5`);
    console.log(`   - Mental Health: 5`);
    console.log(`   - Chronic Disease: 5`);
    console.log(`   - Prevention: 5`);
    console.log(`   - Wellness: 5`);
    console.log(`   - Medical: 5`);
    console.log(`   - General: 5`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding resources:', error);
    process.exit(1);
  }
};

// Run the seed function
seedResources();

