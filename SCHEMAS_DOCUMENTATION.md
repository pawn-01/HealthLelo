# MongoDB Schemas Documentation

This document describes all MongoDB schemas/models used in the Healthpulse backend application.

## Overview

All schemas are defined using Mongoose ODM and are located in the `models/` directory. Each schema includes:
- Field definitions with types and validation
- Indexes for efficient queries
- Relationships to other collections
- Default values and constraints

---

## 1. User Schema

**File:** `models/User.js`  
**Collection:** `users`

### Fields:
- `email` (String, Required, Unique, Indexed)
  - Email address (lowercased and validated)
- `password` (String, Required)
  - Hashed password (excluded from queries by default)
  - Minimum 6 characters
- `resetPasswordToken` (String, Optional)
  - Token for password reset (excluded from queries)
- `resetPasswordExpire` (Date, Optional)
  - Expiration date for reset token
- `isActive` (Boolean, Default: true)
  - User account status
- `createdAt` (Date, Auto-generated)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `email` (Unique index for fast lookups)

### Methods:
- `matchPassword(enteredPassword)` - Compare password with hash

### Hooks:
- Pre-save hook to hash password before saving

---

## 2. Profile Schema

**File:** `models/Profile.js`  
**Collection:** `profiles`

### Fields:
- `user` (ObjectId, Required, Unique, Reference: User)
  - One-to-one relationship with User
- `name` (String, Optional)
  - User's full name
- `age` (Number, Optional)
  - Age (0-150)
- `gender` (String, Optional, Enum)
  - Values: 'Male', 'Female', 'Other', 'Prefer not to say'
- `height` (Object, Optional)
  - `value` (Number, min: 0)
  - `unit` (String, Enum: 'cm', 'ft', default: 'cm')
- `weight` (Object, Optional)
  - `value` (Number, min: 0)
  - `unit` (String, Enum: 'kg', 'lbs', default: 'kg')
- `medicalConditions` (Array of Strings, Optional)
  - List of medical conditions
- `fitnessGoals` (Array of Objects, Optional)
  - `goal` (String, Required)
  - `progress` (Number, Default: 0, min: 0)
  - `createdAt` (Date, Auto-generated)
- `updatedAt` (Date, Auto-generated)
- `createdAt` (Date, Auto-generated via timestamps)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `user` (Unique index)
- Text index on `medicalConditions` and `name`

### Notes:
- Vital signs are stored in separate `VitalSign` collection, not embedded here

---

## 3. FitnessActivity Schema

**File:** `models/FitnessActivity.js`  
**Collection:** `fitnessactivities`

### Fields:
- `user` (ObjectId, Required, Reference: User)
  - Many-to-one relationship with User
- `activityType` (String, Required, Enum)
  - Values: 'Running', 'Cycling', 'Gym Workout', 'Walking', 'Swimming', 'Yoga', 'Other'
- `duration` (Object, Required)
  - `value` (Number, Required, min: 0)
  - `unit` (String, Enum: 'minutes', 'hours', default: 'minutes')
- `distance` (Object, Optional)
  - `value` (Number, min: 0)
  - `unit` (String, Enum: 'km', 'miles', 'meters', default: 'km')
- `intensity` (String, Required, Enum)
  - Values: 'Low', 'Moderate', 'High', 'Very High'
- `calories` (Number, Default: 0, min: 0)
  - Automatically calculated based on activity and user weight
- `notes` (String, Optional, maxlength: 500)
- `date` (Date, Required, Default: now)
- `createdAt` (Date, Auto-generated via timestamps)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `{ user: 1, date: -1 }` - For user's recent activities
- `{ user: 1, activityType: 1, date: -1 }` - For filtering by type
- `{ user: 1, date: 1 }` - For date range queries

---

## 4. VitalSign Schema

**File:** `models/VitalSign.js`  
**Collection:** `vitalsigns`

### Fields:
- `user` (ObjectId, Required, Reference: User)
  - Many-to-one relationship with User
- `type` (String, Required, Enum)
  - Values: 'Blood Pressure', 'Heart Rate', 'Weight', 'Blood Sugar', 'Cholesterol', 'Temperature'
