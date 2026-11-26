const express = require("express");
const router = express.Router();
const Donor = require("../models/Donor");

// GET registered donors with optional city and group filter
router.get("/", async (req, res) => {
  try {
    const filter = { available: true };
    if (req.query.city && req.query.city !== "All Cities") {
      filter.city = req.query.city;
    }
    if (req.query.group) {
      filter.bloodGroup = req.query.group;
    }
    const donors = await Donor.find(filter).sort({ createdAt: -1 });
    res.status(200).json(donors);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// POST register as donor
router.post("/", async (req, res) => {
  try {
    const { name, bloodGroup, city, phone } = req.body;
    if (!name || !bloodGroup || !city || !phone) {
      return res.status(400).json({ message: "All donor fields are required" });
    }

    const donor = new Donor({
      name,
      bloodGroup,
      city,
      phone,
      available: true
    });

    const saved = await donor.save();
    console.log(`❤️ [ADDED DONOR] ${saved.name} (${saved.bloodGroup}) @ ${saved.city}`);
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: "Donor registration failed", error: error.message });
  }
});

// DELETE donor by ID
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Donor.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Donor not found" });
    }
    console.log(`🗑️ [DELETED DONOR] ${deleted.name} (${deleted.bloodGroup})`);
    res.status(200).json({ message: "Donor removed successfully", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: "Delete failed", error: error.message });
  }
});

module.exports = router;
