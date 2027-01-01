// Sample dataset for 5 hill districts — ported from the former /api/seed route.
/* eslint-disable @typescript-eslint/no-explicit-any */
type Ins = (table: string, rows: any[]) => void;

const FACILITIES = [
  { name: "District Hospital Uttarkashi", nameHi: "जिला चिकित्सालय उत्तरकाशी", district: "Uttarkashi", block: "Bhatwari", type: "District Hospital", latitude: 30.729, longitude: 78.443, altitudeM: 1158, terrainDifficulty: "Difficult", distanceFromHqKm: 0, sanctionedMo: 12, sanctionedSpecialist: 8, filledMo: 7, filledSpecialist: 3, address: "Court Road, Uttarkashi 249193", hasAccommodation: true, networkStatus: "4G patchy", cmoName: "Dr. B.S. Rawat", inchargeName: "Dr. P. Nautiyal (MS)", phone: "01374-222XXX" },
  { name: "CHC Bhatwari", nameHi: "सामु. स्वा. केंद्र भटवाड़ी", district: "Uttarkashi", block: "Bhatwari", type: "CHC", latitude: 30.85, longitude: 78.61, altitudeM: 1650, terrainDifficulty: "Very Difficult", distanceFromHqKm: 28, sanctionedMo: 4, sanctionedSpecialist: 2, filledMo: 1, filledSpecialist: 0, address: "Bhatwari, Uttarkashi", hasAccommodation: false, networkStatus: "2G only", cmoName: "Dr. B.S. Rawat", inchargeName: "Dr. S. Bisht (MOIC)", phone: "01374-2XXXXX" },
  { name: "PHC Harsil", nameHi: "प्रा. स्वा. केंद्र हर्षिल", district: "Uttarkashi", block: "Bhatwari", type: "PHC", latitude: 31.03, longitude: 78.73, altitudeM: 2620, terrainDifficulty: "Very Difficult", distanceFromHqKm: 73, sanctionedMo: 2, sanctionedSpecialist: 0, filledMo: 1, filledSpecialist: 0, address: "Harsil Valley, near Gangotri road", hasAccommodation: true, networkStatus: "2G / offline prone", cmoName: "Dr. B.S. Rawat", inchargeName: "Dr. A. Panwar (MO)", phone: "01374-2XXXXX" },
  { name: "PHC Mori", nameHi: "प्रा. स्वा. केंद्र मोरी", district: "Uttarkashi", block: "Mori", type: "PHC", latitude: 31.05, longitude: 78.05, altitudeM: 1250, terrainDifficulty: "Difficult", distanceFromHqKm: 135, sanctionedMo: 2, sanctionedSpecialist: 0, filledMo: 0, filledSpecialist: 0, address: "Mori, Tons Valley", hasAccommodation: false, networkStatus: "No signal pockets", cmoName: "Dr. B.S. Rawat", inchargeName: "Vacant (MOIC charge: CHC Purola)", phone: "01374-2XXXXX" },
  { name: "Govt Medical College Chamoli (Gopeshwar)", nameHi: "राजकीय मेडिकल कॉलेज चमोली", district: "Chamoli", block: "Gopeshwar", type: "Medical College", latitude: 30.41, longitude: 79.21, altitudeM: 1550, terrainDifficulty: "Difficult", distanceFromHqKm: 0, sanctionedMo: 40, sanctionedSpecialist: 35, filledMo: 28, filledSpecialist: 18, address: "Gopeshwar, Chamoli 246401", hasAccommodation: true, networkStatus: "4G", cmoName: "Dr. R. Singh", inchargeName: "Prof. S. Khanduri (Principal)", phone: "01372-2XXXXX" },
  { name: "District Hospital Gopeshwar", nameHi: "जिला चिकित्सालय गोपेश्वर", district: "Chamoli", block: "Gopeshwar", type: "District Hospital", latitude: 30.415, longitude: 79.215, altitudeM: 1520, terrainDifficulty: "Difficult", distanceFromHqKm: 2, sanctionedMo: 14, sanctionedSpecialist: 9, filledMo: 9, filledSpecialist: 4, address: "Gopeshwar", hasAccommodation: true, networkStatus: "4G", cmoName: "Dr. R. Singh", inchargeName: "Dr. M. Rawat (MS)", phone: "01372-2XXXXX" },
  { name: "CHC Joshimath", nameHi: "सामु. स्वा. केंद्र जोशीमठ", district: "Chamoli", block: "Joshimath", type: "CHC", latitude: 30.55, longitude: 79.56, altitudeM: 1890, terrainDifficulty: "Very Difficult", distanceFromHqKm: 46, sanctionedMo: 5, sanctionedSpecialist: 2, filledMo: 2, filledSpecialist: 0, address: "Joshimath, Chamoli", hasAccommodation: true, networkStatus: "3G patchy", cmoName: "Dr. R. Singh", inchargeName: "Dr. K. Fartyal (MOIC)", phone: "01389-2XXXXX" },
  { name: "PHC Badrinath (Seasonal)", nameHi: "प्रा. स्वा. केंद्र बद्रीनाथ", district: "Chamoli", block: "Joshimath", type: "PHC", latitude: 30.74, longitude: 79.49, altitudeM: 3100, terrainDifficulty: "Very Difficult", distanceFromHqKm: 75, sanctionedMo: 3, sanctionedSpecialist: 1, filledMo: 2, filledSpecialist: 0, address: "Badrinath Dham", hasAccommodation: true, networkStatus: "Seasonal 4G", cmoName: "Dr. R. Singh", inchargeName: "Dr. N. Bhandari (MO)", phone: "01389-2XXXXX" },
  { name: "CHC Ghat", nameHi: "सामु. स्वा. केंद्र घाट", district: "Chamoli", block: "Ghat", type: "CHC", latitude: 30.25, longitude: 79.35, altitudeM: 1350, terrainDifficulty: "Difficult", distanceFromHqKm: 38, sanctionedMo: 4, sanctionedSpecialist: 1, filledMo: 1, filledSpecialist: 0, address: "Ghat, Chamoli", hasAccommodation: false, networkStatus: "2G", cmoName: "Dr. R. Singh", inchargeName: "Dr. H. Negi (MOIC)", phone: "01372-2XXXXX" },
  { name: "District Hospital Rudraprayag", nameHi: "जिला चिकित्सालय रुद्रप्रयाग", district: "Rudraprayag", block: "Rudraprayag", type: "District Hospital", latitude: 30.285, longitude: 78.98, altitudeM: 895, terrainDifficulty: "Moderate", distanceFromHqKm: 0, sanctionedMo: 10, sanctionedSpecialist: 7, filledMo: 8, filledSpecialist: 5, address: "Rudraprayag 246171", hasAccommodation: true, networkStatus: "4G", cmoName: "Dr. S. Bhatt", inchargeName: "Dr. V. Gusain (MS)", phone: "01364-2XXXXX" },
  { name: "CHC Ukhimath", nameHi: "सामु. स्वा. केंद्र ऊखीमठ", district: "Rudraprayag", block: "Ukhimath", type: "CHC", latitude: 30.51, longitude: 79.09, altitudeM: 1311, terrainDifficulty: "Difficult", distanceFromHqKm: 41, sanctionedMo: 4, sanctionedSpecialist: 1, filledMo: 2, filledSpecialist: 0, address: "Ukhimath", hasAccommodation: true, networkStatus: "3G", cmoName: "Dr. S. Bhatt", inchargeName: "Dr. R. Semwal (MOIC)", phone: "01364-2XXXXX" },
  { name: "PHC Guptkashi", nameHi: "प्रा. स्वा. केंद्र गुप्तकाशी", district: "Rudraprayag", block: "Jakoli", type: "PHC", latitude: 30.52, longitude: 79.07, altitudeM: 1319, terrainDifficulty: "Difficult", distanceFromHqKm: 39, sanctionedMo: 2, sanctionedSpecialist: 0, filledMo: 1, filledSpecialist: 0, address: "Guptkashi, Kedarnath route", hasAccommodation: false, networkStatus: "4G patchy", cmoName: "Dr. S. Bhatt", inchargeName: "Dr. P. Dimri (MO)", phone: "01364-2XXXXX" },
  { name: "Govt Medical College Almora", nameHi: "राजकीय मेडिकल कॉलेज अल्मोड़ा", district: "Almora", block: "Almora", type: "Medical College", latitude: 29.6, longitude: 79.66, altitudeM: 1638, terrainDifficulty: "Moderate", distanceFromHqKm: 0, sanctionedMo: 38, sanctionedSpecialist: 30, filledMo: 30, filledSpecialist: 22, address: "Almora 263601", hasAccommodation: true, networkStatus: "4G", cmoName: "Dr. H. Joshi", inchargeName: "Prof. A. Pant (Principal)", phone: "05962-2XXXXX" },
  { name: "CHC Dwarahat", nameHi: "सामु. स्वा. केंद्र द्वाराहाट", district: "Almora", block: "Dwarahat", type: "CHC", latitude: 29.77, longitude: 79.43, altitudeM: 1510, terrainDifficulty: "Moderate", distanceFromHqKm: 32, sanctionedMo: 4, sanctionedSpecialist: 2, filledMo: 2, filledSpecialist: 1, address: "Dwarahat", hasAccommodation: true, networkStatus: "4G", cmoName: "Dr. H. Joshi", inchargeName: "Dr. G. Tiwari (MOIC)", phone: "05962-2XXXXX" },
  { name: "PHC Jageshwar", nameHi: "प्रा. स्वा. केंद्र जागेश्वर", district: "Almora", block: "Bhano", type: "PHC", latitude: 29.63, longitude: 79.85, altitudeM: 1870, terrainDifficulty: "Difficult", distanceFromHqKm: 35, sanctionedMo: 2, sanctionedSpecialist: 0, filledMo: 0, filledSpecialist: 0, address: "Jageshwar Dham road", hasAccommodation: false, networkStatus: "2G", cmoName: "Dr. H. Joshi", inchargeName: "Vacant", phone: "05962-2XXXXX" },
  { name: "District Hospital Pithoragarh", nameHi: "जिला चिकित्सालय पिथौरागढ़", district: "Pithoragarh", block: "Pithoragarh", type: "District Hospital", latitude: 29.58, longitude: 80.21, altitudeM: 1514, terrainDifficulty: "Difficult", distanceFromHqKm: 0, sanctionedMo: 12, sanctionedSpecialist: 9, filledMo: 6, filledSpecialist: 3, address: "Pithoragarh 262501", hasAccommodation: true, networkStatus: "4G patchy", cmoName: "Dr. L. Martolia", inchargeName: "Dr. S. Bora (MS)", phone: "05964-2XXXXX" },
  { name: "CHC Dharchula", nameHi: "सामु. स्वा. केंद्र धारचूला", district: "Pithoragarh", block: "Dharchula", type: "CHC", latitude: 29.85, longitude: 80.53, altitudeM: 940, terrainDifficulty: "Very Difficult", distanceFromHqKm: 90, sanctionedMo: 4, sanctionedSpecialist: 2, filledMo: 1, filledSpecialist: 0, address: "Dharchula, Indo-Nepal border", hasAccommodation: true, networkStatus: "2G", cmoName: "Dr. L. Martolia", inchargeName: "Dr. D. Budhathoki (MOIC)", phone: "05964-2XXXXX" },
  { name: "PHC Munsyari", nameHi: "प्रा. स्वा. केंद्र मुनस्यारी", district: "Pithoragarh", block: "Munsyari", type: "PHC", latitude: 30.06, longitude: 80.23, altitudeM: 2298, terrainDifficulty: "Very Difficult", distanceFromHqKm: 130, sanctionedMo: 2, sanctionedSpecialist: 0, filledMo: 1, filledSpecialist: 0, address: "Munsyari", hasAccommodation: true, networkStatus: "2G / offline", cmoName: "Dr. L. Martolia", inchargeName: "Dr. K. Pathak (MO)", phone: "05964-2XXXXX" },
  { name: "SDH Berinag", nameHi: "उप जिला चिकित्सालय बेरीनाग", district: "Pithoragarh", block: "Berinag", type: "Sub-District Hospital", latitude: 29.78, longitude: 80.06, altitudeM: 1740, terrainDifficulty: "Difficult", distanceFromHqKm: 102, sanctionedMo: 6, sanctionedSpecialist: 3, filledMo: 3, filledSpecialist: 1, address: "Berinag", hasAccommodation: false, networkStatus: "3G", cmoName: "Dr. L. Martolia", inchargeName: "Dr. R. Verma (Supdt)", phone: "05964-2XXXXX" },
  { name: "CHC Chaukori Satellite", nameHi: "सामु. स्वा. केंद्र चौकोड़ी", district: "Pithoragarh", block: "Berinag", type: "CHC", latitude: 29.85, longitude: 80.02, altitudeM: 2010, terrainDifficulty: "Very Difficult", distanceFromHqKm: 115, sanctionedMo: 3, sanctionedSpecialist: 1, filledMo: 0, filledSpecialist: 0, address: "Chaukori", hasAccommodation: false, networkStatus: "No signal pockets", cmoName: "Dr. L. Martolia", inchargeName: "Vacant", phone: "05964-2XXXXX" },
];

