require("dotenv").config();
const mongoose = require("mongoose");
const Hospital = require("./models/Hospital");
const BloodStock = require("./models/BloodStock");
const BloodRequest = require("./models/BloodRequest");
const Donor = require("./models/Donor");

const hospitalData = [
  // 1. Delhi & NCR
  { name: "AIIMS New Delhi", area: "Ansari Nagar East", city: "Delhi", phone: "+91-11-26588500", lat: 28.5672, lng: 77.2100,
    beds: { General: { available: 42, total: 120 }, ICU: { available: 12, total: 35 }, Ventilator: { available: 5, total: 18 } } },
  { name: "Safdarjung Hospital", area: "Ring Road, Opposite AIIMS", city: "Delhi", phone: "+91-11-26165060", lat: 28.5700, lng: 77.2064,
    beds: { General: { available: 28, total: 90 }, ICU: { available: 7, total: 25 }, Ventilator: { available: 3, total: 12 } } },
  { name: "Sir Ganga Ram Hospital", area: "Old Rajinder Nagar", city: "Delhi", phone: "+91-11-25750000", lat: 28.6386, lng: 77.1896,
    beds: { General: { available: 18, total: 60 }, ICU: { available: 4, total: 20 }, Ventilator: { available: 2, total: 10 } } },
  { name: "Fortis Escorts Heart Institute", area: "Okhla Road", city: "Delhi", phone: "+91-11-47135000", lat: 28.5603, lng: 77.2804,
    beds: { General: { available: 15, total: 45 }, ICU: { available: 6, total: 16 }, Ventilator: { available: 3, total: 8 } } },
  { name: "Medanta - The Medicity", area: "CH Bakhtawar Singh Rd, Sector 38", city: "Gurugram", phone: "+91-124-4141414", lat: 28.4394, lng: 77.0427,
    beds: { General: { available: 35, total: 100 }, ICU: { available: 14, total: 40 }, Ventilator: { available: 6, total: 20 } } },
  { name: "Artemis Hospital", area: "Sector 51", city: "Gurugram", phone: "+91-124-4511111", lat: 28.4363, lng: 77.0768,
    beds: { General: { available: 20, total: 55 }, ICU: { available: 5, total: 18 }, Ventilator: { available: 2, total: 8 } } },
  { name: "Jaypee Hospital", area: "Sector 128", city: "Noida", phone: "+91-120-4122222", lat: 28.5173, lng: 77.3719,
    beds: { General: { available: 24, total: 70 }, ICU: { available: 8, total: 24 }, Ventilator: { available: 4, total: 10 } } },
  { name: "Fortis Hospital Noida", area: "Sector 62", city: "Noida", phone: "+91-120-4300222", lat: 28.6186, lng: 77.3725,
    beds: { General: { available: 16, total: 50 }, ICU: { available: 5, total: 15 }, Ventilator: { available: 2, total: 6 } } },

  // 2. Mumbai & Navi Mumbai
  { name: "Lilavati Hospital & Research Centre", area: "Bandra West", city: "Mumbai", phone: "+91-22-26751000", lat: 19.0519, lng: 72.8295,
    beds: { General: { available: 30, total: 75 }, ICU: { available: 9, total: 25 }, Ventilator: { available: 3, total: 12 } } },
  { name: "Kokilaben Dhirubhai Ambani Hospital", area: "Andheri West", city: "Mumbai", phone: "+91-22-42696969", lat: 19.1314, lng: 72.8252,
    beds: { General: { available: 25, total: 80 }, ICU: { available: 8, total: 28 }, Ventilator: { available: 4, total: 14 } } },
  { name: "Tata Memorial Hospital", area: "Parel", city: "Mumbai", phone: "+91-22-24177000", lat: 19.0044, lng: 72.8432,
    beds: { General: { available: 40, total: 120 }, ICU: { available: 10, total: 30 }, Ventilator: { available: 5, total: 15 } } },
  { name: "KEM Hospital", area: "Acharya Donde Marg, Parel", city: "Mumbai", phone: "+91-22-24107000", lat: 19.0033, lng: 72.8422,
    beds: { General: { available: 50, total: 150 }, ICU: { available: 12, total: 35 }, Ventilator: { available: 6, total: 18 } } },
  { name: "Apollo Hospitals Navi Mumbai", area: "CBD Belapur", city: "Navi Mumbai", phone: "+91-22-33503350", lat: 19.0188, lng: 73.0389,
    beds: { General: { available: 22, total: 60 }, ICU: { available: 7, total: 20 }, Ventilator: { available: 3, total: 10 } } },

  // 3. Pune
  { name: "Sahyadri Super Speciality Hospital", area: "Deccan Gymkhana", city: "Pune", phone: "+91-20-67213000", lat: 18.5158, lng: 73.8418,
    beds: { General: { available: 18, total: 50 }, ICU: { available: 5, total: 16 }, Ventilator: { available: 2, total: 8 } } },
  { name: "Ruby Hall Clinic", area: "Sassoon Road, Sangamvadi", city: "Pune", phone: "+91-20-66455100", lat: 18.5323, lng: 73.8767,
    beds: { General: { available: 24, total: 70 }, ICU: { available: 6, total: 22 }, Ventilator: { available: 3, total: 10 } } },
  { name: "KEM Hospital Pune", area: "Rasta Peth", city: "Pune", phone: "+91-20-66037300", lat: 18.5196, lng: 73.8683,
    beds: { General: { available: 32, total: 85 }, ICU: { available: 7, total: 20 }, Ventilator: { available: 3, total: 9 } } },

  // 4. Bengaluru
  { name: "Manipal Hospital Old Airport Road", area: "HAL Old Airport Rd, Kodihalli", city: "Bengaluru", phone: "+91-80-25024444", lat: 12.9592, lng: 77.6499,
    beds: { General: { available: 28, total: 80 }, ICU: { available: 9, total: 26 }, Ventilator: { available: 4, total: 12 } } },
  { name: "Narayana Health City", area: "Bommasandra Industrial Area", city: "Bengaluru", phone: "+91-80-71222222", lat: 12.8087, lng: 77.6974,
    beds: { General: { available: 45, total: 120 }, ICU: { available: 15, total: 40 }, Ventilator: { available: 6, total: 20 } } },
  { name: "Apollo Hospitals Bannerghatta", area: "Bannerghatta Main Rd", city: "Bengaluru", phone: "+91-80-26304050", lat: 12.8943, lng: 77.5983,
    beds: { General: { available: 20, total: 65 }, ICU: { available: 6, total: 22 }, Ventilator: { available: 3, total: 10 } } },

  // 5. Hyderabad
  { name: "Apollo Health City Jubilee Hills", area: "Road No 72, Film Nagar", city: "Hyderabad", phone: "+91-40-23607777", lat: 17.4168, lng: 78.4116,
    beds: { General: { available: 32, total: 90 }, ICU: { available: 10, total: 30 }, Ventilator: { available: 5, total: 14 } } },
  { name: "Yashoda Hospitals Somajiguda", area: "Raj Bhavan Rd, Matha Nagar", city: "Hyderabad", phone: "+91-40-45674567", lat: 17.4249, lng: 78.4552,
    beds: { General: { available: 22, total: 65 }, ICU: { available: 7, total: 22 }, Ventilator: { available: 3, total: 10 } } },
  { name: "KIMS Hospitals", area: "Minister Rd, Krishna Nagar", city: "Hyderabad", phone: "+91-40-44885000", lat: 17.4339, lng: 78.4878,
    beds: { General: { available: 26, total: 75 }, ICU: { available: 8, total: 24 }, Ventilator: { available: 4, total: 12 } } },

  // 6. Chennai
  { name: "Apollo Hospitals Greams Road", area: "Greams Lane, Thousand Lights", city: "Chennai", phone: "+91-44-28290200", lat: 13.0614, lng: 80.2520,
    beds: { General: { available: 34, total: 95 }, ICU: { available: 11, total: 32 }, Ventilator: { available: 5, total: 15 } } },
  { name: "Fortis Malar Hospital", area: "Gandhi Nagar, Adyar", city: "Chennai", phone: "+91-44-42892222", lat: 13.0064, lng: 80.2565,
    beds: { General: { available: 18, total: 50 }, ICU: { available: 6, total: 18 }, Ventilator: { available: 2, total: 8 } } },
  { name: "MIOT International", area: "Manapakkam", city: "Chennai", phone: "+91-44-42002288", lat: 13.0247, lng: 80.1798,
    beds: { General: { available: 28, total: 80 }, ICU: { available: 8, total: 25 }, Ventilator: { available: 3, total: 10 } } },

  // 7. Kolkata
  { name: "SSKM Hospital (IPGMER)", area: "Bhowanipore, AJC Bose Rd", city: "Kolkata", phone: "+91-33-22231589", lat: 22.5398, lng: 88.3430,
    beds: { General: { available: 40, total: 130 }, ICU: { available: 12, total: 38 }, Ventilator: { available: 4, total: 16 } } },
  { name: "AMRI Hospitals Salt Lake", area: "JC Block, Sector III", city: "Kolkata", phone: "+91-33-66063800", lat: 22.5697, lng: 88.4068,
    beds: { General: { available: 20, total: 60 }, ICU: { available: 6, total: 20 }, Ventilator: { available: 2, total: 8 } } },
  { name: "Apollo Multispeciality Hospitals", area: "Canal Circular Rd, Kadapara", city: "Kolkata", phone: "+91-33-23203040", lat: 22.5714, lng: 88.3976,
    beds: { General: { available: 24, total: 75 }, ICU: { available: 7, total: 22 }, Ventilator: { available: 3, total: 10 } } },

  // 8. Ahmedabad
  { name: "Civil Hospital Ahmedabad", area: "Asarwa", city: "Ahmedabad", phone: "+91-79-22683721", lat: 23.0524, lng: 72.6029,
    beds: { General: { available: 45, total: 140 }, ICU: { available: 14, total: 40 }, Ventilator: { available: 6, total: 18 } } },
  { name: "Zydus Hospital", area: "Thaltej, SG Highway", city: "Ahmedabad", phone: "+91-79-66190201", lat: 23.0645, lng: 72.5089,
    beds: { General: { available: 22, total: 65 }, ICU: { available: 7, total: 20 }, Ventilator: { available: 3, total: 9 } } },

  // 9. Lucknow
  { name: "SGPGI Lucknow", area: "Raebareli Road", city: "Lucknow", phone: "+91-522-2668004", lat: 26.7460, lng: 80.9388,
    beds: { General: { available: 30, total: 85 }, ICU: { available: 9, total: 28 }, Ventilator: { available: 4, total: 12 } } },
  { name: "King George's Medical University (KGMU)", area: "Shah Mina Rd, Chowk", city: "Lucknow", phone: "+91-522-2257450", lat: 26.8698, lng: 80.9169,
    beds: { General: { available: 40, total: 110 }, ICU: { available: 11, total: 32 }, Ventilator: { available: 4, total: 14 } } },
  { name: "Medanta Hospital Lucknow", area: "Amar Shaheed Path, Golf City", city: "Lucknow", phone: "+91-522-4505050", lat: 26.7797, lng: 80.9922,
    beds: { General: { available: 26, total: 70 }, ICU: { available: 8, total: 24 }, Ventilator: { available: 3, total: 10 } } },

  // 10. Jaipur
  { name: "SMS Medical College & Hospital", area: "JLN Marg, Ashok Nagar", city: "Jaipur", phone: "+91-141-2518224", lat: 26.8988, lng: 75.8155,
    beds: { General: { available: 42, total: 130 }, ICU: { available: 12, total: 36 }, Ventilator: { available: 5, total: 15 } } },
  { name: "Fortis Escorts Hospital Jaipur", area: "Malviya Nagar", city: "Jaipur", phone: "+91-141-2547000", lat: 26.8524, lng: 75.8053,
    beds: { General: { available: 19, total: 55 }, ICU: { available: 6, total: 18 }, Ventilator: { available: 2, total: 8 } } },

  // 11. Chandigarh & Mohali
  { name: "PGIMER Chandigarh", area: "Sector 12", city: "Chandigarh", phone: "+91-172-2746018", lat: 30.7644, lng: 76.7753,
    beds: { General: { available: 35, total: 100 }, ICU: { available: 10, total: 30 }, Ventilator: { available: 4, total: 14 } } },
  { name: "Fortis Hospital Mohali", area: "Sector 62, Phase VIII", city: "Chandigarh", phone: "+91-172-4692222", lat: 30.7046, lng: 76.7179,
    beds: { General: { available: 18, total: 50 }, ICU: { available: 5, total: 16 }, Ventilator: { available: 2, total: 8 } } },

  // 12. Nagpur
  { name: "Government Medical College (GMC) Nagpur", area: "Medical Square, Hanuman Nagar", city: "Nagpur", phone: "+91-712-2744671", lat: 21.1278, lng: 79.0984,
    beds: { General: { available: 30, total: 95 }, ICU: { available: 8, total: 25 }, Ventilator: { available: 3, total: 10 } } },
  { name: "Orange City Hospital & Research Institute", area: "Veer Savarkar Square, Khamla", city: "Nagpur", phone: "+91-712-6639999", lat: 21.1114, lng: 79.0645,
    beds: { General: { available: 16, total: 45 }, ICU: { available: 5, total: 15 }, Ventilator: { available: 2, total: 6 } } },

  // 13. Indore
  { name: "Medanta Super Speciality Hospital Indore", area: "Scheme No 54, PU 4 Commercial", city: "Indore", phone: "+91-731-4747000", lat: 22.7533, lng: 75.8937,
    beds: { General: { available: 24, total: 70 }, ICU: { available: 7, total: 22 }, Ventilator: { available: 3, total: 10 } } },
  { name: "MY Hospital (Maharaja Yeshwantrao)", area: "Sanyogitaganj", city: "Indore", phone: "+91-731-2527383", lat: 22.7153, lng: 75.8752,
    beds: { General: { available: 38, total: 110 }, ICU: { available: 10, total: 30 }, Ventilator: { available: 4, total: 12 } } },

  // 14. Bhopal
  { name: "AIIMS Bhopal", area: "Saket Nagar", city: "Bhopal", phone: "+91-755-2672317", lat: 23.2065, lng: 77.4589,
    beds: { General: { available: 34, total: 95 }, ICU: { available: 9, total: 28 }, Ventilator: { available: 4, total: 12 } } },
  { name: "Bansal Hospital", area: "Shahpura", city: "Bhopal", phone: "+91-755-4086000", lat: 23.1974, lng: 77.4278,
    beds: { General: { available: 18, total: 50 }, ICU: { available: 5, total: 16 }, Ventilator: { available: 2, total: 6 } } },

  // 15. Patna
  { name: "AIIMS Patna", area: "Phulwari Sharif", city: "Patna", phone: "+91-612-2451070", lat: 25.5604, lng: 85.0441,
    beds: { General: { available: 32, total: 90 }, ICU: { available: 9, total: 26 }, Ventilator: { available: 3, total: 12 } } },
  { name: "Patna Medical College Hospital (PMCH)", area: "Ashok Rajpath", city: "Patna", phone: "+91-612-2300080", lat: 25.6207, lng: 85.1589,
    beds: { General: { available: 40, total: 120 }, ICU: { available: 10, total: 32 }, Ventilator: { available: 4, total: 14 } } },

  // 16. Kochi
  { name: "Amrita Hospital", area: "Ponekkara, Edappally", city: "Kochi", phone: "+91-484-2851234", lat: 10.0326, lng: 76.2941,
    beds: { General: { available: 36, total: 100 }, ICU: { available: 11, total: 32 }, Ventilator: { available: 5, total: 15 } } },
  { name: "Aster Medcity", area: "South Chittoor, Cheranallur", city: "Kochi", phone: "+91-484-6699999", lat: 10.0544, lng: 76.2697,
    beds: { General: { available: 25, total: 75 }, ICU: { available: 8, total: 24 }, Ventilator: { available: 3, total: 10 } } },

  // 17. Bhubaneswar
  { name: "AIIMS Bhubaneswar", area: "Sijua, Patrapada", city: "Bhubaneswar", phone: "+91-674-2476789", lat: 20.2312, lng: 85.7766,
    beds: { General: { available: 30, total: 85 }, ICU: { available: 9, total: 25 }, Ventilator: { available: 4, total: 12 } } },
  { name: "Apollo Hospitals Bhubaneswar", area: "Samantarapur, Old Town", city: "Bhubaneswar", phone: "+91-674-6661016", lat: 20.3082, lng: 85.8290,
    beds: { General: { available: 18, total: 55 }, ICU: { available: 5, total: 18 }, Ventilator: { available: 2, total: 8 } } },

  // 18. Guwahati
  { name: "Gauhati Medical College & Hospital (GMCH)", area: "Narakasur Hilltop, Bhangagarh", city: "Guwahati", phone: "+91-361-2529457", lat: 26.1558, lng: 91.7709,
    beds: { General: { available: 35, total: 110 }, ICU: { available: 10, total: 30 }, Ventilator: { available: 4, total: 12 } } },
  { name: "Apollo Hospitals Guwahati", area: "GS Road, Christian Basti", city: "Guwahati", phone: "+91-361-7135005", lat: 26.1511, lng: 91.7792,
    beds: { General: { available: 16, total: 45 }, ICU: { available: 5, total: 14 }, Ventilator: { available: 2, total: 6 } } },

  // 19. Coimbatore
  { name: "Ganga Hospital", area: "Ram Nagar, Mettupalayam Rd", city: "Coimbatore", phone: "+91-422-2485000", lat: 11.0185, lng: 76.9558,
    beds: { General: { available: 22, total: 65 }, ICU: { available: 7, total: 20 }, Ventilator: { available: 3, total: 8 } } },
  { name: "KMCH (Kovai Medical Center)", area: "Avinashi Road", city: "Coimbatore", phone: "+91-422-4323800", lat: 11.0483, lng: 77.0372,
    beds: { General: { available: 26, total: 80 }, ICU: { available: 8, total: 25 }, Ventilator: { available: 3, total: 10 } } },

  // 20. Surat
  { name: "New Civil Hospital Surat", area: "Majura Gate", city: "Surat", phone: "+91-261-2244456", lat: 21.1738, lng: 72.8223,
    beds: { General: { available: 35, total: 100 }, ICU: { available: 9, total: 28 }, Ventilator: { available: 3, total: 12 } } },
  { name: "Kiran Multi Super Speciality Hospital", area: "Katargam", city: "Surat", phone: "+91-261-7161111", lat: 21.2285, lng: 72.8340,
    beds: { General: { available: 24, total: 70 }, ICU: { available: 7, total: 22 }, Ventilator: { available: 3, total: 9 } } },

  // 21. Visakhapatnam
  { name: "King George Hospital (KGH)", area: "Maharanipeta", city: "Visakhapatnam", phone: "+91-891-2564891", lat: 17.7089, lng: 83.3039,
    beds: { General: { available: 32, total: 90 }, ICU: { available: 8, total: 24 }, Ventilator: { available: 3, total: 10 } } },
  { name: "Apollo Hospitals Vizag", area: "Waltair Main Rd", city: "Visakhapatnam", phone: "+91-891-2727272", lat: 17.7214, lng: 83.3175,
    beds: { General: { available: 18, total: 50 }, ICU: { available: 5, total: 16 }, Ventilator: { available: 2, total: 6 } } },

  // 22. Varanasi
  { name: "Sir Sunderlal Hospital (BHU)", area: "BHU Campus", city: "Varanasi", phone: "+91-542-2369291", lat: 25.2677, lng: 82.9913,
    beds: { General: { available: 38, total: 110 }, ICU: { available: 11, total: 32 }, Ventilator: { available: 4, total: 14 } } },
  { name: "Apex Hospital", area: "DLW Hydel Road", city: "Varanasi", phone: "+91-542-2317531", lat: 25.2892, lng: 82.9658,
    beds: { General: { available: 16, total: 45 }, ICU: { available: 4, total: 14 }, Ventilator: { available: 2, total: 6 } } },

  // 23. Kanpur
  { name: "Regency Hospital", area: "Sarvodaya Nagar", city: "Kanpur", phone: "+91-512-3081111", lat: 26.4789, lng: 80.3129,
    beds: { General: { available: 20, total: 60 }, ICU: { available: 6, total: 20 }, Ventilator: { available: 3, total: 8 } } },
  { name: "LPS Institute of Cardiology / Hallet", area: "Swaroop Nagar", city: "Kanpur", phone: "+91-512-2535483", lat: 26.4867, lng: 80.3235,
    beds: { General: { available: 32, total: 90 }, ICU: { available: 8, total: 24 }, Ventilator: { available: 3, total: 10 } } }
];

