import dotenv from 'dotenv';
// Load environment variables before any configuration or imports
dotenv.config();

import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { connectDB } from './config/db.js';

// Trigger database connection as early as possible on serverless cold starts
connectDB().catch(err => {
  console.error("Failed to connect to database on cold start:", err.message);
});

import roleRouter from './routes/role.routes.js';
import userRouter from './routes/user.routes.js';
import customerRouter from './routes/customer.routes.js';
import clientRouter from './routes/client.routes.js';
import projectRouter from './routes/project.routes.js';
import taskRouter from './routes/task.routes.js';
import taskCommentRouter from './routes/taskcomment.routes.js';
import resourcesRouter from './routes/resources.routes.js';
import resourcebookingRouter from './routes/resourcesbooking.routes.js';
import credentialRouter from './routes/credential.routes.js';
import credentialAccessRouter from './routes/credentialaccess.routes.js';

const app = express();

// Middleware to parse incoming JSON payloads
app.use(express.json());
app.use(cookieParser());

const allowedOrigins = process.env.CORS_ORIGINS.split(",");
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
  })
);

// A simple health check route
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Server is running smoothly',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development'
  });
});

// Mount role router
app.use('/api/role', roleRouter);
app.use('/api/user', userRouter);
app.use('/api/customer', customerRouter);
app.use('/api/client', clientRouter);
app.use('/api/project', projectRouter);
app.use('/api/task', taskRouter);
app.use('/api/task-comment', taskCommentRouter);
app.use('/api/resource', resourcesRouter);
app.use('/api/resource-booking', resourcebookingRouter);
app.use('/api/credential', credentialRouter);
app.use('/api/credential-access', credentialAccessRouter);

// Catch-all route for unmatched paths (404)
app.use((req, res, next) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err.stack || err);

  res.status(err.status || 500).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'Something went wrong on the server',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

export default app;
