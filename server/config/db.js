const mongoose = require('mongoose');

let memoryServerInstance = null;

/**
 * Connects the Express server to MongoDB using MONGODB_URI.
 * If local MongoDB is not running on 127.0.0.1, falls back to mongodb-memory-server
 * in development. Automatically seeds sample books if the database has no books yet.
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bookbridge';
  let connected = false;

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    connected = true;
  } catch (error) {
    const isLocalFallbackAllowed =
      process.env.NODE_ENV !== 'production' &&
      (mongoUri.includes('127.0.0.1') || mongoUri.includes('localhost'));

    if (!isLocalFallbackAllowed) {
      console.error(`MongoDB Connection Error: ${error.message}`);
      process.exit(1);
    }

    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      console.log('Local MongoDB not detected — starting in-memory MongoDB for development...');
      memoryServerInstance = await MongoMemoryServer.create();
      const memUri = memoryServerInstance.getUri();
      const conn = await mongoose.connect(memUri);
      console.log(`In-Memory MongoDB Connected: ${conn.connection.host}`);
      connected = true;
    } catch (memError) {
      console.error(`Failed to start MongoDB fallback: ${memError.message}`);
      process.exit(1);
    }
  }

  if (connected) {
    try {
      const { seedInitialData } = require('../utils/seedData');
      await seedInitialData({ reset: false });
    } catch (seedError) {
      console.warn(`Auto-seed warning (non-fatal): ${seedError.message}`);
    }
  }
};

module.exports = connectDB;