- `systolic` (Number, Optional, min: 0)
  - Required for Blood Pressure type
- `diastolic` (Number, Optional, min: 0)
  - Required for Blood Pressure type
- `value` (Number, Required, min: 0)
  - The actual reading value
- `unit` (String, Required)
  - Auto-set based on type:
    - Blood Pressure: 'mmHg'
    - Heart Rate: 'bpm'
    - Weight: 'kg'
    - Blood Sugar: 'mg/dL'
    - Cholesterol: 'mg/dL'
    - Temperature: '°F'
- `notes` (String, Optional, maxlength: 500)
- `isAbnormal` (Boolean, Default: false)
  - Automatically determined based on normal ranges
- `date` (Date, Required, Default: now)
- `createdAt` (Date, Auto-generated via timestamps)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `{ user: 1, date: -1 }` - For recent readings
- `{ user: 1, type: 1, date: -1 }` - For filtering by type and date

---

## 5. HealthRecommendation Schema

**File:** `models/HealthRecommendation.js`  
**Collection:** `healthrecommendations`

### Fields:
- `user` (ObjectId, Required, Reference: User)
  - Many-to-one relationship with User
- `category` (String, Required, Enum)
  - Values: 'Nutrition', 'Exercise', 'Lifestyle', 'Medical', 'Wellness'
- `title` (String, Required, maxlength: 200)
- `description` (String, Required, maxlength: 1000)
- `actionableSteps` (Array of Objects)
  - `step` (String, Required)
- `externalLinks` (Array of Objects)
  - `url` (String, Required)
  - `description` (String, Optional)
- `status` (String, Default: 'Active', Enum)
  - Values: 'Active', 'Completed', 'Ignored'
- `priority` (String, Default: 'Medium', Enum)
  - Values: 'Low', 'Medium', 'High'
- `completedAt` (Date, Optional)
  - Set when status is 'Completed'
- `ignoredAt` (Date, Optional)
  - Set when status is 'Ignored'
- `createdAt` (Date, Auto-generated via timestamps)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `{ user: 1, status: 1, createdAt: -1 }` - For active recommendations
- `{ user: 1, category: 1 }` - For filtering by category

---

## 6. HealthcareProvider Schema

**File:** `models/HealthcareProvider.js`  
**Collection:** `healthcareproviders`

### Fields:
- `name` (String, Required)
- `type` (String, Required, Enum)
  - Values: 'Doctor', 'Nurse', 'Insurance Company', 'Hospital', 'Clinic', 'Other'
- `specialty` (String, Optional)
  - Medical specialty or area of focus
- `email` (String, Required, Unique, Validated)
- `phone` (String, Optional)
- `address` (Object, Optional)
  - `street`, `city`, `state`, `zipCode`, `country`
- `website` (String, Optional)
- `availability` (Object, Optional)
  - `days` (Array of Strings, Enum: days of week)
  - `startTime` (String, e.g., "09:00")
  - `endTime` (String, e.g., "17:00")
- `isVerified` (Boolean, Default: false)
  - Only verified providers are shown to users
- `rating` (Number, Default: 0, min: 0, max: 5)
- `reviewCount` (Number, Default: 0)
- `createdAt` (Date, Auto-generated via timestamps)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `{ isVerified: 1, type: 1, rating: -1 }` - For provider directory
- Text index on `specialty` and `name`
- `email` (Unique index)

---

## 7. Appointment Schema

**File:** `models/Appointment.js`  
**Collection:** `appointments`

### Fields:
- `user` (ObjectId, Required, Reference: User)
- `provider` (ObjectId, Required, Reference: HealthcareProvider)
- `type` (String, Required, Enum)
  - Values: 'Consultation', 'Follow-up', 'Check-up', 'Emergency', 'Video Chat', 'Phone Call'
- `scheduledDate` (Date, Required)
  - Must be in the future
- `duration` (Number, Default: 30, min: 5)
  - Duration in minutes
- `status` (String, Default: 'Scheduled', Enum)
  - Values: 'Scheduled', 'Confirmed', 'Completed', 'Cancelled', 'Rescheduled'