// Blood bank stock for Indian cities
const bloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const indianCities = [
  "Delhi", "Gurugram", "Noida", "Mumbai", "Navi Mumbai", "Pune", "Bengaluru",
  "Hyderabad", "Chennai", "Kolkata", "Ahmedabad", "Lucknow", "Jaipur",
  "Chandigarh", "Nagpur", "Indore", "Bhopal", "Patna", "Kochi", "Bhubaneswar",
  "Guwahati", "Coimbatore", "Surat", "Visakhapatnam", "Varanasi", "Kanpur"
];

const bloodStockData = [];
indianCities.forEach((city) => {
  bloodGroups.forEach((group) => {
    // Generate realistic stock counts
    let units = Math.floor(Math.random() * 22) + 2;
    if (group === "AB-" || group === "O-") {
      units = Math.floor(Math.random() * 6) + 1; // rare groups
    }
    bloodStockData.push({ city, group, units });
  });
});

const sampleRequests = [
  {
    patientName: "Rahul Sharma",
    bloodGroup: "O-",
    unitsNeeded: 2,
    city: "Delhi",
    hospitalName: "AIIMS New Delhi",
    contactPhone: "+91-9876543210",
    urgency: "Immediate (Within 2 Hours)",
    status: "Active"
  },
  {
    patientName: "Pooja Verma",
    bloodGroup: "AB-",
    unitsNeeded: 1,
    city: "Lucknow",
    hospitalName: "SGPGI Lucknow",
    contactPhone: "+91-9812345678",
    urgency: "Urgent",
    status: "Active"
  },
  {
    patientName: "Amit Deshmukh",
    bloodGroup: "B+",
    unitsNeeded: 3,
    city: "Mumbai",
    hospitalName: "KEM Hospital",
    contactPhone: "+91-9765432109",
    urgency: "Within 24 Hours",
    status: "Active"
  },
  {
    patientName: "Ananya Iyer",
    bloodGroup: "A-",
    unitsNeeded: 2,
    city: "Bengaluru",
    hospitalName: "Manipal Hospital",
    contactPhone: "+91-9988776655",
    urgency: "Immediate (Within 2 Hours)",
    status: "Active"
  }
];

