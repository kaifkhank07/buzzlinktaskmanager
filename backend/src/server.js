import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { configDotenv } from "dotenv";
import connectDB from "./config/db.js";

import roleRouter from "./routes/role.routes.js";
import userRouter from "./routes/user.routes.js";
import customerRouter from "./routes/customer.routes.js";
import clientRouter from "./routes/client.routes.js";
import projectRouter from "./routes/project.routes.js";
import taskRouter from "./routes/task.routes.js";
import taskCommentRouter from "./routes/taskcomment.routes.js";
import resourcesRouter from "./routes/resources.routes.js";
import resourcebookingRouter from "./routes/resourcesbooking.routes.js";
import credentialRouter from "./routes/credential.routes.js";
import credentialAccessRouter from "./routes/credentialaccess.routes.js";
import permissionRouter from "./routes/permission.routes.js";
import googleRouter from "./routes/google.routes.js";
// import { startGoogleTasksSyncCron } from "./jobs/syncGoogleTasks.js";
import cronRouter from "./routes/cron.routes.js";
import dashboardRouter from "./routes/dashboard.routes.js";

// App Config
const app = express();
configDotenv();
const PORT = process.env.PORT || 5000;

// Database
connectDB();

// Google Tasks sync cron initialization
// startGoogleTasksSyncCron();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// app.use(cors());
const allowedOrigins =
  process.env.CORS_ORIGINS?.split(",").map((origin) => origin.trim()) || [];
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      console.log("Incoming Origin:", origin);

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.log("Blocked by CORS:", origin);
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  })
);

// Health Check
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is running",
  });
});

// Routes
app.use("/api/role", roleRouter);
app.use("/api/user", userRouter);
app.use("/api/customer", customerRouter);
app.use("/api/client", clientRouter);
app.use("/api/project", projectRouter);
app.use("/api/task", taskRouter);
app.use("/api/task-comment", taskCommentRouter);
app.use("/api/resource", resourcesRouter);
app.use("/api/resource-booking", resourcebookingRouter);
app.use("/api/credential", credentialRouter);
app.use("/api/credential-access", credentialAccessRouter);

app.use("/api/permission", permissionRouter);
app.use("/api/google", googleRouter);
app.use("/api/cron", cronRouter);
app.use("/api/dashboard", dashboardRouter);


// 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Cannot ${req.method} ${req.originalUrl}`,
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

// Start Server
app.listen(PORT, () => {
  console.log("========================================");
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Health Check: http://localhost:${PORT}/api/health`);
  console.log("========================================");
});