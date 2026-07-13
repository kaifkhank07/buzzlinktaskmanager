import mongoose from 'mongoose';

// Keep a cached connection reference across serverless hot starts
let cachedConnection = null;

/**
 * Establishes a connection to MongoDB using Mongoose.
 */
export const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI is not defined in the environment variables.');
  }

  // If already connected, reuse existing connection
  if (mongoose.connection.readyState === 1) {
    console.log('MongoDB already connected.');
    return mongoose.connection;
  }

  // If connection is in progress, reuse the existing connection promise
  if (cachedConnection) {
    console.log('MongoDB connection in progress, reusing promise.');
    return cachedConnection;
  }

  try {
    console.log('Initiating new MongoDB connection...');
    cachedConnection = mongoose.connect(uri);
    
    const conn = await cachedConnection;
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    // Clear the cache on failure so next request can retry connection
    cachedConnection = null;
    throw error;
  }
};

// Monitor connection events
mongoose.connection.on('disconnected', () => {
  console.warn('Warning: MongoDB disconnected!');
});

mongoose.connection.on('error', (err) => {
  console.error(`MongoDB connection event error: ${err.message}`);
});
