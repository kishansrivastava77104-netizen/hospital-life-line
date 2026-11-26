const mongoose = require("mongoose");

const hospitalschema = new mongoose.Schema(
  {
    name: { 
      type: String, 
      required: true 
    },
    area: { 
      type: String, 
      required: true 
    },
    city: { 
      type: String, 
      required: true,
      index: true
    },
    phone: {
      type: String,
      default: "108"
    },
    lat: {
      type: Number,
      default: 0
    },
    lng: {
      type: Number,
      default: 0
    },
    beds: {
      General: {
        available: { type: Number, default: 0 },
        total: { type: Number, default: 0 }
      },
      ICU: {
        available: { type: Number, default: 0 },
        total: { type: Number, default: 0 }
      },
      Ventilator: {
        available: { type: Number, default: 0 },
        total: { type: Number, default: 0 }
      }
    }
  },
  { timestamps: true }
);

const Hospital = mongoose.model("Hospital", hospitalschema);
module.exports = Hospital;