const DOCTORS = [
  { fullName: "Dr. Anjali Rawat", fullNameHi: "डॉ. अंजलि रावत", gender: "Female", dob: "1998-04-12", mobile: "94105XXXX1", email: "anjali.rawat@example.in", qualification: "MBBS", college: "GMC Haldwani", university: "HNBUU", yearPassing: 2023, councilRegNo: "UKMC-45231", abhaId: "91-XXXX-1101", hprId: "HPR-UK-1101", speciality: "General Medicine (MBBS)", bondType: "UG", bondDurationMonths: 36, bondAmount: 2000000, bondStartDate: "2024-06-15", bondExpectedEndDate: "2027-06-14", bondStatus: "Joined", verificationStatus: "Verified", currentFacilityId: 3, totalServiceDays: 420, extensionDays: 12 },
  { fullName: "Dr. Rohit Bisht", gender: "Male", dob: "1997-09-03", mobile: "94105XXXX2", email: "rohit.bisht@example.in", qualification: "MBBS", college: "VCSG Srinagar", university: "HNBUU", yearPassing: 2022, councilRegNo: "UKMC-44802", speciality: "General Medicine (MBBS)", bondType: "UG", bondDurationMonths: 36, bondAmount: 2000000, bondStartDate: "2023-08-01", bondExpectedEndDate: "2026-07-31", bondStatus: "Joined", verificationStatus: "Verified", currentFacilityId: 8, totalServiceDays: 690, extensionDays: 22 },
  { fullName: "Dr. Priya Nautiyal", gender: "Female", dob: "1995-01-20", mobile: "94105XXXX3", email: "priya.nautiyal@example.in", qualification: "MD (Anaesthesia)", college: "GMC Dehradun", university: "HNBUU", yearPassing: 2024, councilRegNo: "UKMC-47110", speciality: "Anaesthesia", bondType: "PG", bondDurationMonths: 60, bondAmount: 7500000, bondStartDate: "2024-09-01", bondExpectedEndDate: "2029-08-31", bondStatus: "Joined", verificationStatus: "Verified", currentFacilityId: 5, totalServiceDays: 300, extensionDays: 0 },
  { fullName: "Dr. Sandeep Martolia", gender: "Male", dob: "1994-06-11", mobile: "94105XXXX4", email: "sandeep.m@example.in", qualification: "MS (General Surgery)", college: "AIIMS Rishikesh", university: "AIIMS", yearPassing: 2024, councilRegNo: "UKMC-47055", speciality: "General Surgery", bondType: "PG", bondDurationMonths: 60, bondAmount: 7500000, bondStartDate: "2024-09-10", bondExpectedEndDate: "2029-09-09", bondStatus: "Joined", verificationStatus: "Verified", currentFacilityId: 16, totalServiceDays: 290, extensionDays: 5 },
  { fullName: "Dr. Kavita Joshi", gender: "Female", dob: "1999-02-14", mobile: "94105XXXX5", email: "kavita.joshi@example.in", qualification: "MBBS", college: "GMC Almora", university: "HNBUU", yearPassing: 2024, councilRegNo: "UKMC-48201", speciality: "General Medicine (MBBS)", bondType: "UG", bondDurationMonths: 36, bondAmount: 2000000, bondStartDate: "2025-01-05", bondExpectedEndDate: "2028-01-04", bondStatus: "Posted", verificationStatus: "Pending", currentFacilityId: 4, totalServiceDays: 0, extensionDays: 0 },
  { fullName: "Dr. Vikram Gusain", gender: "Male", dob: "1993-11-30", mobile: "94105XXXX6", email: "vikram.g@example.in", qualification: "MD (Paediatrics)", college: "GMC Haldwani", university: "HNBUU", yearPassing: 2023, councilRegNo: "UKMC-46012", speciality: "Paediatrics", bondType: "PG", bondDurationMonths: 60, bondAmount: 7500000, bondStartDate: "2023-10-01", bondExpectedEndDate: "2028-09-30", bondStatus: "Joined", verificationStatus: "Verified", currentFacilityId: 10, totalServiceDays: 640, extensionDays: 18 },
  { fullName: "Dr. Neha Bhandari", gender: "Female", dob: "1998-07-07", mobile: "94105XXXX7", email: "neha.b@example.in", qualification: "MBBS", college: "VCSG Srinagar", university: "HNBUU", yearPassing: 2023, councilRegNo: "UKMC-45390", speciality: "General Medicine (MBBS)", bondType: "UG", bondDurationMonths: 36, bondAmount: 2000000, bondStartDate: "2024-02-01", bondExpectedEndDate: "2027-01-31", bondStatus: "OnLeave", verificationStatus: "Verified", currentFacilityId: 7, totalServiceDays: 500, extensionDays: 30 },
  { fullName: "Dr. Harish Negi", gender: "Male", dob: "1996-03-25", mobile: "94105XXXX8", email: "harish.negi@example.in", qualification: "MBBS", college: "GMC Dehradun", university: "HNBUU", yearPassing: 2021, councilRegNo: "UKMC-43011", speciality: "General Medicine (MBBS)", bondType: "UG", bondDurationMonths: 36, bondAmount: 2000000, bondStartDate: "2022-07-01", bondExpectedEndDate: "2025-06-30", bondStatus: "Completed", verificationStatus: "Verified", currentFacilityId: 9, totalServiceDays: 1095, extensionDays: 45 },
  { fullName: "Dr. Pooja Dimri", gender: "Female", dob: "1997-12-01", mobile: "94105XXXX9", email: "pooja.dimri@example.in", qualification: "MS (OBG)", college: "GMC Dehradun", university: "HNBUU", yearPassing: 2024, councilRegNo: "UKMC-47233", speciality: "Obstetrics & Gynaecology", bondType: "PG", bondDurationMonths: 60, bondAmount: 7500000, bondStartDate: "2024-08-15", bondExpectedEndDate: "2029-08-14", bondStatus: "Joined", verificationStatus: "Verified", currentFacilityId: 6, totalServiceDays: 310, extensionDays: 8 },
  { fullName: "Dr. Amit Panwar", gender: "Male", dob: "1995-05-19", mobile: "94105XXX10", email: "amit.panwar@example.in", qualification: "MD (General Medicine)", college: "VCSG Srinagar", university: "HNBUU", yearPassing: 2023, councilRegNo: "UKMC-46120", speciality: "General Medicine", bondType: "PG", bondDurationMonths: 60, bondAmount: 7500000, bondStartDate: "2023-11-01", bondExpectedEndDate: "2028-10-31", bondStatus: "Absent", verificationStatus: "Verified", currentFacilityId: 18, totalServiceDays: 600, extensionDays: 40 },
  { fullName: "Dr. Shalini Tiwari", gender: "Female", dob: "1999-08-08", mobile: "94105XXX11", email: "shalini.t@example.in", qualification: "MBBS", college: "GMC Almora", university: "HNBUU", yearPassing: 2024, councilRegNo: "UKMC-48312", speciality: "General Medicine (MBBS)", bondType: "UG", bondDurationMonths: 36, bondAmount: 2000000, bondStartDate: "2025-03-01", bondExpectedEndDate: "2028-02-29", bondStatus: "NotJoined", verificationStatus: "Pending", currentFacilityId: 15, totalServiceDays: 0, extensionDays: 0 },
  { fullName: "Dr. Deepak Budhathoki", gender: "Male", dob: "1992-10-10", mobile: "94105XXX12", email: "deepak.b@example.in", qualification: "MD (Community Medicine)", college: "GMC Haldwani", university: "HNBUU", yearPassing: 2022, councilRegNo: "UKMC-44100", speciality: "Community Medicine", bondType: "PG", bondDurationMonths: 60, bondAmount: 5000000, bondStartDate: "2022-09-01", bondExpectedEndDate: "2027-08-31", bondStatus: "BondBreak", verificationStatus: "Verified", currentFacilityId: 17, totalServiceDays: 400, extensionDays: 0, penaltyAmount: 5000000, penaltyPaid: 500000 },
];

