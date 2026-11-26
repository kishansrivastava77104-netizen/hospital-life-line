const mongoose = require("mongoose");

const bloodStockSchema = new mongoose.Schema(
  {
    city: {
      type: String,
      required: true,
      index: true
    },
    group: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]
    },
    units: {
      type: Number,
      default: 0,
      min: 0
    }
  },
  { timestamps: true }
);

const BloodStock = mongoose.model("BloodStock", bloodStockSchema);
module.exports = BloodStock;
