# HealthPlus Frontend

React TypeScript frontend for the HealthPlus health management application.

## Features

- **User Authentication**: Login and registration with JWT
- **Profile Management**: Complete user profile with personal information and medical conditions
- **Fitness Tracking**: Log workouts, track progress, set goals, and view statistics
- **Vital Signs Monitoring**: Record and monitor vital signs with alerts for abnormal values
- **Health Recommendations**: Personalized recommendations based on user profile
- **Healthcare Providers**: Connect with providers, schedule appointments, and send messages
- **Educational Resources**: Browse and save health-related articles, videos, and podcasts
- **Dashboard**: Comprehensive overview of health data with charts and statistics

## Tech Stack

- React 18
- TypeScript
- Bootstrap 5
- React Router v6
- Axios for API calls
- Recharts for data visualization
- React Icons
- Vite for building

## Installation

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the frontend directory:
   ```
   VITE_API_URL=http://localhost:3000/api/v1
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Project Structure

```
frontend/
├── src/
│   ├── components/      # Reusable components
│   ├── pages/           # Page components
│   ├── services/         # API service layer
│   ├── context/         # React context (Auth)
│   ├── types/           # TypeScript type definitions
│   └── App.tsx          # Main app component
├── public/              # Static assets
├── index.html           # HTML template
└── package.json         # Dependencies
```

## Available Pages

- `/login` - User login
- `/register` - User registration
- `/` - Dashboard (protected)
- `/profile` - Profile management (protected)
- `/fitness` - Fitness tracking (protected)
- `/vitals` - Vital signs monitoring (protected)
- `/recommendations` - Health recommendations (protected)
- `/providers` - Healthcare providers (protected)
- `/resources` - Educational resources (protected)

## Environment Variables

- `VITE_API_URL` - Backend API base URL (default: http://localhost:3000/api/v1)

## Development

The app runs on `http://localhost:5173` by default. Make sure the backend is running on `http://localhost:3000`.

## Build

To create a production build:

```bash
npm run build
```

The built files will be in the `dist` directory.

