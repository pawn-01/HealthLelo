# Healthpulse API Documentation

## Base URL
```
http://localhost:3000/api/v1
```

## Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <your_token_here>
```

---

## 1. Authentication Endpoints

### Register User
- **POST** `/auth/register`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response:** 201 Created
  ```json
  {
    "message": "User created successfully"
  }
  ```

### Login User
- **POST** `/auth/login`
- **Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "password123"
  }
  ```
- **Response:** 200 OK
  ```json
  {
    "token": "<JWT_token>"
  }
  ```

### Forgot Password
- **POST** `/auth/forgot-password`
- **Body:**
  ```json
  {
    "email": "user@example.com"
  }
  ```
- **Response:** 200 OK
  ```json
  {
    "message": "Password reset email sent"
  }
  ```

### Reset Password
- **POST** `/auth/reset-password/:token`
- **Body:**
  ```json
  {
    "password": "new_password123"
  }
  ```
- **Response:** 200 OK
  ```json
  {
    "message": "Password reset successful"
  }
  ```

---

## 2. Profile Endpoints

### Get User Profile
- **GET** `/profile`
- **Auth:** Required
- **Response:** 200 OK
  ```json
  {
    "email": "user@example.com",
    "name": "John Doe",
    "age": 30,
    "gender": "Male",
    "height": { "value": 175, "unit": "cm" },
    "weight": { "value": 70, "unit": "kg" },
    "medicalConditions": ["Diabetes"],
    "fitnessGoals": [],
    "vitalSigns": []
  }
  ```

### Update User Profile
- **PUT** `/profile`
- **Auth:** Required
- **Body:**
  ```json
  {
    "name": "John Doe",
    "age": 30,
    "gender": "Male",
    "height": { "value": 175, "unit": "cm" },
    "weight": { "value": 70, "unit": "kg" },
    "medicalConditions": ["Diabetes"]
  }
  ```
- **Response:** 200 OK
  ```json
  {
    "message": "Profile updated successfully",
    "profile": { ... }
  }
  ```

---

## 3. Fitness Activity Endpoints

### Log Fitness Activity
- **POST** `/fitness-activities`
- **Auth:** Required
- **Body:**
  ```json
  {
    "activityType": "Running",
    "duration": { "value": 30, "unit": "minutes" },
    "distance": { "value": 5, "unit": "km" },
    "intensity": "Moderate",
    "notes": "Morning run",
    "date": "2024-01-15T08:00:00Z"
  }
  ```
- **Response:** 201 Created
  ```json
  {
    "message": "Fitness activity logged successfully",
    "activity": { ... }
  }
  ```

### Get All Fitness Activities
- **GET** `/fitness-activities?activityType=Running&startDate=2024-01-01&endDate=2024-01-31&page=1&limit=10`
- **Auth:** Required
- **Response:** 200 OK
  ```json
  {
    "activities": [...],
    "pagination": { "page": 1, "limit": 10, "total": 50, "pages": 5 },
    "summaries": { "totalActivities": 10, "totalCalories": 2500, "totalDurationMinutes": 300 }
  }
  ```

### Get Single Activity
- **GET** `/fitness-activities/:id`
- **Auth:** Required

### Update Activity
- **PUT** `/fitness-activities/:id`
- **Auth:** Required

### Delete Activity
- **DELETE** `/fitness-activities/:id`
- **Auth:** Required

---

## 4. Fitness Goals Endpoints

### Set Fitness Goals
- **POST** `/fitness-goals`
- **Auth:** Required
- **Body:**
  ```json
  {
    "goals": [
      { "goal": "Walk 10,000 steps daily", "progress": 0 },
      { "goal": "Burn 500 calories per workout", "progress": 0 }
    ]
  }
  ```

### Get Fitness Goals
- **GET** `/fitness-goals`
- **Auth:** Required
- **Response:** 200 OK
  ```json
  {
    "goals": [
      {
        "_id": "...",
        "goal": "Walk 10,000 steps daily",
        "progress": 7500,
        "createdAt": "2024-01-15T10:00:00Z"
      }
    ]
  }
  ```

### Update Fitness Goals
- **PUT** `/fitness-goals`
- **Auth:** Required

### Delete Fitness Goals
- **DELETE** `/fitness-goals`
- **Auth:** Required

---

## 5. Vital Signs Endpoints

### Record Vital Sign
- **POST** `/vital-signs`
- **Auth:** Required
- **Body (Blood Pressure):**
  ```json
  {
    "type": "Blood Pressure",
    "systolic": 120,
    "diastolic": 80,
    "unit": "mmHg",
    "notes": "Morning reading"
  }
  ```
- **Body (Heart Rate):**
  ```json
  {
    "type": "Heart Rate",
    "value": 70,
    "unit": "bpm",
    "notes": "Resting heart rate"
  }
  ```
- **Response:** 201 Created
  ```json
  {
    "message": "Vital sign recorded successfully",
    "vitalSign": { ... },
    "alert": "Warning: This reading is outside the normal range..." (if abnormal)
  }
  ```

### Get All Vital Signs
- **GET** `/vital-signs?type=Heart Rate&startDate=2024-01-01&endDate=2024-01-31&page=1&limit=10`
- **Auth:** Required
- **Response:** 200 OK
  ```json
  {
    "vitalSigns": [...],
    "pagination": { ... },
    "summary": {
      "abnormalCount": 2,
      "averages": {
        "Heart Rate": "72.5",
        "Blood Pressure": "118/78"
      }
    }
  }
  ```

