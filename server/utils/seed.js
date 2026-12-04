require('dotenv').config();
const connectDB = require('../config/db');
const { seedInitialData } = require('./seedData');

const seedDatabase = async () => {
  try {
    await connectDB();
    await seedInitialData({ reset: true });
    console.log('BookBridge database seeded successfully!');
    console.log('Admin account -> admin@bookbridge.org / password123');
    console.log('Donor account -> hamza@bookbridge.org / password123');
    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedDatabase();
