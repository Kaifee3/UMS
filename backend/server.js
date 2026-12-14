const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");

const connectDB = require("./config/db");

dotenv.config();

connectDB();

const app = express();


// ========================================
// MIDDLEWARE
// ========================================

app.use(
  cors({
    origin: true,
    credentials: true
  })
);

app.use(
  express.json({
    limit: "10mb"
  })
);

app.use(morgan("dev"));


// ========================================
// HEALTH CHECK
// ========================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Indira UMS API is running"
  });
});


// ========================================
// API ROUTES
// ========================================


// ========================================
// AUTH
// ========================================

app.use(
  "/api/auth",
  require("./routes/authRoutes")
);


// ========================================
// USERS
// ========================================

app.use(
  "/api/users",
  require("./routes/userRoutes")
);


// ========================================
// STUDENTS
// ========================================

app.use(
  "/api/students",
  require("./routes/studentRoutes")
);


// ========================================
// RESULTS
// ========================================

app.use(
  "/api/results",
  require("./routes/resultRoutes")
);


// ========================================
// DASHBOARD
// ========================================

app.use(
  "/api/dashboard",
  require("./routes/dashboardRoutes")
);


// ========================================
// ASSIGNMENTS
// ========================================

app.use(
  "/api/assignments",
  require("./routes/assignmentRoutes")
);


// ========================================
// FEES
// ========================================

app.use(
  "/api/fees",
  require("./routes/feeRoutes")
);


// ========================================
// READMISSION
// ========================================

app.use(
  "/api/readmission",
  require("./routes/readmissionRoutes")
);


// ========================================
// TIMETABLE
// IMPORTANT: BEFORE 404 HANDLER
// ========================================

app.use(
  "/api/timetable",
  require("./routes/timetableRoutes")
);


// ========================================
// FEEDBACK
// IMPORTANT: BEFORE 404 HANDLER
// ========================================

app.use(
  "/api/feedback",
  require("./routes/feedbackRoutes")
);


// ========================================
// NOTIFICATIONS
// IMPORTANT: BEFORE 404 HANDLER
// ========================================

app.use(
  "/api/notifications",
  require("./routes/notificationRoutes")
);


// ========================================
// 404 HANDLER
// MUST BE AFTER ALL API ROUTES
// ========================================

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});


// ========================================
// ERROR HANDLER
// ========================================

app.use((err, req, res, next) => {
  console.error(
    "SERVER ERROR:",
    err
  );

  res.status(
    err.status || 500
  ).json({
    success: false,
    message:
      err.message ||
      "Server error"
  });
});


// ========================================
// START SERVER
// ========================================

const PORT =
  process.env.PORT || 5001;

app.listen(
  PORT,
  () => {
    console.log(
      `Backend running on http://localhost:${PORT}`
    );
  }
);