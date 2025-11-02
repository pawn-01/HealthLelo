# Frontend Setup Guide

## Quick Start

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Set Environment Variables**
   Create a `.env` file in the `frontend` directory:
   ```
   VITE_API_URL=http://localhost:3000/api/v1
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:5173`

## Prerequisites

- Node.js (v18 or higher recommended)
- npm or yarn package manager
- Backend server running on `http://localhost:3000`

## Project Structure

```
frontend/
├── src/
│   ├── components/          # Reusable components
│   │   └── Layout.tsx       # Main layout with sidebar
│   ├── pages/               # Page components
│   │   ├── Login.tsx
│   │   ├── Register.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Profile.tsx
│   │   ├── Fitness.tsx
│   │   ├── Vitals.tsx
│   │   ├── Recommendations.tsx
│   │   ├── Providers.tsx
│   │   └── Resources.tsx
│   ├── services/            # API service layer
│   │   └── api.ts
│   ├── context/             # React Context
│   │   └── AuthContext.tsx
│   ├── types/               # TypeScript types
│   │   └── index.ts
│   ├── App.tsx              # Main app component
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
├── public/                  # Static assets
├── package.json
├── tsconfig.json
└── vite.config.ts
```

## Features Implemented

✅ **User Story 1**: Profile Management
- View and edit personal information
- Add/remove medical conditions
- Profile completion tracker

✅ **User Story 2**: Fitness Tracking
- Log workouts with activity details
- Automatic calorie calculation
- Set and track fitness goals
- View activity history and charts

✅ **User Story 3**: Vital Signs Monitoring
- Record vital signs manually
- View latest readings
- Alerts for abnormal values
- Trend charts

✅ **User Story 4**: Health Recommendations
- Personalized recommendations
- Filter by category
- Mark as completed/ignored
- External resource links

✅ **User Story 5**: Healthcare Provider Connection
- Provider directory
- Schedule appointments
- Secure messaging
- Data sharing controls

✅ **User Story 6**: Educational Resources
- Browse articles, videos, podcasts
- Search and filter
- Save to personal library
- Discussion forum

✅ **User Story 7**: Dashboard
- Health overview with key metrics
- Charts and graphs
- Alerts and recommendations
- Upcoming appointments

## Troubleshooting

### Port Already in Use
If port 5173 is already in use, Vite will automatically try the next available port.

### API Connection Errors
- Ensure backend is running on `http://localhost:3000`
- Check CORS settings in backend
- Verify `.env` file has correct `VITE_API_URL`

### Type Errors
After running `npm install`, TypeScript errors should resolve. If not, try:
```bash
npm install --save-dev @types/node
```

## Build for Production

```bash
npm run build
```

Built files will be in the `dist` directory.

