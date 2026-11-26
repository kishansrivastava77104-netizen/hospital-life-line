let hospitals = [];
let bloodStock = [];
let bloodRequests = [];
let donors = [];
let bookings = [];
let allHospitalsForAdmin = [];
let isAdminLoggedIn = false;
let userCoords = null;
const ADMIN_PASSWORD = "admin123";

function escapeHtml(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Theme Switcher (Dark / Light)
function initTheme() {
  const saved = localStorage.getItem("lifeline_theme") || "dark";
  applyTheme(saved);
}

function applyTheme(mode) {
  const isLight = mode === "light";
  document.body.classList.toggle("light-theme", isLight);
  localStorage.setItem("lifeline_theme", mode);
  const btn = document.getElementById("themeToggleBtn");
  if (btn) {
    btn.innerHTML = isLight ? "🌙 Dark Mode" : "☀️ Light Mode";
  }
}

document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
  const currentlyLight = document.body.classList.contains("light-theme");
  applyTheme(currentlyLight ? "dark" : "light");
});

// 1. Live Geolocation Detection
function initGeolocation() {
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        userCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        const statusEl = document.getElementById("locStatus");
        if (statusEl) statusEl.textContent = "GPS Active 📍";
        computeHospitalDistances();
        showHospitals();
      },
      (err) => {
        console.log("GPS Access denied or unavailable:", err.message);
        const statusEl = document.getElementById("locStatus");
        if (statusEl) statusEl.textContent = "GPS Offline";
      },
      { timeout: 8000 }
    );
  }
}

