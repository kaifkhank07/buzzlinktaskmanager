import dotenv from 'dotenv';
// Load environment variables before importing app/db to make sure config is available
dotenv.config();

import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = process.env.PORT || 5000;

// Start the server only after connecting to the database
const startServer = async () => {
  try {
    // Establish connection to MongoDB
    await connectDB();
    
    // Start HTTP listener
    app.listen(PORT, () => {
      console.log(`========================================`);
      console.log(` Server is running in ${process.env.NODE_ENV || 'development'} mode`);
      console.log(` Port: ${PORT}`);
      console.log(` Health check: http://localhost:${PORT}/api/health`);
      console.log(`========================================`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
