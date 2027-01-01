export type Lang = "en" | "hi";

export const t = (lang: Lang, en: string, hi: string) => (lang === "hi" ? hi : en);

export const STR = {
  appName: { en: "Uttarakhand Bonded Doctor Seva Portal", hi: "उत्तराखण्ड बॉण्डेड चिकित्सक सेवा पोर्टल" },
  tagline: {
    en: "Directorate of Medical Education & Health Services, Uttarakhand — Hill Posting Monitoring",
    hi: "चिकित्सा शिक्षा एवं स्वास्थ्य सेवा महानिदेशालय, उत्तराखण्ड — पर्वतीय तैनाती निगरानी",
  },
};

export const DISTRICTS_HILL = [
  "Uttarkashi",
  "Chamoli",
  "Rudraprayag",
  "Tehri Garhwal",
  "Pauri Garhwal",
  "Almora",
  "Bageshwar",
  "Pithoragarh",
  "Champawat",
  "Nainital (Hill)",
  "Dehradun (Hill)",
];

export const ROLES = [
  { id: "state", en: "State Admin (DME / DHS)", hi: "राज्य प्रशासक" },
  { id: "district", en: "District Admin (CMO)", hi: "जिला प्रशासक (CMO)" },
  { id: "institution", en: "Institution Admin (Principal / MS / MOIC)", hi: "संस्था प्रशासक" },
  { id: "doctor", en: "Bonded Doctor (UG/PG)", hi: "बॉण्डेड चिकित्सक" },
  { id: "hr", en: "HR / Establishment", hi: "एचआर / स्थापना" },
  { id: "vigilance", en: "Inspection / Vigilance Officer", hi: "निरीक्षण / सतर्कता अधिकारी" },
  { id: "public", en: "Public Viewer", hi: "जन दर्शक" },
];
