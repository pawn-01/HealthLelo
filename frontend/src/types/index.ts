export interface User {
  _id: string;
  email: string;
}

export interface Profile {
  email: string;
  name?: string;
  age?: number;
  gender?: 'Male' | 'Female' | 'Other' | 'Prefer not to say';
  height?: {
    value: number;
    unit: 'cm' | 'ft';
  };
  weight?: {
    value: number;
    unit: 'kg' | 'lbs';
  };
  medicalConditions?: string[];
  fitnessGoals?: FitnessGoal[];
  vitalSigns?: VitalSign[];
}

export interface FitnessGoal {
  _id: string;
  goal: string;
  progress: number;
  createdAt: string;
}

export interface FitnessActivity {
  _id: string;
  activityType: 'Running' | 'Cycling' | 'Gym Workout' | 'Walking' | 'Swimming' | 'Yoga' | 'Other';
  duration: {
    value: number;
    unit: 'minutes' | 'hours';
  };
  distance?: {
    value: number;
    unit: 'km' | 'miles' | 'meters';
  };
  intensity: 'Low' | 'Moderate' | 'High' | 'Very High';
  calories: number;
  notes?: string;
  date: string;
}

export interface VitalSign {
  _id: string;
  type: 'Blood Pressure' | 'Heart Rate' | 'Weight' | 'Blood Sugar' | 'Cholesterol' | 'Temperature';
  value: number;
  systolic?: number;
  diastolic?: number;
  unit: string;
  notes?: string;
  isAbnormal: boolean;
  date: string;
  createdAt?: string; // Creation timestamp for sorting by creation time
}

export interface HealthRecommendation {
  _id: string;
  category: 'Nutrition' | 'Exercise' | 'Lifestyle' | 'Medical' | 'Wellness';
  title: string;
  description: string;
  actionableSteps?: Array<{ step: string }>;
  externalLinks?: Array<{ url: string; description?: string }>;
  status: 'Active' | 'Completed' | 'Ignored';
  priority: 'Low' | 'Medium' | 'High';
  createdAt: string;
}

export interface HealthcareProvider {
  _id: string;
  name: string;
  type: 'Doctor' | 'Nurse' | 'Insurance Company' | 'Hospital' | 'Clinic' | 'Other';
  specialty?: string;
  email: string;
  phone?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
  rating: number;
  reviewCount: number;
  availability?: {
    days?: string[];
    startTime?: string;
    endTime?: string;
  };
}

export interface Appointment {
  _id: string;
  provider: HealthcareProvider | string;
  type: 'Consultation' | 'Follow-up' | 'Check-up' | 'Emergency' | 'Video Chat' | 'Phone Call';
  scheduledDate: string;
  duration: number;
  status: 'Scheduled' | 'Confirmed' | 'Completed' | 'Cancelled' | 'Rescheduled';
  notes?: string;
  dataShared: boolean;
  sharedDataTypes?: string[];
}