// Haversine formula
function getDistanceKm(lat1, lon1, lat2, lon2) {
  if (!lat1 || !lon1 || !lat2 || !lon2) return null;
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function computeHospitalDistances() {
  if (!userCoords) return;
  hospitals.forEach((h) => {
    if (h.lat && h.lng) {
      h.distanceKm = getDistanceKm(userCoords.lat, userCoords.lng, h.lat, h.lng);
    } else {
      h.distanceKm = null;
    }
  });
}

// 2. Fetch Data
async function loadHospitals() {
  try {
    const selectedcity = document.getElementById("citySelect").value;
    let url = "/api/hospitals";
    if (selectedcity && selectedcity !== "All Cities") {
      url += "?city=" + encodeURIComponent(selectedcity);
    }

    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to load hospitals: " + res.status);
    hospitals = await res.json();
    computeHospitalDistances();
    showHospitals();
  } catch (error) {
    console.error("loadHospitals Error:", error);
    document.getElementById("hospitalGrid").innerHTML =
      `<p class="card-meta-text" style="grid-column: 1/-1; padding: 24px; text-align: center;">Unable to load hospitals. Check if backend is running.</p>`;
  }
}

async function loadBookings() {
  try {
    const res = await fetch("/api/bookings");
    if (res.ok) {
      bookings = await res.json();
      showBookings();
    }
  } catch (e) {
    console.error("Bookings load error:", e);
  }
}

async function loadBloodStock() {
  try {
    const selectedcity = document.getElementById("citySelect").value;
    let url = "/api/blood";
    if (selectedcity && selectedcity !== "All Cities") {
      url += "?city=" + encodeURIComponent(selectedcity);
    }

    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to load blood: " + res.status);
    bloodStock = await res.json();
    showBloodStock();
  } catch (error) {
    console.error("loadBloodStock Error:", error);
    document.getElementById("bloodBoard").innerHTML =
      `<p class="card-meta-text" style="grid-column: 1/-1; text-align: center;">Unable to load blood stock.</p>`;
  }
}

async function loadBloodRequests() {
  try {
    const selectedcity = document.getElementById("citySelect").value;
    let url = "/api/blood-requests";
    if (selectedcity && selectedcity !== "All Cities") {
      url += "?city=" + encodeURIComponent(selectedcity);
    }

    const res = await fetch(url);
    if (res.ok) {
      bloodRequests = await res.json();
      showBloodRequests();
    }
  } catch (e) {
    console.error("Blood requests error:", e);
  }
}

async function loadDonors() {
  try {
    const selectedcity = document.getElementById("citySelect").value;
    let url = "/api/donors";
    if (selectedcity && selectedcity !== "All Cities") {
      url += "?city=" + encodeURIComponent(selectedcity);
    }

    const res = await fetch(url);
    if (res.ok) {
      donors = await res.json();
      showDonors();
    }
  } catch (e) {
    console.error("Donors error:", e);
  }
}

async function loadAllHospitalsForAdmin() {
  try {
    const res = await fetch("/api/hospitals");
    if (res.ok) {
      allHospitalsForAdmin = await res.json();
      fillHospitalPicker();
    }
  } catch (e) {
    console.error("Admin hospitals load error:", e);
  }
}

// 3. Render Views
function showHospitals() {
  const container = document.getElementById("hospitalGrid");
  const countTag = document.getElementById("hospCount");
  const searchText = (document.getElementById("searchInput").value || "").toLowerCase().trim();
  const selectedBedType = document.getElementById("bedselect").value;

  let filtered = [...hospitals];

  if (searchText) {
    filtered = filtered.filter(
      (h) =>
        (h.name && h.name.toLowerCase().includes(searchText)) ||
        (h.area && h.area.toLowerCase().includes(searchText)) ||
        (h.city && h.city.toLowerCase().includes(searchText))
    );
  }

  if (selectedBedType) {
    filtered = filtered.filter(
      (h) => h.beds && h.beds[selectedBedType] && h.beds[selectedBedType].available > 0
    );
  }

  if (countTag) {
    countTag.textContent = `${filtered.length} hospitals found`;
  }

  if (filtered.length === 0) {
    container.innerHTML = `<p class="card-meta-text" style="grid-column: 1/-1; padding: 24px; text-align: center;">No hospitals found matching your filter criteria.</p>`;
    return;
  }

  let html = "";
  filtered.forEach((h) => {
    const gen = (h.beds && h.beds.General) || { available: 0, total: 0 };
    const icu = (h.beds && h.beds.ICU) || { available: 0, total: 0 };
    const vent = (h.beds && h.beds.Ventilator) || { available: 0, total: 0 };

    const distBadge =
      h.distanceKm !== null && h.distanceKm !== undefined
        ? `<div class="hcard-dist">📍 ${h.distanceKm} km away</div>`
        : "";

    const rawPhone = h.phone || "108";
    const cleanPhone = rawPhone.replace(/[^0-9+]/g, "");
    const mapsLink = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
      h.name + ", " + h.area + ", " + h.city
    )}`;

    const deleteBtn = isAdminLoggedIn
      ? `<button class="btn-delete-soft" onclick="deleteHospital('${h._id}')">🗑️ Delete</button>`
      : "";

    html += `
      <div class="hcard">
        <div>
          <div class="hcard-top">
            <h3 class="hcard-name">${escapeHtml(h.name)}</h3>
            ${deleteBtn}
          </div>
          <p class="hcard-meta">📍 ${escapeHtml(h.area)} — <strong>${escapeHtml(h.city)}</strong></p>
          ${distBadge}

          <div class="bed-summary-grid">
            <div class="bed-item">
              <span class="bed-item-title">General</span>
              <div class="bed-item-val ${gen.available > 0 ? "text-ok" : "text-crit"}">${gen.available}/${gen.total}</div>
            </div>
            <div class="bed-item">
              <span class="bed-item-title">ICU</span>
              <div class="bed-item-val ${icu.available > 0 ? "text-ok" : "text-crit"}">${icu.available}/${icu.total}</div>
            </div>
            <div class="bed-item">
              <span class="bed-item-title">Ventilator</span>
              <div class="bed-item-val ${vent.available > 0 ? "text-ok" : "text-crit"}">${vent.available}/${vent.total}</div>
            </div>
          </div>
        </div>

        <div class="hcard-actions">
          <button class="btn btn-primary btn-action" onclick="openBookingModal('${h._id}', '${encodeURIComponent(h.name)}', '${encodeURIComponent(h.city)}')">
            🛏️ Reserve Bed
          </button>
          <a href="${mapsLink}" target="_blank" rel="noopener" class="btn btn-secondary btn-action">
            🗺️ Directions
          </a>
          <a href="tel:${cleanPhone}" onclick="handleCall(event, '${cleanPhone}')" class="btn btn-secondary btn-action" style="flex:0.85;">
            📞 Dial ${cleanPhone}
          </a>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function showBookings() {
  const container = document.getElementById("bookingsGrid");
  const countTag = document.getElementById("bookingCount");
  if (!container) return;

  const selectedCity = document.getElementById("citySelect")?.value;
  let list = [...bookings];
  if (selectedCity && selectedCity !== "All Cities") {
    list = list.filter((b) => b.city === selectedCity);
  }

  if (countTag) {
    countTag.textContent = `${list.length} reservations`;
  }

  if (list.length === 0) {
    container.innerHTML = `<p class="card-meta-text" style="grid-column: 1/-1;">No reserved beds right now. Click "Reserve Bed" on any hospital card to create a 45-minute hold.</p>`;
    return;
  }

  let html = "";
  list.forEach((b) => {
    const statusLower = (b.status || "Reserved").toLowerCase();
    const badgeClass = statusLower === "reserved" ? "reserved" : "expired";
    const expiryText = b.expiresAt
      ? new Date(b.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : "45m";

    html += `
      <div class="booking-card">
        <div class="booking-card-top">
          <span class="booking-token-pill">${escapeHtml(b.token)}</span>
          <span class="booking-status-badge ${badgeClass}">${escapeHtml(b.status || "Reserved")}</span>
        </div>
        <div class="booking-patient-title">
          👤 ${escapeHtml(b.patientName)}${b.patientAge ? ` (${b.patientAge} yrs)` : ""}
        </div>
        <div class="booking-detail-line">
          🏥 <strong>${escapeHtml(b.hospitalName)}</strong> (${escapeHtml(b.city)})
        </div>
        <div class="booking-detail-line">
          🛏️ <strong>${escapeHtml(b.bedType)}</strong> Bed &bull; 📞 ${escapeHtml(b.contactPhone)}
        </div>
        <div class="booking-card-footer">
          <span class="booking-detail-line">⏱️ Hold until: <strong>${expiryText}</strong></span>
          <button class="btn-delete-soft" onclick="deleteBooking('${b._id}')">
            🗑️ Delete
          </button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function showBloodStock() {
  const container = document.getElementById("bloodBoard");
  const unitsCount = document.getElementById("unitsCount");
  const selectedGroup = document.getElementById("bloodselect").value;

  let filtered = [...bloodStock];
  if (selectedGroup) {
    filtered = filtered.filter((item) => item.group === selectedGroup);
  }

  const total = filtered.reduce((acc, c) => acc + (c.units || 0), 0);
  if (unitsCount) unitsCount.textContent = `${total} units available`;

  if (filtered.length === 0) {
    container.innerHTML = `<p class="card-meta-text" style="grid-column: 1/-1; text-align: center;">No blood stock records found for this selection.</p>`;
    return;
  }

  let html = "";
  filtered.forEach((item) => {
    let statusClass = "ok";
    let statusText = "Adequate";
    if (item.units === 0) {
      statusClass = "crit";
      statusText = "Critical (0)";
    } else if (item.units < 10) {
      statusClass = "low";
      statusText = "Low Stock";
    }

    html += `
      <div class="vial ${statusClass}">
        <div class="vial-group">${escapeHtml(item.group)}</div>
        <div class="vial-units"><strong>${item.units}</strong> Units</div>
        <div class="vial-status">${statusText}</div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function showBloodRequests() {
  const container = document.getElementById("requestsGrid");
  const countTag = document.getElementById("reqCount");
  if (!container) return;

  if (countTag) countTag.textContent = `${bloodRequests.length} active requests`;

  if (bloodRequests.length === 0) {
    container.innerHTML = `<p class="card-meta-text" style="grid-column:1/-1;">No pending emergency blood requests right now.</p>`;
    return;
  }

  let html = "";
  bloodRequests.forEach((r) => {
    const cleanPhone = (r.contactPhone || "").replace(/[^0-9+]/g, "");
    html += `
      <div class="req-card">
        <div>
          <div class="req-header">
            <strong style="color: var(--accent-green); font-size: 18px;">${escapeHtml(r.bloodGroup)}</strong>
            <span class="req-badge">${escapeHtml(r.urgency || "Urgent")}</span>
          </div>
          <div style="font-weight: 600; font-size: 15px; margin: 6px 0 4px; color: var(--text-bright);">
            Patient: ${escapeHtml(r.patientName)}
          </div>
          <div class="card-meta-text">
            🏥 ${escapeHtml(r.hospitalName)}, ${escapeHtml(r.city)} &bull; Needs <strong>${r.unitsNeeded} unit(s)</strong>
          </div>
        </div>
        <div class="card-actions-row">
          <a href="tel:${cleanPhone}" onclick="handleCall(event, '${cleanPhone}')" class="btn btn-secondary btn-action" style="flex: 1;">
            📞 Dial (${cleanPhone})
          </a>
          <button class="btn-delete-soft" onclick="deleteBloodRequest('${r._id}')" title="Delete blood request">
            🗑️ Delete
          </button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

function showDonors() {
  const container = document.getElementById("donorsGrid");
  const countTag = document.getElementById("donorCount");
  if (!container) return;

  if (countTag) countTag.textContent = `${donors.length} verified donors`;

  if (donors.length === 0) {
    container.innerHTML = `<p class="card-meta-text" style="grid-column:1/-1;">No volunteer donors listed for this filter.</p>`;
    return;
  }

  let html = "";
  donors.forEach((d) => {
    const cleanPhone = (d.phone || "").replace(/[^0-9+]/g, "");
    html += `
      <div class="donor-card">
        <div>
          <div class="donor-header">
            <strong style="color: var(--text-bright); font-size: 15px;">${escapeHtml(d.name)}</strong>
            <span style="font-family:'JetBrains Mono'; font-weight:700; color:var(--accent-blue); background:rgba(56,189,248,0.15); padding:2px 8px; border-radius:10px;">
              ${escapeHtml(d.bloodGroup)}
            </span>
          </div>
          <div class="card-meta-text" style="margin-top: 6px;">
            📍 City: ${escapeHtml(d.city)} &bull; <span style="color:var(--accent-green); font-weight: 600;">Ready to Donate</span>
          </div>
        </div>
        <div class="card-actions-row">
          <a href="tel:${cleanPhone}" onclick="handleCall(event, '${cleanPhone}')" class="btn btn-primary btn-action" style="flex: 1;">
            📞 Dial Donor (${cleanPhone})
          </a>
          <button class="btn-delete-soft" onclick="deleteDonor('${d._id}')" title="Remove volunteer donor">
            🗑️ Delete
          </button>
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

// Delete Handlers for Reservations, Blood Requests & Donors
window.deleteBooking = async function (id) {
  if (!confirm("Delete this bed reservation?")) return;
  try {
    const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete reservation");
    await Promise.all([loadBookings(), loadHospitals()]);
  } catch (err) {
    alert("Error: " + err.message);
  }
};

window.deleteBloodRequest = async function (id) {
  if (!confirm("Delete this emergency blood request?")) return;
  try {
    const res = await fetch(`/api/blood-requests/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete blood request");
    await loadBloodRequests();
  } catch (err) {
    alert("Error: " + err.message);
  }
};

window.deleteDonor = async function (id) {
  if (!confirm("Remove this volunteer blood donor?")) return;
  try {
    const res = await fetch(`/api/donors/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Failed to delete donor");
    await loadDonors();
  } catch (err) {
    alert("Error: " + err.message);
  }
};

// 4. Emergency Bed Booking Modal Logic
let currentBookingHospital = null;

window.openBookingModal = function (id, encodedName, encodedCity) {
  const name = decodeURIComponent(encodedName);
  const city = decodeURIComponent(encodedCity);
  currentBookingHospital = { id, name, city };

  const detailsEl = document.getElementById("bookingHospitalDetails");
  if (detailsEl) {
    detailsEl.textContent = `Reserving at: ${name} (${city})`;
  }

  const resultEl = document.getElementById("bookingResult");
  const formEl = document.getElementById("bedBookingForm");
  if (resultEl) resultEl.classList.add("hidden");
  if (formEl) formEl.reset();

  document.getElementById("bookingModal").classList.add("open");
};

const bedBookingForm = document.getElementById("bedBookingForm");
if (bedBookingForm) {
  bedBookingForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentBookingHospital) return;

    const patientName = document.getElementById("bookPatientName").value.trim();
    const patientAge = document.getElementById("bookPatientAge").value;
    const contactPhone = document.getElementById("bookContactPhone").value.trim();
    const bedType = document.getElementById("bookBedType").value;

    const btn = document.getElementById("confirmBookingBtn");
    btn.disabled = true;
    btn.textContent = "Processing...";

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hospitalId: currentBookingHospital.id,
          patientName,
          patientAge,
          contactPhone,
          bedType,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Booking failed");

      const resultEl = document.getElementById("bookingResult");
      resultEl.innerHTML = `
        <div style="font-size: 16px; font-weight: 700; color: var(--accent-green);">Emergency Bed Hold Confirmed!</div>
        <div class="token-big">${escapeHtml(data.token)}</div>
        <p style="font-size: 13px; color: var(--text-bright); margin: 4px 0;">
          <strong>${escapeHtml(patientName)}</strong> &bull; ${escapeHtml(bedType)} Bed at ${escapeHtml(currentBookingHospital.name)}
        </p>
        <p style="font-size: 12px; color: var(--accent-amber);">
          Valid for 45 minutes (Held until ${new Date(data.expiresAt).toLocaleTimeString()}).
        </p>
      `;
      resultEl.classList.remove("hidden");
      await Promise.all([loadHospitals(), loadBookings()]);
    } catch (err) {
      alert("Reservation Failed: " + err.message);
    } finally {
      btn.disabled = false;
      btn.textContent = "Generate Hold Token";
    }
  });
}

const closeBooking = document.getElementById("closeBooking");
if (closeBooking) {
  closeBooking.addEventListener("click", () => {
    document.getElementById("bookingModal").classList.remove("open");
  });
}

// 5. Blood Request Modal Logic
const bloodReqForm = document.getElementById("bloodReqForm");
if (bloodReqForm) {
  bloodReqForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const patientName = document.getElementById("reqPatientName").value.trim();
    const bloodGroup = document.getElementById("reqBloodGroup").value;
    const unitsNeeded = document.getElementById("reqUnitsNeeded").value;
    const city = document.getElementById("reqCity").value.trim();
    const hospitalName = document.getElementById("reqHospital").value.trim();
    const contactPhone = document.getElementById("reqPhone").value.trim();
    const urgency = document.getElementById("reqUrgency").value;

    try {
      const res = await fetch("/api/blood-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientName, bloodGroup, unitsNeeded, city, hospitalName, contactPhone, urgency }),
      });
      if (!res.ok) throw new Error("Failed to post blood request");

      alert("Blood request posted! Nearby donors and attendants will see it.");
      bloodReqForm.reset();
      document.getElementById("bloodReqModal").classList.remove("open");
      loadBloodRequests();
    } catch (err) {
      alert("Error: " + err.message);
    }
  });
}

document.getElementById("openReqModalBtn")?.addEventListener("click", () => {
  document.getElementById("bloodReqModal").classList.add("open");
});
document.getElementById("requestBloodHeaderBtn")?.addEventListener("click", () => {
  document.getElementById("bloodReqModal").classList.add("open");
});
document.getElementById("closeBloodReq")?.addEventListener("click", () => {
  document.getElementById("bloodReqModal").classList.remove("open");
});

// 6. Donor Registration Logic
const donorForm = document.getElementById("donorForm");
if (donorForm) {
  donorForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = document.getElementById("donorName").value.trim();
    const bloodGroup = document.getElementById("donorBloodGroup").value;
    const city = document.getElementById("donorCity").value.trim();
    const phone = document.getElementById("donorPhone").value.trim();

    try {
      const res = await fetch("/api/donors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, bloodGroup, city, phone }),
      });
      if (!res.ok) throw new Error("Failed to register donor");

      alert("Thank you! You are now registered as a life-saving voluntary donor.");
      donorForm.reset();
      document.getElementById("donorModal").classList.remove("open");
      loadDonors();
    } catch (err) {
      alert("Error: " + err.message);
    }
  });
}