- `notes` (String, Optional, maxlength: 1000)
- `reminderSent` (Boolean, Default: false)
- `reminderDate` (Date, Optional)
  - Set to 1 day before scheduledDate
- `dataShared` (Boolean, Default: false)
  - Whether user shared health data with provider
- `sharedDataTypes` (Array of Strings, Optional, Enum)
  - Values: 'Fitness Activities', 'Vital Signs', 'Medical Conditions', 'Profile', 'All'
- `createdAt` (Date, Auto-generated via timestamps)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `{ user: 1, scheduledDate: 1 }` - For user's appointments
- `{ provider: 1, scheduledDate: 1 }` - For provider's schedule

---

## 8. Message Schema

**File:** `models/Message.js`  
**Collection:** `messages`

### Fields:
- `user` (ObjectId, Required, Reference: User)
- `provider` (ObjectId, Required, Reference: HealthcareProvider)
- `sender` (String, Required, Enum)
  - Values: 'user', 'provider'
- `subject` (String, Optional, maxlength: 200)
- `message` (String, Required, maxlength: 5000)
- `isRead` (Boolean, Default: false)
- `attachments` (Array of Objects, Optional)
  - `url`, `type`, `name`
- `createdAt` (Date, Auto-generated via timestamps)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `{ user: 1, provider: 1, createdAt: -1 }` - For conversation threads

---

## 9. EducationalResource Schema

**File:** `models/EducationalResource.js`  
**Collection:** `educationalresources`

### Fields:
- `title` (String, Required, maxlength: 200)
- `description` (String, Required, maxlength: 2000)
- `type` (String, Required, Enum)
  - Values: 'Article', 'Video', 'Podcast', 'Infographic', 'E-book'
- `category` (String, Required, Enum)
  - Values: 'Nutrition', 'Exercise', 'Mental Health', 'Chronic Disease', 'Prevention', 'Wellness', 'Medical', 'General'
- `content` (Object, Required)
  - `url` (String, Required)
  - `duration` (Number, Optional) - For video/podcast in minutes
  - `author` (String, Optional)
  - `source` (String, Optional)
- `tags` (Array of Strings, Optional)
- `rating` (Object)
  - `average` (Number, Default: 0, min: 0, max: 5)
  - `count` (Number, Default: 0)
- `views` (Number, Default: 0)
  - Incremented when resource is viewed
- `isFeatured` (Boolean, Default: false)
- `publishDate` (Date, Default: now)
- `language` (String, Default: 'en')
- `createdAt` (Date, Auto-generated via timestamps)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `{ category: 1, type: 1, createdAt: -1 }` - For filtering
- `{ isFeatured: 1, createdAt: -1 }` - For featured resources
- Text index on `title`, `description`, and `tags` - For search

---

## 10. SavedResource Schema

**File:** `models/SavedResource.js`  
**Collection:** `savedresources`

### Fields:
- `user` (ObjectId, Required, Reference: User)
- `resource` (ObjectId, Required, Reference: EducationalResource)
- `notes` (String, Optional, maxlength: 500)
  - User's personal notes about the resource
- `createdAt` (Date, Auto-generated via timestamps)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `{ user: 1, resource: 1 }` (Unique) - Prevent duplicate saves

---

## 11. ResourceRating Schema (Additional)

**File:** `models/ResourceRating.js`  
**Collection:** `resourceratings`

### Fields:
- `user` (ObjectId, Required, Reference: User)
- `resource` (ObjectId, Required, Reference: EducationalResource)
- `rating` (Number, Required, min: 1, max: 5)
- `review` (String, Optional, maxlength: 1000)
- `createdAt` (Date, Auto-generated via timestamps)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `{ user: 1, resource: 1 }` (Unique) - One rating per user per resource
- `{ resource: 1, rating: 1 }` - For rating statistics

---

## 12. VitalSignReminder Schema (Additional)

**File:** `models/VitalSignReminder.js`  
**Collection:** `vitalsignreminders`

### Fields:
- `user` (ObjectId, Required, Reference: User)
- `vitalSignType` (String, Required, Enum)
  - Values: 'Blood Pressure', 'Heart Rate', 'Weight', 'Blood Sugar', 'Cholesterol', 'Temperature'
