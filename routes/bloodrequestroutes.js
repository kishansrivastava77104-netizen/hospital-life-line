const express = require("express");
const router = express.Router();
const BloodRequest = require("../models/BloodRequest");

// GET all active requests with optional city filter
router.get("/", async (req, res) => {
  try {
    const filter = {};
    if (req.query.city && req.query.city !== "All Cities") {
      filter.city = req.query.city;
    }
    if (req.query.group) {
      filter.bloodGroup = req.query.group;
    }
    const requests = await BloodRequest.find(filter).sort({ createdAt: -1 });
    res.status(200).json(requests);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// POST new emergency blood request
router.post("/", async (req, res) => {
  try {
    const { patientName, bloodGroup, unitsNeeded, city, hospitalName, contactPhone, urgency } = req.body;
    if (!patientName || !bloodGroup || !unitsNeeded || !city || !contactPhone) {
      return res.status(400).json({ message: "Required blood request fields missing" });
    }

    const newReq = new BloodRequest({
      patientName,
      bloodGroup,
      unitsNeeded: Number(unitsNeeded) || 1,
      city,
      hospitalName: hospitalName || "Local Hospital",
      contactPhone,
      urgency: urgency || "Urgent",
      status: "Active"
    });

    const saved = await newReq.save();
    console.log(`🩸 [ADDED BLOOD REQUEST] Patient: ${saved.patientName} | Group: ${saved.bloodGroup} (${saved.unitsNeeded} units) @ ${saved.city}`);
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: "Invalid request data", error: error.message });
  }
});

// PUT mark as fulfilled
router.put("/:id/fulfill", async (req, res) => {
  try {
    const reqItem = await BloodRequest.findByIdAndUpdate(
      req.params.id,
      { status: "Fulfilled" },
      { new: true }
    );
    if (!reqItem) return res.status(404).json({ message: "Not found" });
    console.log(`✅ [FULFILLED BLOOD REQUEST] Patient: ${reqItem.patientName}`);
    res.status(200).json(reqItem);
  } catch (error) {
    res.status(500).json({ message: "Update failed", error: error.message });
  }
});

// DELETE blood request by ID
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await BloodRequest.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Blood request not found" });
    }
    console.log(`🗑️ [DELETED BLOOD REQUEST] Patient: ${deleted.patientName} (${deleted.bloodGroup})`);
    res.status(200).json({ message: "Blood request deleted successfully", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: "Delete failed", error: error.message });
  }
});

module.exports = router;
