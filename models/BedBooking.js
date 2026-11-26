const mongoose = require("mongoose");

const bedBookingSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
      unique: true
    },
    patientName: {
      type: String,
      required: true
    },
    patientAge: {
      type: Number,
      default: 0
    },
    contactPhone: {
      type: String,
      required: true
    },
    hospitalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
      required: true
    },
    hospitalName: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    bedType: {
      type: String,
      enum: ["General", "ICU", "Ventilator"],
      required: true
    },
    status: {
      type: String,
      enum: ["Reserved", "Admitted", "Expired", "Cancelled"],
      default: "Reserved"
    },
    expiresAt: {
      type: Date,
      required: true
    }
  },
  { timestamps: true }
);

const BedBooking = mongoose.model("BedBooking", bedBookingSchema);
module.exports = BedBooking;