document.getElementById("openDonorModalBtn")?.addEventListener("click", () => {
  document.getElementById("donorModal").classList.add("open");
});
document.getElementById("donorHeaderBtn")?.addEventListener("click", () => {
  document.getElementById("donorModal").classList.add("open");
});
document.getElementById("closeDonorModal")?.addEventListener("click", () => {
  document.getElementById("donorModal").classList.remove("open");
});

// 7. Search & Listeners
document.getElementById("citySelect")?.addEventListener("change", () => {
  loadHospitals();
  loadBookings();
  loadBloodStock();
  loadBloodRequests();
  loadDonors();
});

document.getElementById("searchInput")?.addEventListener("input", showHospitals);
document.getElementById("searchbtn")?.addEventListener("click", showHospitals);
document.getElementById("bedselect")?.addEventListener("change", showHospitals);
document.getElementById("bloodselect")?.addEventListener("change", showBloodStock);

document.getElementById("geoSortBtn")?.addEventListener("click", () => {
  if (!userCoords) {
    alert("Please allow location access to sort by proximity.");
    initGeolocation();
    return;
  }
  hospitals.sort((a, b) => (a.distanceKm || 99999) - (b.distanceKm || 99999));
  showHospitals();
});

// 8. Emergency SOS Modal & 108 / 112 Call Dispatch
document.getElementById("sosBtn")?.addEventListener("click", () => {
  const fb = document.getElementById("sosFeedback");
  if (fb) {
    fb.classList.add("hidden");
    fb.textContent = "";
  }
  document.getElementById("sosModal").classList.add("open");
});
document.getElementById("closeSos")?.addEventListener("click", () => {
  document.getElementById("sosModal").classList.remove("open");
});