const sampleDonors = [
  { name: "Vikram Malhotra", bloodGroup: "O+", city: "Delhi", phone: "+91-9871122334", available: true },
  { name: "Pooja Saxena", bloodGroup: "O-", city: "Delhi", phone: "+91-9819988776", available: true },
  { name: "Rohan Kulkarni", bloodGroup: "A+", city: "Pune", phone: "+91-9764433221", available: true },
  { name: "Suresh Patil", bloodGroup: "B+", city: "Mumbai", phone: "+91-9820011223", available: true },
  { name: "Kavita Nair", bloodGroup: "AB+", city: "Bengaluru", phone: "+91-9945566778", available: true },
  { name: "Arjun Reddy", bloodGroup: "O+", city: "Hyderabad", phone: "+91-9848012345", available: true },
  { name: "Deepak Yadav", bloodGroup: "B-", city: "Lucknow", phone: "+91-9415012345", available: true }
];

async function seedDatabase() {
  try {
    const mongoURI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/hospitalmanagement";
    await mongoose.connect(mongoURI);
    console.log("Connected for comprehensive India database seeding...");

    await Hospital.deleteMany({});
    await BloodStock.deleteMany({});
    await BloodRequest.deleteMany({});
    await Donor.deleteMany({});

    await Hospital.insertMany(hospitalData);
    await BloodStock.insertMany(bloodStockData);
    await BloodRequest.insertMany(sampleRequests);
    await Donor.insertMany(sampleDonors);

    console.log(`Successfully seeded:`);
    console.log(`- ${hospitalData.length} Premier Hospitals across India's top 26 cities`);
    console.log(`- ${bloodStockData.length} Live Blood-Bank Units records`);
    console.log(`- ${sampleRequests.length} Active Emergency Blood Requests`);
    console.log(`- ${sampleDonors.length} Verified Volunteer Donors`);

    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exit(1);
  }
}

seedDatabase();
