require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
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

// Ensure MongoDB is connected before handling requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("Database connection middleware error:", err);
    next();
  }
});

// Mount modular API routes
app.use("/api/hospitals", hospitalr);
app.use("/api/blood", bloodr);
app.use("/api/bookings", bookingr);
app.use("/api/blood-requests", bloodreqr);
app.use("/api/donors", donorr);

// Health check route for Render
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    timestamp: new Date(),
    version: "2.2.0-synced",
    syncedWithAtlas: Boolean(process.env.MONGODB_URI)
  });
});

// Fallback to index.html for root or any non-API route
app.get("/{*splat}", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", async () => {
  console.log(`🚀 LifeLine Server running at http://localhost:${PORT} (Port: ${PORT})`);
  await connectDB();
});

module.exports = app;
