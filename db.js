require("dotenv").config();
const mongoose = require("mongoose");

let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  const rawURI = process.env.MONGODB_URI ? process.env.MONGODB_URI.trim() : "";
  const isCloudURI = Boolean(rawURI);
  const mongoURI = isCloudURI
    ? rawURI
    : "mongodb://127.0.0.1:27017/hospitalmanagement";

  connectionPromise = mongoose
    .connect(mongoURI, {
      serverSelectionTimeoutMS: 15000,
    })
    .then((db) => {
      const conn = db.connection || mongoose.connection;
      const dbName = conn.name || "hospitalmanagement";

      if (isCloudURI) {
        console.log(
          `✅ [DB SYNCED] Connected to MongoDB Atlas (Database: "${dbName}") — Localhost & Render share the same live data!`
        );
      } else {
        console.log(
          `⚠️ [LOCAL DB ONLY] Connected to Local MongoDB (${mongoURI}). To sync with Render, set MONGODB_URI to MongoDB Atlas.`
        );
      }
      return conn;
    })
    .catch((err) => {
      connectionPromise = null;
      console.error("❌ MongoDB connection error:", err.message);
      throw err;
    });

  return connectionPromise;
};

module.exports = connectDB;