import mongoose from 'mongoose';

const DB_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

/**
 * Connect to MongoDB using Mongoose with sensible timeouts.
 * @param {string} mongoUri
 */
export async function connectDB(mongoUri) {
  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not set');
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  return mongoose.connection;
}

/**
 * Return human-readable MongoDB connection state.
 */
export function getDatabaseState() {
  return DB_STATES[mongoose.connection.readyState] ?? 'unknown';
}

/**
 * Gracefully close the MongoDB connection.
 */
export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}
