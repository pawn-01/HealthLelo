require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const HealthcareProvider = require('../models/HealthcareProvider');

// Sample healthcare providers data
const providersData = [
  {
    name: 'Dr. Sarah Johnson',
    type: 'Doctor',
    specialty: 'Cardiology',
    email: 'dr.sarah.johnson@healthpluse.com',
    phone: '(555) 123-4567',
    address: {
      street: '123 Medical Center Drive',
      city: 'New York',
      state: 'NY',
      zipCode: '10001',
      country: 'USA'
    },
    isVerified: true,
    rating: 4.8,
    reviewCount: 125,
    website: 'https://www.example-doctor.com/sarah-johnson',
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      startTime: '09:00',
      endTime: '17:00'
    }
  },
  {
    name: 'Dr. Michael Chen',
    type: 'Doctor',
    specialty: 'Orthopedics',
    email: 'dr.michael.chen@healthpluse.com',
    phone: '(555) 234-5678',
    address: {
      street: '456 Health Parkway',
      city: 'Los Angeles',
      state: 'CA',
      zipCode: '90001',
      country: 'USA'
    },
    isVerified: true,
    rating: 4.7,
    reviewCount: 98,
    website: 'https://www.example-doctor.com/michael-chen',
    availability: {
      days: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
      startTime: '08:00',
      endTime: '16:00'
    }
  },
  {
    name: 'Dr. Emily Rodriguez',
    type: 'Doctor',
    specialty: 'Pediatrics',
    email: 'dr.emily.rodriguez@healthpluse.com',
    phone: '(555) 345-6789',
    address: {
      street: '789 Children\'s Hospital Ave',
      city: 'Chicago',
      state: 'IL',
      zipCode: '60601',
      country: 'USA'
    },
    isVerified: true,
    rating: 4.9,
    reviewCount: 156,
    website: 'https://www.example-doctor.com/emily-rodriguez',
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      startTime: '09:00',
      endTime: '17:00'
    }
  },
  {
    name: 'Dr. James Wilson',
    type: 'Doctor',
    specialty: 'Internal Medicine',
    email: 'dr.james.wilson@healthpluse.com',
    phone: '(555) 456-7890',
    address: {
      street: '321 Primary Care Blvd',
      city: 'Houston',
      state: 'TX',
      zipCode: '77001',
      country: 'USA'
    },
    isVerified: true,
    rating: 4.6,
    reviewCount: 87,
    website: 'https://www.example-doctor.com/james-wilson',
    availability: {
      days: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      startTime: '10:00',
      endTime: '18:00'
    }
  },
  {
    name: 'Dr. Lisa Anderson',
    type: 'Doctor',
    specialty: 'Dermatology',
    email: 'dr.lisa.anderson@healthpluse.com',
    phone: '(555) 567-8901',
    address: {
      street: '654 Skin Care Lane',
      city: 'Miami',
      state: 'FL',
      zipCode: '33101',
      country: 'USA'
    },
    isVerified: true,
    rating: 4.8,
    reviewCount: 112,
    website: 'https://www.example-doctor.com/lisa-anderson',
    availability: {
      days: ['Monday', 'Tuesday', 'Thursday', 'Friday'],
      startTime: '09:00',
      endTime: '17:00'
    }
  },
  {
    name: 'Dr. Robert Martinez',
    type: 'Doctor',
    specialty: 'Neurology',
    email: 'dr.robert.martinez@healthpluse.com',
    phone: '(555) 678-9012',
    address: {
      street: '987 Brain Health Center',
      city: 'Boston',
      state: 'MA',
      zipCode: '02101',
      country: 'USA'
    },
    isVerified: true,
    rating: 4.7,
    reviewCount: 76,
    website: 'https://www.example-doctor.com/robert-martinez',
    availability: {
      days: ['Monday', 'Wednesday', 'Thursday', 'Friday'],
      startTime: '08:00',
      endTime: '16:00'
    }
  },
  {
    name: 'Dr. Amanda Thompson',
    type: 'Doctor',
    specialty: 'Endocrinology',
    email: 'dr.amanda.thompson@healthpluse.com',
    phone: '(555) 789-0123',
    address: {
      street: '147 Hormone Health Way',
      city: 'Seattle',
      state: 'WA',
      zipCode: '98101',
      country: 'USA'
    },
    isVerified: true,
    rating: 4.9,
    reviewCount: 94,
    website: 'https://www.example-doctor.com/amanda-thompson',
    availability: {
      days: ['Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      startTime: '09:00',
      endTime: '17:00'
    }
  },
  {
    name: 'Dr. David Lee',
    type: 'Doctor',
    specialty: 'Gastroenterology',
    email: 'dr.david.lee@healthpluse.com',
    phone: '(555) 890-1234',
    address: {
      street: '258 Digestive Health St',
      city: 'Philadelphia',
      state: 'PA',
      zipCode: '19101',
      country: 'USA'
    },
    isVerified: true,
    rating: 4.6,
    reviewCount: 103,
    website: 'https://www.example-doctor.com/david-lee',
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Friday'],
      startTime: '09:00',
      endTime: '17:00'
    }
  },
  {
    name: 'City General Hospital',
    type: 'Hospital',
    specialty: 'General Medicine',
    email: 'contact@citygeneralhospital.com',
    phone: '(555) 901-2345',
    address: {
      street: '1000 Hospital Drive',
      city: 'San Francisco',
      state: 'CA',
      zipCode: '94101',
      country: 'USA'
    },
    isVerified: true,
    rating: 4.8,
    reviewCount: 234,
    website: 'https://www.citygeneralhospital.com',
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      startTime: '00:00',
      endTime: '23:59'
    }
  },
  {
    name: 'Wellness Care Clinic',
    type: 'Clinic',
    specialty: 'Family Medicine',
    email: 'info@wellnesscareclinic.com',
    phone: '(555) 012-3456',
    address: {
      street: '753 Wellness Boulevard',
      city: 'Denver',
      state: 'CO',
      zipCode: '80201',
      country: 'USA'
    },
    isVerified: true,
    rating: 4.7,
    reviewCount: 68,
    website: 'https://www.wellnesscareclinic.com',
    availability: {
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      startTime: '08:00',
      endTime: '18:00'
    }
  }
];

const seedProviders = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing providers (optional - comment out if you want to keep existing)
    // await HealthcareProvider.deleteMany({});
    // console.log('Cleared existing providers');

    let created = 0;
    let skipped = 0;

    // Insert providers
    for (const providerData of providersData) {
      // Check if provider with same email already exists
      const existing = await HealthcareProvider.findOne({ email: providerData.email });

      if (!existing) {
        await HealthcareProvider.create(providerData);
        created++;
        console.log(`✓ Created: ${providerData.name}`);
      } else {
        skipped++;
        console.log(`- Already exists: ${providerData.name}`);
      }
    }

    console.log(`\n✅ Seeding complete!`);
    console.log(`   Created: ${created} providers`);
    console.log(`   Skipped: ${skipped} providers`);
    console.log(`\nTotal providers: ${providersData.length}`);
    console.log(`   - Doctors: 8`);
    console.log(`   - Hospitals: 1`);
    console.log(`   - Clinics: 1`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding providers:', error);
    process.exit(1);
  }
};

// Run the seed function
seedProviders();