window.triggerEmergencyCall = function (event, number, label) {
  const isMobile = /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(number).catch(() => {});
  }
  const fb = document.getElementById("sosFeedback");
  if (fb) {
    fb.classList.remove("hidden");
    fb.innerHTML = `🚨 <strong>${escapeHtml(label)} (${number})</strong> ready! ${
      isMobile ? "Opening phone dialer..." : "Number <strong>" + number + "</strong> copied to clipboard — dial from your phone or softphone."
    }`;
  }
  if (!isMobile) {
    event.preventDefault();
  }
};

// 9. Admin Portal
document.getElementById("adminBtn")?.addEventListener("click", () => {
  document.getElementById("adminModal").classList.add("open");
});
document.getElementById("closeAdmin")?.addEventListener("click", () => {
  document.getElementById("adminModal").classList.remove("open");
});

document.getElementById("loginBtn")?.addEventListener("click", () => {
  const pwd = document.getElementById("adminPassword").value;
  if (pwd === ADMIN_PASSWORD) {
    isAdminLoggedIn = true;
    document.getElementById("loginSection").style.display = "none";
    document.getElementById("adminPortal").classList.remove("hidden");
    loadAllHospitalsForAdmin();
    showHospitals();
  } else {
    document.getElementById("loginError").style.display = "block";
  }
});

