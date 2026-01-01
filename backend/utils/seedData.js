const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Exam = require('../models/Exam');
const Badge = require('../models/Badge');

dotenv.config();

// Sample exams data
const exams = [
  {
    name: 'Karnataka Public Service Commission - KAS',
    shortCode: 'KPSC_KAS',
    description: 'State civil services examination conducted by KPSC',
    category: 'civil_services',
    conductingBody: 'Karnataka Public Service Commission',
    eligibility: {
      education: 'Bachelor\'s Degree',
      ageLimit: '21-35 years'
    },
    subjects: ['General Studies', 'Kannada', 'English', 'Optional Subject'],
    pattern: {
      prelims: 'Objective Type - 200 marks',
      mains: 'Descriptive - 600 marks',
      interview: 'Personality Test - 100 marks'
    }
  },
  {
    name: 'Food and Drugs Administration / Sales and Drugs Administration',
    shortCode: 'FDA_SDA',
    description: 'Inspector positions in FDA/SDA',
    category: 'technical',
    conductingBody: 'KPSC',
    eligibility: {
      education: 'B.Pharm / Pharmacy Degree',
      ageLimit: '21-35 years'
    },
    subjects: ['Pharmaceutical Sciences', 'General Knowledge', 'Kannada']
  },
  {
    name: 'Panchayat Development Officer',
    shortCode: 'PDO',
    description: 'Development officer at Gram Panchayat level',
    category: 'civil_services',
    conductingBody: 'KPSC',
    eligibility: {
      education: 'Degree in any discipline',
      ageLimit: '18-35 years'
    },
    subjects: ['General Studies', 'Rural Development', 'Kannada']
  },
  {
    name: 'Police Sub Inspector',
    shortCode: 'PSI',
    description: 'Police Sub Inspector recruitment',
    category: 'police',
    conductingBody: 'Karnataka State Police',
    eligibility: {
      education: 'Degree',
      ageLimit: '21-28 years'
    },
    subjects: ['General Knowledge', 'Kannada', 'English', 'Current Affairs']
  },
  {
    name: 'Police Constable',
    shortCode: 'PC',
    description: 'Police Constable recruitment',
    category: 'police',
    conductingBody: 'Karnataka State Police',
    eligibility: {
      education: 'SSLC/PUC',
      ageLimit: '18-25 years'
    },
    subjects: ['General Knowledge', 'Kannada', 'Physical Test']
  }
];

// Sample badges
const badges = [
  {
    name: '7 Day Streak',
    description: 'Active for 7 consecutive days',
    category: 'streak',
    criteria: 'Login and post for 7 days straight',
    points: 50
  },
  {
    name: '30 Day Warrior',
    description: 'Active for 30 consecutive days',
    category: 'streak',
    criteria: 'Login and post for 30 days straight',
    points: 200
  },
  {
    name: 'Top Contributor',
    description: 'Shared 50+ helpful posts',
    category: 'contributor',
    criteria: 'Create 50 posts with high engagement',
    points: 150
  },
  {
    name: 'Verified Mentor',
    description: 'Verified by admin as expert mentor',
    category: 'special',
    criteria: 'Admin verification',
    points: 500
  },
  {
    name: 'Quiz Champion',
    description: 'Scored top 10 in 5 quizzes',
    category: 'achievement',
    criteria: 'Rank in top 10 for 5 different quizzes',
    points: 300
  }
];

// Seed function
const seedDatabase = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Exam.deleteMany({});
    await Badge.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Insert exams
    const createdExams = await Exam.insertMany(exams);
    console.log(`✅ Created ${createdExams.length} exams`);

    // Insert badges
    const createdBadges = await Badge.insertMany(badges);
    console.log(`✅ Created ${createdBadges.length} badges`);

    // Create admin user
    const adminExists = await User.findOne({ email: 'admin@edlink.com' });
    if (!adminExists) {
      await User.create({
        name: 'EdLink Admin',
        email: 'admin@edlink.com',
        password: 'admin123',
        role: 'admin',
        bio: 'Platform administrator',
        isVerified: true
      });
      console.log('✅ Created admin user (email: admin@edlink.com, password: admin123)');
    }

    // Create sample student
    const studentExists = await User.findOne({ email: 'student@test.com' });
    if (!studentExists) {
      await User.create({
        name: 'Rajesh Kumar',
        email: 'student@test.com',
        password: 'student123',
        role: 'student',
        bio: 'KPSC KAS aspirant | 2nd attempt',
        examGoals: [createdExams[0]._id],
        location: {
          district: 'Bengaluru',
          state: 'Karnataka'
        },
        strengths: ['Current Affairs', 'History'],
        weaknesses: ['Economics', 'Geography']
      });
      console.log('✅ Created sample student (email: student@test.com, password: student123)');
    }

    console.log('🎉 Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();