export interface Message {
  _id: string;
  provider: HealthcareProvider | string;
  sender: 'user' | 'provider';
  subject?: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface EducationalResource {
  _id: string;
  title: string;
  description: string;
  type: 'Article' | 'Video' | 'Podcast' | 'Infographic' | 'E-book';
  category: 'Nutrition' | 'Exercise' | 'Mental Health' | 'Chronic Disease' | 'Prevention' | 'Wellness' | 'Medical' | 'General';
  content: {
    url: string;
    duration?: number;
    author?: string;
    source?: string;
  };
  tags?: string[];
  rating: {
    average: number;
    count: number;
  };
  views: number;
  isFeatured: boolean;
  publishDate?: string;
  createdAt?: string;
}

export interface ResourceRating {
  _id: string;
  user: {
    _id: string;
    email: string;
  };
  resource: string;
  rating: number;
  review?: string;
  createdAt: string;
}

export interface Discussion {
  _id: string;
  user: {
    _id: string;
    email: string;
  };
  resource: string;
  content: string;
  likes: Array<{
    _id: string;
    email: string;
  }>;
  replies: Array<{
    user: {
      _id: string;
      email: string;
    };
    content: string;
    createdAt: string;
  }>;
  isPinned: boolean;
  createdAt: string;
}

export interface SavedResource {
  _id: string;
  user: string;
  resource: EducationalResource;
  notes?: string;
  createdAt: string;
}

export interface Notification {
  _id: string;
  type: 'Reminder' | 'Alert' | 'AbnormalVitalSign' | 'System';
  title: string;
  message: string;
  relatedTo?: 'VitalSign' | 'Reminder' | 'Appointment' | 'Recommendation';
  relatedId?: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  isRead: boolean;
  readAt?: string;
  sentAt: string;
  channel: ('Email' | 'InApp' | 'Push' | 'SMS')[];
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface Alert {
  _id: string;
  vitalSign: string | VitalSign;
  vitalSignType: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  value: number;
  normalRange?: {
    min: number;
    max: number;
  };
  message: string;
  isAcknowledged: boolean;
  acknowledgedAt?: string;
  notificationSent: boolean;
  notificationSentAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardData {
  profile: {
    name?: string;
    age?: number;
    gender?: string;
    height?: { value: number; unit: string };
    weight?: { value: number; unit: string };
    medicalConditions?: string[];
  };
  fitness: {
    recentActivities: FitnessActivity[];
    summary: {
      totalActivities: number;
      totalCalories: number;
      totalDurationMinutes: number;
    };
    activityStats: Array<{
      _id: string;
      count: number;
      totalCalories: number;
      totalDuration: number;
    }>;
    goals: FitnessGoal[];
  };
  vitalSigns: {
    recent: VitalSign[];
    abnormalCount: number;
    alerts: string[];
    trends: Array<{
      _id: string;
      latestValue: number;
      averageValue: number;
      minValue?: number;
      maxValue?: number;
      abnormalCount: number;
    }>;
  };
  recommendations: {
    active: number;
    recent: HealthRecommendation[];
  };
  appointments: {
    upcoming: number;
    nextAppointments: Appointment[];
  };
  preferences?: {
    widgets: {
      personalInfo: boolean;
      fitnessSummary: boolean;
      vitalsOverview: boolean;
      recommendations: boolean;
      appointments: boolean;
      progressCharts: boolean;
      alerts: boolean;
      socialFeed: boolean;
      achievements: boolean;
    };
    layout: 'grid' | 'list' | 'compact';
  };
  stats?: {
    points: number;
    level: number;
    currentStreak: number;
    longestStreak: number;
    totalActivities: number;
    totalVitalLogs: number;
    totalRecommendationsCompleted: number;
    weeklyStats: {
      activities: number;
      calories: number;
      vitalLogs: number;
    };
    monthlyStats: {
      activities: number;
      calories: number;
      vitalLogs: number;
    };
    badges: string[];
  };
  achievements?: Array<{
    _id: string;
    type: string;
    title: string;
    description: string;
    icon: string;
    points: number;
    unlockedAt: string;
  }>;
  newsFeed?: Array<{
    _id: string;
    title: string;
    content: string;
    type: string;
    imageUrl?: string;
    linkUrl?: string;
    priority: string;
    publishedAt: string;
  }>;
  alerts?: Array<{
    type: string;
    severity: string;
    title: string;
    message: string;
    vitalSignId?: string;
    vitalSignType?: string;
  }>;
  progress?: {
    fitness: {
      weekly: Array<{
        date: string;
        day: string;
        calories: number;
        duration: number;
        activities: number;
      }>;
      monthly: Array<{
        week: string;
        calories: number;
        duration: number;
        activities: number;
      }>;
    };
    vitals: {
      [key: string]: Array<{
        date: string;
        value: number;
        unit: string;
        isAbnormal: boolean;
      }>;
    };
  };
}

export interface Achievement {
  _id: string;
  type: string;
  title: string;
  description: string;
  icon: string;
  points: number;
  unlockedAt: string;
}

export interface NewsFeedItem {
  _id: string;
  title: string;
  content: string;
  type: string;
  imageUrl?: string;
  linkUrl?: string;
  priority: string;
  publishedAt: string;
}