### Get Single Vital Sign
- **GET** `/vital-signs/:id`
- **Auth:** Required

### Update Vital Sign
- **PUT** `/vital-signs/:id`
- **Auth:** Required

### Delete Vital Sign
- **DELETE** `/vital-signs/:id`
- **Auth:** Required

---

## 6. Health Recommendations Endpoints

### Get Recommendations
- **GET** `/recommendations?category=Nutrition&status=Active&page=1&limit=10`
- **Auth:** Required
- **Response:** 200 OK
  ```json
  {
    "recommendations": [
      {
        "_id": "...",
        "category": "Nutrition",
        "title": "Increase Water Intake",
        "description": "...",
        "actionableSteps": [...],
        "externalLinks": [...],
        "status": "Active",
        "priority": "Medium"
      }
    ],
    "pagination": { ... }
  }
  ```

### Generate Recommendations
- **POST** `/recommendations/generate`
- **Auth:** Required
- **Response:** 200 OK
  ```json
  {
    "message": "Generated 3 new recommendations",
    "recommendations": [...]
  }
  ```

### Update Recommendation Status
- **PUT** `/recommendations/:id`
- **Auth:** Required
- **Body:**
  ```json
  {
    "status": "Completed" // or "Ignored" or "Active"
  }
  ```

### Delete Recommendation
- **DELETE** `/recommendations/:id`
- **Auth:** Required

---

## 7. Appointment Endpoints

### Create Appointment
- **POST** `/appointments`
- **Auth:** Required
- **Body:**
  ```json
  {
    "providerId": "provider_id_here",
    "type": "Consultation",
    "scheduledDate": "2024-02-15T10:00:00Z",
    "duration": 30,
    "notes": "Regular check-up",
    "dataShared": true,
    "sharedDataTypes": ["Vital Signs", "Fitness Activities"]
  }
  ```

### Get All Appointments
- **GET** `/appointments?status=Scheduled&startDate=2024-01-01&endDate=2024-12-31&page=1&limit=10`
- **Auth:** Required

### Get Single Appointment
- **GET** `/appointments/:id`
- **Auth:** Required

### Update Appointment
- **PUT** `/appointments/:id`
- **Auth:** Required

### Delete Appointment
- **DELETE** `/appointments/:id`
- **Auth:** Required

### Send Message to Provider
- **POST** `/appointments/:id/messages`
- **Auth:** Required
- **Body:**
  ```json
  {
    "subject": "Question about results",
    "message": "I have a question about my recent test results...",
    "attachments": []
  }
  ```

---

## 8. Healthcare Provider Endpoints

### Get All Providers
- **GET** `/healthcare-providers?type=Doctor&specialty=Cardiology&search=heart&page=1&limit=10`
- **Auth:** Required

### Get Single Provider
- **GET** `/healthcare-providers/:id`
- **Auth:** Required

### Get Messages with Provider
- **GET** `/healthcare-providers/:id/messages`
- **Auth:** Required

---

## 9. Educational Resources Endpoints

### Get All Resources
- **GET** `/educational-resources?type=Article&category=Nutrition&search=diabetes&featured=true&page=1&limit=10`
- **Auth:** Required

### Get Single Resource
- **GET** `/educational-resources/:id`
- **Auth:** Required
- **Note:** Automatically increments view count

### Save Resource
- **POST** `/educational-resources/:id/save`
- **Auth:** Required
- **Body:**
  ```json
  {
    "notes": "Interesting article about nutrition"
  }
  ```

### Get Saved Resources
- **GET** `/educational-resources/saved`
- **Auth:** Required

### Remove Saved Resource
- **DELETE** `/educational-resources/:id/save`
- **Auth:** Required

---

## 10. Dashboard Endpoint

### Get Dashboard Data
- **GET** `/dashboard`
- **Auth:** Required
- **Response:** 200 OK
  ```json
  {
    "profile": { ... },
    "fitness": {
      "recentActivities": [...],
      "summary": { ... },
      "activityStats": [...],
      "goals": [...]
    },
    "vitalSigns": {
      "recent": [...],
      "abnormalCount": 2,
      "alerts": [...],
      "trends": [...]
    },
    "recommendations": {
      "active": 5,
      "recent": [...]
    },
    "appointments": {
      "upcoming": 2,
      "nextAppointments": [...]
    }
  }
  ```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "error": "Invalid request body"
}
```

### 401 Unauthorized
```json
{
  "error": "Not authorized to access this route"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Server Error"
}
```

---

## Notes

1. All dates should be in ISO 8601 format (e.g., `2024-01-15T10:00:00Z`)
2. Pagination parameters: `page` (default: 1) and `limit` (default: 10)
3. Activity types: Running, Cycling, Gym Workout, Walking, Swimming, Yoga, Other
4. Intensity levels: Low, Moderate, High, Very High
5. Vital sign types: Blood Pressure, Heart Rate, Weight, Blood Sugar, Cholesterol, Temperature
6. Recommendation categories: Nutrition, Exercise, Lifestyle, Medical, Wellness
7. Provider types: Doctor, Nurse, Insurance Company, Hospital, Clinic, Other
8. Resource types: Article, Video, Podcast, Infographic, E-book

