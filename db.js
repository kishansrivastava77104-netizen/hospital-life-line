require("dotenv").config();
const mongoose = require("mongoose");

let isConnected = false;

const connectDB = async () => {
  if (isConnected && mongoose.connection.readyState === 1) {
    return;
  }

  const isCloudURI = Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim() !== "");
  const mongoURI = isCloudURI
    ? process.env.MONGODB_URI.trim()
    : "mongodb://127.0.0.1:27017/hospitalmanagement";

  try {
    const db = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 10000,
    });
    isConnected = db.connections[0].readyState === 1;
    const dbName = db.connections[0].name;

    if (isCloudURI) {
      console.log(`✅ [DB SYNCED] Connected to MongoDB Atlas (Database: "${dbName}") — Localhost & Render share the same live data!`);
    } else {
      console.log(`⚠️ [LOCAL DB ONLY] Connected to Local MongoDB (${mongoURI}). To sync with Render, create a .env file with your MongoDB Atlas MONGODB_URI.`);
    }
  } catch (error) {
    console.error("❌ MongoDB connection error:", error.message);
  }
};

module.exports = connectDB;
