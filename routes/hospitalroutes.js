const express = require("express");
const router = express.Router();
const Hospital = require("../models/Hospital");

// GET all hospitals or filter by city
router.get("/", async function (req, res) {
  try {
    const filter = {};
    if (req.query.city && req.query.city !== "All Cities" && req.query.city.trim() !== "") {
      filter.city = req.query.city.trim();
    }
    const hospitals = await Hospital.find(filter).sort({ name: 1 });
    res.status(200).json(hospitals);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// GET hospital by ID
router.get("/:id", async function (req, res) {
  try {
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }
    res.status(200).json(hospital);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Add new hospital
router.post("/", async function (req, res) {
  try {
    const newhospital = new Hospital(req.body);
    const savedhospital = await newhospital.save();
    console.log(`🏥 [ADDED HOSPITAL] ${savedhospital.name} (${savedhospital.city})`);
    res.status(201).json(savedhospital);
  } catch (error) {
    res.status(400).json({ message: "Invalid data", error: error.message });
  }
});

// Update beds
router.put("/:id/beds", async function (req, res) {
  try {
    const { bedtype, available } = req.body;
    if (!bedtype || available === undefined) {
      return res.status(400).json({ message: "Invalid bed data" });
    }
    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }
    if (!hospital.beds[bedtype]) {
      hospital.beds[bedtype] = { available: 0, total: 0 };
    }
    hospital.beds[bedtype].available = Number(available);
    await hospital.save();
    console.log(`🛏️ [UPDATED BEDS] ${hospital.name} -> ${bedtype}: ${available} available`);

    res.status(200).json(hospital);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Delete hospital
router.delete("/:id", async function (req, res) {
  try {
    const deleted = await Hospital.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Hospital not found" });
    }
    console.log(`🗑️ [DELETED HOSPITAL] ${deleted.name} (${deleted.city})`);
    res.status(200).json({ message: "Hospital deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
