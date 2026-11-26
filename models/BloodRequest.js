const mongoose = require("mongoose");

const bloodRequestSchema = new mongoose.Schema(
  {
    patientName: {
      type: String,
      required: true
    },
    bloodGroup: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]
    },
    unitsNeeded: {
      type: Number,
      required: true,
      min: 1
    },
    city: {
      type: String,
      required: true
    },
    hospitalName: {
      type: String,
      required: true
    },
    contactPhone: {
      type: String,
      required: true
    },
    urgency: {
      type: String,
      enum: ["Urgent", "Immediate (Within 2 Hours)", "Within 24 Hours"],
      default: "Urgent"
    },
    status: {
      type: String,
      enum: ["Active", "Fulfilled", "Cancelled"],
      default: "Active"
    }
  },
  { timestamps: true }
);

const BloodRequest = mongoose.model("BloodRequest", bloodRequestSchema);
module.exports = BloodRequest;