- `frequency` (String, Required, Enum, Default: 'Daily')
  - Values: 'Daily', 'Weekly', 'Bi-weekly', 'Monthly', 'Custom'
- `customDays` (Array of Numbers, Optional)
  - For custom frequency (0 = Sunday, 1 = Monday, etc.)
- `time` (String, Required)
  - Time of day in format "HH:mm" (e.g., "09:00")
- `isActive` (Boolean, Default: true)
- `lastReminderSent` (Date, Optional)
- `nextReminderDate` (Date, Optional)
  - Calculated based on frequency and time
- `createdAt` (Date, Auto-generated via timestamps)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `{ user: 1, isActive: 1, nextReminderDate: 1 }` - For reminder processing
- `{ user: 1, vitalSignType: 1 }` - For user's reminders by type

---

## 13. ActivityGoal Schema (Additional)

**File:** `models/ActivityGoal.js`  
**Collection:** `activitygoals`

### Fields:
- `user` (ObjectId, Required, Reference: User)
- `activityType` (String, Required, Enum)
  - Values: 'Running', 'Cycling', 'Gym Workout', 'Walking', 'Swimming', 'Yoga', 'Other'
- `targetMetric` (String, Required, Enum)
  - Values: 'duration', 'distance', 'calories', 'frequency'
- `targetValue` (Number, Required, min: 0)
- `unit` (String, Optional)
  - Unit for the target metric
- `period` (String, Required, Enum, Default: 'Weekly')
  - Values: 'Daily', 'Weekly', 'Monthly'
- `startDate` (Date, Default: now)
- `endDate` (Date, Optional)
  - Optional end date for the goal
- `isActive` (Boolean, Default: true)
- `progress` (Number, Default: 0, min: 0)
  - Current progress toward goal
- `createdAt` (Date, Auto-generated via timestamps)
- `updatedAt` (Date, Auto-generated via timestamps)

### Indexes:
- `{ user: 1, isActive: 1 }` - For active goals
- `{ user: 1, activityType: 1, isActive: 1 }` - For goals by activity type

---

## Schema Relationships

```
User (1) ────< (1) Profile
User (1) ────< (*) FitnessActivity
User (1) ────< (*) VitalSign
User (1) ────< (*) HealthRecommendation
User (1) ────< (*) Appointment
User (1) ────< (*) Message
User (1) ────< (*) SavedResource
User (1) ────< (*) ResourceRating
User (1) ────< (*) VitalSignReminder
User (1) ────< (*) ActivityGoal

HealthcareProvider (1) ────< (*) Appointment
HealthcareProvider (1) ────< (*) Message

EducationalResource (1) ────< (*) SavedResource
EducationalResource (1) ────< (*) ResourceRating
```

---

## Index Strategy

All schemas include strategic indexes for:
1. **User-based queries** - Most queries filter by user
2. **Date-based queries** - For time-series data (activities, vital signs)
3. **Type/category filtering** - For filtering by activity type, vital sign type, etc.
4. **Search functionality** - Text indexes for searchable fields
5. **Unique constraints** - For preventing duplicates (email, saved resources, etc.)

---

## Validation Rules

1. **Email validation** - Regex pattern for valid email format
2. **Password strength** - Minimum 6 characters
3. **Enum constraints** - Predefined values for dropdown fields
4. **Numeric ranges** - Min/max values for age, ratings, etc.
5. **String lengths** - Max lengths for text fields (notes, descriptions)
6. **Required fields** - Clearly marked required fields
7. **Date validation** - Future dates for appointments, past dates allowed for records

---

## Best Practices Implemented

1. ✅ **Separate collections** for frequently accessed data (not embedding)
2. ✅ **Indexes** on all frequently queried fields
3. ✅ **References** using ObjectId for relationships
4. ✅ **Validation** at schema level
5. ✅ **Default values** for optional fields
6. ✅ **Timestamps** automatically managed
7. ✅ **Password security** (select: false, hashing)
8. ✅ **Text search** indexes for searchable content
9. ✅ **Unique constraints** where needed
10. ✅ **Flexible schemas** with optional fields for gradual data entry

