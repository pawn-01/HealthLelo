// Calculate calories burned based on activity type, duration, intensity, and user weight
const calculateCalories = (activityType, durationMinutes, intensity, weightKg = 70) => {
  // MET (Metabolic Equivalent of Task) values for different activities
  const metValues = {
    'Running': { low: 7, moderate: 11.5, high: 15, 'very high': 18 },
    'Cycling': { low: 4, moderate: 8, high: 12, 'very high': 16 },
    'Gym Workout': { low: 3, moderate: 5, high: 8, 'very high': 10 },
    'Walking': { low: 2.5, moderate: 3.5, high: 4.5, 'very high': 5.5 },
    'Swimming': { low: 5, moderate: 8, high: 11, 'very high': 13 },
    'Yoga': { low: 2.5, moderate: 3, high: 3.5, 'very high': 4 },
    'Other': { low: 3, moderate: 5, high: 7, 'very high': 9 }
  };

  const intensityMap = {
    'Low': 'low',
    'Moderate': 'moderate',
    'High': 'high',
    'Very High': 'very high'
  };

  const activity = metValues[activityType] || metValues['Other'];
  const intensityLevel = intensityMap[intensity] || 'moderate';
  const met = activity[intensityLevel] || activity.moderate;

  // Calories = MET × weight (kg) × duration (hours)
  const durationHours = durationMinutes / 60;
  const calories = Math.round(met * weightKg * durationHours);

  return calories;
};

module.exports = calculateCalories;

