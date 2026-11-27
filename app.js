require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const mongoose = require("mongoose");
const connectDB = require("./db");

const hospitalr = require("./routes/hospitalroutes");
const bloodr = require("./routes/bloodroutes");
const bookingr = require("./routes/bookingroutes");
const bloodreqr = require("./routes/bloodrequestroutes");
const donorr = require("./routes/donorroutes");

const app = express();

app.set("trust proxy", 1);
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Health check route for Render
app.get("/api/health", async (req, res) => {
  try {
    const connection =
      mongoose.connection.readyState === 1
        ? mongoose.connection
        : await connectDB();

    res.status(200).json({
      status: "OK",
      timestamp: new Date(),
      version: "2.2.0-synced",
      database: connection.name || "hospitalmanagement",
      syncedWithAtlas: Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim()),
    });
  } catch (error) {
    console.error("Health check database connection error:", error.message);
    res.status(503).json({
      status: "ERROR",
      timestamp: new Date(),
      version: "2.2.0-synced",
      database: "disconnected",
    });
  }
});

// Ensure MongoDB is connected only if not already connected
app.use(async (req, res, next) => {
  if (mongoose.connection.readyState === 1) {
    return next();
  }

  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("Database connection middleware error:", err.message);
    res.status(503).json({
      message: "Database unavailable. Check the MongoDB connection settings and network access.",
    });
  }
});

// Mount modular API routes
app.use("/api/hospitals", hospitalr);
app.use("/api/blood", bloodr);
app.use("/api/bookings", bookingr);
app.use("/api/blood-requests", bloodreqr);
app.use("/api/donors", donorr);

// Fallback to index.html for root or any non-API route
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", async () => {
  console.log(`🚀 LifeLine Server running at http://localhost:${PORT} (Port: ${PORT})`);
  try {
    await connectDB();
  } catch (error) {
    console.error("Initial MongoDB connection failed:", error.message);
  }
});

module.exports = app;