document.getElementById("tabUpdateBeds")?.addEventListener("click", () => {
  document.getElementById("tabUpdateBeds").classList.add("active");
  document.getElementById("tabAddHosp").classList.remove("active");
  document.getElementById("tabContentUpdate").classList.remove("hidden");
  document.getElementById("tabContentAdd").classList.add("hidden");
});

document.getElementById("tabAddHosp")?.addEventListener("click", () => {
  document.getElementById("tabAddHosp").classList.add("active");
  document.getElementById("tabUpdateBeds").classList.remove("active");
  document.getElementById("tabContentAdd").classList.remove("hidden");
  document.getElementById("tabContentUpdate").classList.add("hidden");
});

function fillHospitalPicker() {
  const picker = document.getElementById("hospitalPicker");
  if (!picker) return;
  picker.innerHTML = allHospitalsForAdmin
    .map((h) => `<option value="${h._id}">${escapeHtml(h.name)} (${escapeHtml(h.city)})</option>`)
    .join("");
}

document.getElementById("updateBedBtn")?.addEventListener("click", async () => {
  const selectedId = document.getElementById("hospitalPicker").value;
  const bedtype = document.getElementById("bedTypePicker").value;
  const newCount = document.getElementById("newBedCount").value;

  if (newCount === "" || isNaN(newCount) || Number(newCount) < 0) {
    alert("Please enter a valid bed number.");
    return;
  }

  try {
    const res = await fetch(`/api/hospitals/${selectedId}/beds`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bedtype, available: Number(newCount) }),
    });
    if (!res.ok) throw new Error("Update failed");

    alert(`${bedtype} beds successfully updated!`);
    document.getElementById("newBedCount").value = "";
    loadHospitals();
    loadAllHospitalsForAdmin();
  } catch (err) {
    alert("Error: " + err.message);
  }
});