function dstr(offsetDays: number) {
  const d = new Date();
  d.setDate(d.getDate() - offsetDays);
  return d.toISOString().slice(0, 10);
}

export function buildSeed(ins: Ins) {
  {
    ins("facilities", FACILITIES);
    ins("doctors", DOCTORS.map((d) => ({ ...d, documents: { bondAgreement: "uploaded", degree: "uploaded", councilCert: "uploaded", postingOrder: "uploaded" }, photoUrl: "" })));

    // Postings + joinings
    const postingRows = DOCTORS.map((d, i) => ({
      doctorId: i + 1,
      facilityId: (d.currentFacilityId as number) || 1,
      orderNo: `UK/DME/2024/Post/${1000 + i}`,
      orderDate: d.bondStartDate,
      joiningDeadline: d.bondStartDate,
      status: ["NotJoined", "Posted"].includes(d.bondStatus as string) ? "Ordered" : "Joined",
      orderedBy: "Director, Medical Education",
      preferenceRank: (i % 3) + 1,
      remarks: "Hill posting as per bond roster",
    }));
    ins("postings", postingRows);
    ins("joinings", 
      DOCTORS.map((d, i) => ({
        doctorId: i + 1,
        postingId: i + 1,
        facilityId: (d.currentFacilityId as number) || 1,
        joiningDate: ["NotJoined", "Posted"].includes(d.bondStatus as string) ? null : d.bondStartDate,
        reportUrl: "joining-report.pdf",
        status: ["NotJoined", "Posted"].includes(d.bondStatus as string) ? "Pending" : "Approved",
        verifiedBy: "MOIC + CMO",
        remarks: "Joined via portal",
      })).filter((j) => j.joiningDate)
    );

    // Attendance last 7 days for joined doctors
    const attRows: any[] = [];
    const joinedIdx = [0, 1, 2, 3, 5, 6, 7, 8, 9];
    for (const di of joinedIdx) {
      for (let k = 0; k < 7; k++) {
        let status = "Present";
        if (di === 6 && k < 2) status = "Leave";
        if (di === 9 && k < 4) status = "Absent";
        if (di === 1 && k === 3) status = "Absent";
        attRows.push({
          doctorId: di + 1,
          facilityId: (DOCTORS[di].currentFacilityId as number) || 1,
          date: dstr(k),
          status,
          checkInTime: status === "Present" ? "09:1" + (di % 9) : null,
          checkOutTime: status === "Present" ? "16:3" + (di % 9) : null,
          gpsLat: 30.4 + di * 0.01,
          gpsLng: 79.2 + di * 0.01,
          geoFenced: status === "Present",
          livenessScore: 94 + (di % 5),
          isOfflineSync: di === 0 && k === 5,
          dutyType: ["OPD", "Emergency", "Ward", "Night", "OnCall", "OT", "FieldCamp"][((di + k) % 7)] as string,
          certified: k > 1,
          certifiedBy: "MOIC",
        });
      }
    }
    ins("attendance", attRows);

    ins("dutyRoster", [
      { facilityId: 6, doctorId: 9, date: new Date().toISOString().slice(0, 10), shift: "Morning", dutyType: "OPD", notes: "OPD 1-4 + Ward round" },
      { facilityId: 6, doctorId: 9, date: new Date().toISOString().slice(0, 10), shift: "Night", dutyType: "Emergency", notes: "Night emergency on-call" },
      { facilityId: 5, doctorId: 3, date: new Date().toISOString().slice(0, 10), shift: "Morning", dutyType: "OT", notes: "OT list: 4 cases" },
      { facilityId: 16, doctorId: 4, date: new Date().toISOString().slice(0, 10), shift: "Morning", dutyType: "OPD", notes: "Surgery OPD" },
      { facilityId: 3, doctorId: 1, date: new Date().toISOString().slice(0, 10), shift: "Evening", dutyType: "Ward", notes: "Ward + telemedicine" },
    ]);

    ins("leaves", [
      { doctorId: 7, facilityId: 7, leaveType: "EL", fromDate: dstr(1), toDate: dstr(0), days: 2, reason: "Family function at Dehradun", status: "Approved", approvedBy: "CMO Chamoli", affectsBond: true, extensionDays: 2 },
      { doctorId: 10, facilityId: 18, leaveType: "CL", fromDate: dstr(5), toDate: dstr(5), days: 1, reason: "Personal", status: "Pending", approvedBy: null, affectsBond: false, extensionDays: 0 },
      { doctorId: 2, facilityId: 8, leaveType: "ML", fromDate: dstr(20), toDate: dstr(14), days: 7, reason: "Viral fever, certificate attached", status: "Approved", approvedBy: "MS Gopeshwar", affectsBond: true, extensionDays: 7 },
      { doctorId: 6, facilityId: 10, leaveType: "Maternity", fromDate: "2024-05-01", toDate: "2024-10-28", days: 180, reason: "Maternity leave as per rules (bond extended pro-rata)", status: "Approved", approvedBy: "DME", affectsBond: true, extensionDays: 90 },
    ]);

    ins("performanceReports", 
      [1, 2, 3, 4, 6, 9, 10].map((did, i) => ({
        doctorId: did,
        facilityId: (DOCTORS[did - 1].currentFacilityId as number) || 1,
        month: new Date().getMonth() + 1,
        year: new Date().getFullYear(),
        opdCount: 420 + i * 137,
        ipdCount: 28 + i * 9,
        emergencies: 35 + i * 11,
        deliveries: did === 9 ? 42 : 3 + i,
        surgeries: [3, 4, 9].includes(did) ? 18 + i * 4 : 1 + i,
        referrals: 8 + i * 2,
        camps: 1 + (i % 3),
        telemedicine: 22 + i * 7,
        remarks: "Verified by MOIC",
        verifiedBy: "MOIC",
      }))
    );

    ins("inspections", [
      { facilityId: 4, inspectedBy: "Dr. B.S. Rawat", role: "CMO", date: dstr(6), presentCount: 0, absentCount: 1, rating: 2, remarks: "PHC Mori found locked at 11 AM. MO absent, pharmacist present. Long-vacant specialist post flagged.", photoUrl: "", followUp: "Show-cause to doctor; request reliever posting" },
      { facilityId: 7, inspectedBy: "State Nodal Team", role: "State", date: dstr(12), presentCount: 2, absentCount: 0, rating: 4, remarks: "CHC Joshimath OPD running well. Accommodation needs repair before winter.", photoUrl: "", followUp: "PWD estimate for barracks" },
      { facilityId: 18, inspectedBy: "Dr. L. Martolia", role: "CMO", date: dstr(3), presentCount: 0, absentCount: 1, rating: 2, remarks: "Doctor absent 4th consecutive day without approved leave. Absentee alert escalated.", photoUrl: "", followUp: "Notice + bond extension initiated" },
    ]);

    ins("grievances", [
      { doctorId: 1, facilityId: 3, category: "Accommodation", subject: "No running water in PHC Harsil residential quarter", description: "Handpump frozen; request repair + room heater before snowfall.", status: "InProgress", priority: "High", response: "CMO forwarded to PWD; interim arrangement ordered." },
      { doctorId: 2, facilityId: 8, category: "StaffShortage", subject: "Single pharmacist for night emergency at Badrinath", description: "Request one more staff nurse for yatra season.", status: "Open", priority: "Medium", response: null },
      { doctorId: 10, facilityId: 18, category: "Safety", subject: "No boundary wall / night security at Munsyari PHC", description: "Request security guard for night duty safety.", status: "Open", priority: "High", response: null },
    ]);

    ins("bondEvents", [
      { doctorId: 8, eventType: "NOC", eventDate: "2025-07-05", daysExtended: 45, penaltyAmount: 0, paymentStatus: "NA", remarks: "Bond completed. NOC issued, originals released.", createdBy: "HR Section" },
      { doctorId: 12, eventType: "BondBreak", eventDate: dstr(30), daysExtended: 0, penaltyAmount: 5000000, paymentStatus: "Partial", remarks: "Resigned without completing PG bond. Legal notice UK/DME/Legal/55/2025.", createdBy: "DME" },
      { doctorId: 10, eventType: "Absence", eventDate: dstr(2), daysExtended: 4, penaltyAmount: 0, paymentStatus: "NA", remarks: "Unauthorised absence 4 days. Extension + show-cause.", createdBy: "CMO Pithoragarh" },
      { doctorId: 1, eventType: "Extension", eventDate: dstr(10), daysExtended: 12, penaltyAmount: 0, paymentStatus: "NA", remarks: "Extension due to EL + ML beyond admissible limit.", createdBy: "HR Section" },
    ]);

    ins("transfers", [
      { doctorId: 4, fromFacilityId: 10, toFacilityId: 16, orderNo: "UK/DME/Transfer/2024/88", orderDate: "2024-09-10", reason: "Administrative", status: "Joined", remarks: "Surgery specialist to Pithoragarh against vacant post" },
      { doctorId: 9, fromFacilityId: 5, toFacilityId: 6, orderNo: "UK/DHS/Dep/2025/12", orderDate: dstr(40), reason: "Deputation", status: "Joined", remarks: "Deputed for yatra-season emergency cover" },
    ]);

    ins("notifications", [
      { recipientRole: "doctor", recipientId: 5, channel: "WhatsApp", title: "Joining deadline reminder", message: "Dr. Kavita Joshi, please join PHC Mori within 7 days (Order UK/DME/2024/Post/1004). OTP login → Joining module." },
      { recipientRole: "district", recipientId: 0, channel: "SMS", title: "Absentee alert: Munsyari PHC", message: "Dr. Amit Panwar absent 4 days without approved leave. Action required — CMO Pithoragarh." },
      { recipientRole: "state", recipientId: 0, channel: "Email", title: "Long-vacant posts flagged", message: "PHC Mori, PHC Jageshwar, CHC Chaukori have zero MOs for >90 days. Priority posting suggested." },
      { recipientRole: "doctor", recipientId: 8, channel: "InApp", title: "Bond completion congratulations", message: "Dr. Harish Negi — bond completed. Collect NOC from HR section." },
      { recipientRole: "doctor", recipientId: 12, channel: "Email", title: "Bond recovery notice", message: "Penalty ₹50,00,000; paid ₹5,00,000. Balance recovery under legal notice." },
    ]);

    ins("auditLogs", [
      { actorName: "DME Admin", actorRole: "state", action: "Posting order issued", entity: "postings", entityId: 5, details: "Dr. Kavita Joshi → PHC Mori (Very Difficult, 135 km)" },
      { actorName: "MOIC Bhatwari", actorRole: "institution", action: "Attendance certified", entity: "attendance", entityId: 1, details: "Monthly certification for Harsil PHC" },
      { actorName: "CMO Pithoragarh", actorRole: "district", action: "Absentee flagged", entity: "doctors", entityId: 10, details: "4-day unauthorised absence escalated" },
    ]);

  }
}
