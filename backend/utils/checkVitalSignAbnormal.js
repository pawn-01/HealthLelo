// Check if vital sign values are abnormal
const checkVitalSignAbnormal = (type, value, systolic = null, diastolic = null, unit = null) => {
  let isAbnormal = false;

  switch (type) {
    case 'Blood Pressure':
      if (systolic && diastolic) {
        // Normal: 90-120/60-80, Prehypertension: 120-139/80-89, Hypertension: >=140/>=90
        if (systolic >= 140 || diastolic >= 90) {
          isAbnormal = true;
        }
      }
      break;

    case 'Heart Rate':
      // Normal resting: 60-100 bpm (abnormal if < 50 or > 120)
      if (value < 50 || value > 120) {
        isAbnormal = true;
      }
      break;

    case 'Blood Sugar':
      // Normal fasting: 70-100 mg/dL, Normal after meal: <140 mg/dL
      if (value < 70 || value > 140) {
        isAbnormal = true;
      }
      break;

    case 'Cholesterol':
      // Normal: <200 mg/dL
      if (value >= 200) {
        isAbnormal = true;
      }
      break;

    case 'Temperature':
      // Normal: 97-99°F (36.1-37.2°C)
      // Convert to Fahrenheit if unit is Celsius
      let tempFahrenheit = value;
      if (unit === '°C' || unit === 'C' || unit === 'celsius') {
        // Convert Celsius to Fahrenheit: F = (C * 9/5) + 32
        tempFahrenheit = (value * 9/5) + 32;
      }
      
      // Check against Fahrenheit range (97-99°F = 36.1-37.2°C)
      // Use inclusive range: >= 97 and <= 99 is normal
      if (tempFahrenheit < 97 || tempFahrenheit > 99) {
        isAbnormal = true;
      } else {
        isAbnormal = false; // Explicitly set to false for normal range
      }
      break;

    default:
      isAbnormal = false;
  }

  return isAbnormal;
};

module.exports = checkVitalSignAbnormal;

