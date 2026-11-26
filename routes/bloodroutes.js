const express = require("express");
const router = express.Router();
const BloodStock = require("../models/BloodStock");

// GET /api/blood with optional city filter
router.get("/", async function (req, res) {
  try {
    const filter = {};
    if (req.query.city && req.query.city !== "All Cities" && req.query.city.trim() !== "") {
      filter.city = req.query.city.trim();
    }

    const stock = await BloodStock.find(filter);
    res.status(200).json(stock);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Update blood group unit count
router.put("/:id", async function (req, res) {
  try {
    const { units } = req.body;

    if (units === undefined || units < 0) {
      return res.status(400).json({ message: "Invalid units value" });
    }

    const updated = await BloodStock.findByIdAndUpdate(
      req.params.id,
      { units: Number(units) },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Blood stock record not found" });
    }

    res.status(200).json(updated);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

module.exports = router;
