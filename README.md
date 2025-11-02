# Healthpulse Backend API

Backend API for Healthpulse health management application built with Node.js, Express, and MongoDB.

## Features

- **User Authentication**: JWT-based authentication with password reset functionality
- **Profile Management**: Store and manage user personal information (name, age, gender, height, weight, medical conditions)
- **Fitness Tracking**: Log workouts, track progress, set goals, and calculate calories automatically
- **Vital Signs Monitoring**: Record and monitor vital signs (blood pressure, heart rate, weight, etc.) with abnormal value alerts
- **Health Recommendations**: Personalized health recommendations based on user profile and health data
- **Healthcare Provider Integration**: Connect with healthcare providers, schedule appointments, and send secure messages
- **Educational Resources**: Access health and wellness articles, videos, and podcasts
- **Dashboard**: Comprehensive dashboard summarizing all health data

## Tech Stack

- Node.js
- Express.js
- MongoDB with Mongoose
- JWT for authentication
- bcryptjs for password hashing
- nodemailer for email services

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the root directory and add the following variables:
   ```
   PORT=3000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/healthpulse
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRE=7d
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_email_password
   FRONTEND_URL=http://localhost:4200
   ```

4. Start the server:
   ```bash
   npm start
   ```
   
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register a new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/forgot-password` - Request password reset
- `POST /api/v1/auth/reset-password/:token` - Reset password

### Profile
- `GET /api/v1/profile` - Get user profile
- `PUT /api/v1/profile` - Update user profile

### Fitness Activities
- `POST /api/v1/fitness-activities` - Log a fitness activity
- `GET /api/v1/fitness-activities` - Get all fitness activities (with filtering and pagination)
- `GET /api/v1/fitness-activities/:id` - Get a single activity
- `PUT /api/v1/fitness-activities/:id` - Update an activity
- `DELETE /api/v1/fitness-activities/:id` - Delete an activity

### Fitness Goals
- `POST /api/v1/fitness-goals` - Set fitness goals
- `GET /api/v1/fitness-goals` - Get fitness goals
- `PUT /api/v1/fitness-goals` - Update fitness goals
- `DELETE /api/v1/fitness-goals` - Delete fitness goals

### Vital Signs
- `POST /api/v1/vital-signs` - Record a vital sign
- `GET /api/v1/vital-signs` - Get all vital signs (with filtering and pagination)
- `GET /api/v1/vital-signs/:id` - Get a single vital sign
- `PUT /api/v1/vital-signs/:id` - Update a vital sign
- `DELETE /api/v1/vital-signs/:id` - Delete a vital sign

### Health Recommendations
- `GET /api/v1/recommendations` - Get health recommendations
- `POST /api/v1/recommendations/generate` - Generate new recommendations
- `PUT /api/v1/recommendations/:id` - Update recommendation status
- `DELETE /api/v1/recommendations/:id` - Delete a recommendation

### Appointments
- `POST /api/v1/appointments` - Create an appointment
- `GET /api/v1/appointments` - Get all appointments
- `GET /api/v1/appointments/:id` - Get a single appointment
- `PUT /api/v1/appointments/:id` - Update an appointment
- `DELETE /api/v1/appointments/:id` - Delete an appointment
- `POST /api/v1/appointments/:id/messages` - Send message to provider

### Healthcare Providers
- `GET /api/v1/healthcare-providers` - Get all providers
- `GET /api/v1/healthcare-providers/:id` - Get a single provider
- `GET /api/v1/healthcare-providers/:id/messages` - Get messages with provider

### Educational Resources
- `GET /api/v1/educational-resources` - Get all resources
- `GET /api/v1/educational-resources/:id` - Get a single resource
- `POST /api/v1/educational-resources/:id/save` - Save resource to library
- `GET /api/v1/educational-resources/saved` - Get saved resources
- `DELETE /api/v1/educational-resources/:id/save` - Remove from saved

### Dashboard
- `GET /api/v1/dashboard` - Get dashboard data summary

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your_token_here>
```

## Response Format

### Success Response
```json
{
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "error": "Error message"
}
```

## Features Implementation

### User Story 1: Profile Management
- ✅ Create profile with personal information during registration
- ✅ Edit profile information anytime
- ✅ Validate fields and show clear error messages
- ✅ Prevent duplicate profiles with the same email

### User Story 2: Fitness Tracking
- ✅ Log workouts with activity type, duration, distance, intensity
- ✅ Automatic calorie calculation based on activity and user weight
- ✅ Set and track fitness goals
- ✅ View history and progress over time
- ✅ Filter workouts by activity type and date range

### User Story 3: Vital Signs Monitoring
- ✅ Manual data entry for vital signs
- ✅ Clear display of readings
- ✅ Alerts for out-of-range values
- ✅ Track multiple metrics (blood pressure, heart rate, weight, blood sugar, cholesterol)
- ✅ Filtering by date range and type

### User Story 4: Health Recommendations
- ✅ Personalized recommendations based on profile data
- ✅ Filter by category (nutrition, exercise, lifestyle, medical, wellness)
- ✅ Mark recommendations as completed or ignored
- ✅ Provide external links to supporting resources

### User Story 5: Healthcare Provider Integration
- ✅ Secure messaging with providers
- ✅ Data sharing with authorized providers
- ✅ Appointment scheduling
- ✅ Directory of compatible providers

### User Story 6: Educational Resources
- ✅ Searchable library of resources
- ✅ Filter by topic and type
- ✅ Save to personal library
- ✅ Personalized resource recommendations

### User Story 7: Dashboard
- ✅ Centralized dashboard for all health data
- ✅ Progress tracking summaries
- ✅ Alerts for unhealthy ranges
- ✅ Clear data visualizations

## Database Models

- **User**: Authentication and user accounts
- **Profile**: User personal information and health profile
- **FitnessActivity**: Fitness activity logs
- **VitalSign**: Vital sign recordings
- **HealthRecommendation**: Personalized health recommendations
- **HealthcareProvider**: Healthcare provider directory
- **Appointment**: Scheduled appointments
- **Message**: Messages between users and providers
- **EducationalResource**: Health and wellness resources
- **SavedResource**: User's saved educational resources

## Development

The project uses:
- Express.js for the web framework
- Mongoose for MongoDB ODM
- JWT for authentication
- bcryptjs for password hashing
- nodemailer for email services

## License

ISC