document.getElementById("addHospitalBtn")?.addEventListener("click", async () => {
  const name = document.getElementById("newHospitalName").value.trim();
  const area = document.getElementById("newHospitalArea").value.trim();
  const city = document.getElementById("newHospitalCity").value.trim();
  const phone = document.getElementById("newHospitalPhone").value.trim() || "+91-108";

  const genAvail = Number(document.getElementById("newGeneralAvail").value) || 0;
  const genTot = Number(document.getElementById("newGeneralTotal").value) || genAvail;
  const icuAvail = Number(document.getElementById("newICUAvail").value) || 0;
  const icuTot = Number(document.getElementById("newICUTotal").value) || icuAvail;
  const ventAvail = Number(document.getElementById("newVentAvail").value) || 0;
  const ventTot = Number(document.getElementById("newVentTotal").value) || ventAvail;

  if (!name || !area || !city) {
    alert("Please enter hospital name, area, and city.");
    return;
  }

  try {
    const res = await fetch("/api/hospitals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        area,
        city,
        phone,
        beds: {
          General: { available: genAvail, total: genTot },
          ICU: { available: icuAvail, total: icuTot },
          Ventilator: { available: ventAvail, total: ventTot },
        },
      }),
    });
    if (!res.ok) throw new Error("Failed to add hospital");

    alert("New hospital added to emergency grid!");
    loadHospitals();
    loadAllHospitalsForAdmin();
  } catch (err) {
    alert("Error adding hospital: " + err.message);
  }
});

