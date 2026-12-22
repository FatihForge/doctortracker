const mongoose = require('mongoose');
const env = require('./env');

/**
 * Connect to MongoDB using the configured connection string.
 * Skips connection in Phase 01 if MONGODB_URI is not yet configured.
 */
async function connectDB() {
  if (!env.mongodbUri) {
    console.warn('MONGODB_URI is not set. Skipping MongoDB connection.');
    return null;
  }

  const connection = await mongoose.connect(env.mongodbUri);
  console.log(`MongoDB connected: ${connection.connection.host}`);
  return connection;
}

module.exports = connectDB;
