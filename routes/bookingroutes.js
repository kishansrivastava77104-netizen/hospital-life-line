const express = require("express");
const router = express.Router();
const BedBooking = require("../models/BedBooking");
const Hospital = require("../models/Hospital");

// Helper to auto-expire bookings past their 45 min window
async function checkExpiredBookings() {
  const now = new Date();
  const expired = await BedBooking.find({
    status: "Reserved",
    expiresAt: { $lt: now }
  });

  for (const b of expired) {
    b.status = "Expired";
    await b.save();

    const hosp = await Hospital.findById(b.hospitalId);
    if (hosp && hosp.beds && hosp.beds[b.bedType]) {
      hosp.beds[b.bedType].available += 1;
      await hosp.save();
    }
    console.log(`⏱️ [EXPIRED RESERVATION] Token ${b.token} (${b.patientName}) expired & bed released`);
  }
}

// POST create emergency 45-min bed reservation token
router.post("/", async (req, res) => {
  try {
    await checkExpiredBookings();

    const { patientName, patientAge, contactPhone, hospitalId, bedType } = req.body;

    if (!patientName || !contactPhone || !hospitalId || !bedType) {
      return res.status(400).json({ message: "All required patient & hospital details are needed" });
    }

    const hospital = await Hospital.findById(hospitalId);
    if (!hospital) {
      return res.status(404).json({ message: "Hospital not found" });
    }

    if (!hospital.beds[bedType] || hospital.beds[bedType].available <= 0) {
      return res.status(400).json({ message: `No ${bedType} beds currently available at this hospital` });
    }

    hospital.beds[bedType].available -= 1;
    await hospital.save();

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const token = `LL-BED-${randomDigits}`;
    const expiresAt = new Date(Date.now() + 45 * 60 * 1000);

    const booking = new BedBooking({
      token,
      patientName,
      patientAge: Number(patientAge) || 0,
      contactPhone,
      hospitalId: hospital._id,
      hospitalName: hospital.name,
      city: hospital.city,
      bedType,
      status: "Reserved",
      expiresAt
    });

    const saved = await booking.save();
    console.log(`✅ [RESERVED BED] Token: ${saved.token} | Patient: ${saved.patientName} | ${saved.bedType} @ ${saved.hospitalName} (${saved.city})`);

    res.status(201).json({
      success: true,
      token: saved.token,
      expiresAt: saved.expiresAt,
      booking: saved,
      message: `Emergency bed hold confirmed! Token valid for 45 minutes.`
    });
  } catch (error) {
    res.status(500).json({ message: "Booking failed", error: error.message });
  }
});

// GET all bookings
router.get("/", async (req, res) => {
  try {
    await checkExpiredBookings();

    const filter = {};
    if (req.query.token) {
      filter.token = req.query.token.toUpperCase().trim();
    }
    const bookings = await BedBooking.find(filter).sort({ createdAt: -1 }).limit(50);
    res.status(200).json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// DELETE / cancel bed reservation by ID and release bed if still Reserved
router.delete("/:id", async (req, res) => {
  try {
    const booking = await BedBooking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Bed reservation not found" });
    }

    if (booking.status === "Reserved") {
      const hosp = await Hospital.findById(booking.hospitalId);
      if (hosp && hosp.beds && hosp.beds[booking.bedType]) {
        const currentAvail = hosp.beds[booking.bedType].available || 0;
        const maxTotal = hosp.beds[booking.bedType].total || currentAvail + 1;
        hosp.beds[booking.bedType].available = Math.min(maxTotal, currentAvail + 1);
        await hosp.save();
      }
    }

    await BedBooking.findByIdAndDelete(req.params.id);
    console.log(`🗑️ [DELETED RESERVATION] Token: ${booking.token} | Patient: ${booking.patientName} (${booking.hospitalName})`);
    res.status(200).json({ message: "Bed reservation deleted and bed released", id: req.params.id });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete reservation", error: error.message });
  }
});

module.exports = router;