window.deleteHospital = async function (id) {
  if (!confirm("Are you sure you want to remove this hospital from the network?")) return;
  try {
    const res = await fetch(`/api/hospitals/${id}`, { method: "DELETE" });
    if (!res.ok) throw new Error("Delete failed");
    loadHospitals();
    loadAllHospitalsForAdmin();
  } catch (err) {
    alert("Error: " + err.message);
  }
};

// 10. Live Clock
function updateClock() {
  const clockEl = document.getElementById("clock");
  if (clockEl) {
    clockEl.textContent = new Date().toLocaleTimeString("en-IN", { hour12: false });
  }
}
setInterval(updateClock, 1000);
updateClock();

// Modal background click to close
document.querySelectorAll(".modal-backdrop").forEach((backdrop) => {
  backdrop.addEventListener("click", (e) => {
    if (e.target === backdrop) backdrop.classList.remove("open");
  });
});

// 11. Instant Phone Dialer & Laptop Clipboard Handler
window.handleCall = function (event, number) {
  const isMobile = /Android|iPhone|iPad|iPod|webOS|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  if (isMobile) {
    window.location.href = `tel:${number}`;
    return true;
  }

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(number).catch(() => {});
  }
  alert(`Emergency Contact: ${number}\n\n(Number copied to clipboard! On your smartphone, clicking this directly opens your phone dialer app.)`);
};

// Initial boot
initTheme();
initGeolocation();
loadHospitals();
loadBookings();
loadBloodStock();
loadBloodRequests();
loadDonors();
