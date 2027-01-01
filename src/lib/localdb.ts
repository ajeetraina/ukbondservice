// Browser-side replacement for the former Postgres-backed /api/* routes.
//
// The portal is hosted as a static site, so there is no server. Every table lives in
// localStorage; `api(url, init)` answers the same URLs with the same JSON shapes
// (snake_case rows) that the old route handlers returned, so pages only swap
// `fetch("/api/…")` for `api("/api/…")`. Clear site data (or "Load Sample Data") to reset.
/* eslint-disable @typescript-eslint/no-explicit-any */
import { buildSeed } from "./seed";

type Row = Record<string, any>;
type DB = { tables: Record<string, Row[]>; seq: Record<string, number> };

const KEY = "ukbond-db-v1";

// Column defaults from the original Drizzle schema (snake_case).
const DEFAULTS: Record<string, Row> = {
  facilities: { name_hi: null, block: null, latitude: null, longitude: null, altitude_m: null, terrain_difficulty: "Moderate", distance_from_hq_km: 0, sanctioned_mo: 0, sanctioned_specialist: 0, filled_mo: 0, filled_specialist: 0, address: null, has_accommodation: false, network_status: "2G/4G patchy", cmo_name: null, incharge_name: null, phone: null },
  doctors: { full_name_hi: null, photo_url: null, gender: null, dob: null, email: null, qualification: null, college: null, university: null, year_passing: null, council_reg_no: null, abha_id: null, hpr_id: null, speciality: "General Medicine (MBBS)", bond_type: "UG", bond_duration_months: 24, bond_amount: 2000000, bond_start_date: null, bond_expected_end_date: null, bond_status: "Registered", verification_status: "Pending", documents: {}, current_facility_id: null, total_service_days: 0, extension_days: 0, penalty_amount: 0, penalty_paid: 0, noc_issued: false },
  postings: { order_no: null, order_date: null, joining_deadline: null, status: "Ordered", ordered_by: null, preference_rank: null, remarks: null },
  joinings: { posting_id: null, joining_date: null, report_url: null, status: "Pending", verified_by: null, verified_at: null, remarks: null },
  attendance: { status: "Present", check_in_time: null, check_out_time: null, gps_lat: null, gps_lng: null, geo_fenced: true, photo_url: null, liveness_score: 95, is_offline_sync: false, duty_type: "OPD", certified: false, certified_by: null },
  duty_roster: { shift: "Morning", duty_type: "OPD", notes: null },
  leaves: { facility_id: null, leave_type: "CL", days: 1, reason: null, status: "Pending", approved_by: null, affects_bond: true, extension_days: 0 },
  performance_reports: { opd_count: 0, ipd_count: 0, emergencies: 0, deliveries: 0, surgeries: 0, referrals: 0, camps: 0, telemedicine: 0, remarks: null, verified_by: null },
  inspections: { role: "CMO", present_count: 0, absent_count: 0, rating: 4, remarks: null, photo_url: null, follow_up: null },
  grievances: { facility_id: null, category: "Accommodation", description: null, status: "Open", priority: "Medium", response: null },
  bond_events: { event_date: null, days_extended: 0, penalty_amount: 0, payment_status: "Pending", remarks: null, created_by: null },
  transfers: { from_facility_id: null, order_no: null, order_date: null, reason: "Administrative", status: "Ordered", remarks: null },
  notifications: { recipient_role: null, recipient_id: null, channel: "InApp", message: null, is_read: false },
  audit_logs: { actor_name: null, actor_role: null, entity: null, entity_id: null, details: null },
};

const SEED_TABLE: Record<string, string> = {
  facilities: "facilities", doctors: "doctors", postings: "postings", joinings: "joinings",
  attendance: "attendance", dutyRoster: "duty_roster", leaves: "leaves",
  performanceReports: "performance_reports", inspections: "inspections", grievances: "grievances",
  bondEvents: "bond_events", transfers: "transfers", notifications: "notifications", auditLogs: "audit_logs",
};

const snake = (k: string) => k.replace(/[A-Z]/g, (m) => "_" + m.toLowerCase());

function emptyDb(): DB {
  const tables: Record<string, Row[]> = {};
  const seq: Record<string, number> = {};
  for (const t of Object.keys(DEFAULTS)) { tables[t] = []; seq[t] = 0; }
  return { tables, seq };
}

let cache: DB | null = null;

function save(db: DB) {
  cache = db;
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {}
}

function insert(db: DB, table: string, values: Row): Row {
  const row: Row = { id: ++db.seq[table], ...DEFAULTS[table], created_at: new Date().toISOString() };
  for (const [k, v] of Object.entries(values)) if (v !== undefined) row[snake(k)] = v;
  db.tables[table].push(row);
  return row;
}

function seededDb(): DB {
  const db = emptyDb();
  buildSeed((t, rows) => rows.forEach((r) => insert(db, SEED_TABLE[t], r)));
  return db;
}

function load(): DB {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return (cache = JSON.parse(raw) as DB);
  } catch {}
  const db = seededDb(); // first visit: start with the sample dataset
  save(db);
  return db;
}

// ---- helpers mirroring the SQL -------------------------------------------------

const today = () => new Date().toISOString().slice(0, 10);
const addDays = (iso: string, n: number) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const addMonths = (iso: string, n: number) => { const d = new Date(iso + "T00:00:00Z"); d.setUTCMonth(d.getUTCMonth() + n); return d.toISOString().slice(0, 10); };
const ilike = (v: unknown, q: string) => String(v ?? "").toLowerCase().includes(q.toLowerCase());
const num = (v: unknown) => Number(v) || 0;
const byId = (rows: Row[]) => new Map(rows.map((r) => [r.id, r]));
const desc = (k: string) => (a: Row, b: Row) => (a[k] < b[k] ? 1 : a[k] > b[k] ? -1 : 0);
const countBy = (rows: Row[], k: string) => {
  const m = new Map<unknown, number>();
  rows.forEach((r) => m.set(r[k], (m.get(r[k]) ?? 0) + 1));
  return [...m].map(([v, c]) => ({ [k]: v, c }));
};

function doctorWithFacility(d: Row, fac: Map<unknown, Row>): Row {
  const f = fac.get(d.current_facility_id);
  return { ...d, facility_name: f?.name ?? null, facility_district: f?.district ?? null, facility_type: f?.type ?? null, terrain_difficulty: f?.terrain_difficulty ?? null };
}

function audit(db: DB, v: Row) { insert(db, "audit_logs", v); }

// ---- endpoints -------------------------------------------------------------------

function dashboard(db: DB) {
  const T = db.tables, now = today();
  const fac = byId(T.facilities), doc = byId(T.doctors);
  const week = addDays(now, -7);
  const recentAtt = T.attendance.filter((a) => a.date >= week);

  const recent7Map = new Map<string, Row>();
  recentAtt.forEach((a) => {
    const k = a.date + "|" + a.status;
    const r = recent7Map.get(k) ?? { date: a.date, status: a.status, c: 0 };
    r.c++; recent7Map.set(k, r);
  });

  const districts = [...new Set(T.facilities.map((f) => f.district))].sort();
  const districtWise = districts.map((district) => {
    const fs = T.facilities.filter((f) => f.district === district);
    const ids = new Set(fs.map((f) => f.id));
    return {
      district, facilities: fs.length,
      sanctioned: fs.reduce((s, f) => s + num(f.sanctioned_mo) + num(f.sanctioned_specialist), 0),
      filled: fs.reduce((s, f) => s + num(f.filled_mo) + num(f.filled_specialist), 0),
      bonded: T.doctors.filter((d) => ids.has(d.current_facility_id)).length,
    };
  });

  const absentMap = new Map<string, Row>();
  recentAtt.filter((a) => a.status === "Absent").forEach((a) => {
    const d = doc.get(a.doctor_id), f = fac.get(a.facility_id);
    if (!d || !f) return;
    const k = d.id + "|" + f.id;
    const r = absentMap.get(k) ?? { id: d.id, full_name: d.full_name, mobile: d.mobile, facility_name: f.name, district: f.district, absent_days: 0 };
    r.absent_days++; absentMap.set(k, r);
  });

  const horizon = addMonths(now, 12);
  const completing = T.doctors
    .filter((d) => d.bond_expected_end_date && d.bond_expected_end_date >= now && d.bond_expected_end_date <= horizon)
    .sort((a, b) => (a.bond_expected_end_date < b.bond_expected_end_date ? -1 : 1))
    .slice(0, 20)
    .map(({ id, full_name, bond_expected_end_date, bond_type, current_facility_id }) => ({ id, full_name, bond_expected_end_date, bond_type, current_facility_id }));

  const year = new Date().getFullYear();
  const pr = T.performance_reports.filter((p) => p.year === year);
  const sum = (k: string) => pr.reduce((s, p) => s + num(p[k]), 0);

  return {
    total: T.doctors.length,
    byType: countBy(T.doctors, "bond_type"),
    byStatus: countBy(T.doctors, "bond_status"),
    facilities: {
      c: T.facilities.length,
      sanctioned: T.facilities.reduce((s, f) => s + num(f.sanctioned_mo) + num(f.sanctioned_specialist), 0),
      filled: T.facilities.reduce((s, f) => s + num(f.filled_mo) + num(f.filled_specialist), 0),
    },
    today: countBy(T.attendance.filter((a) => a.date === now), "status"),
    recent7: [...recent7Map.values()].sort((a, b) => (a.date < b.date ? -1 : 1)),
    districtWise,
    speciality: countBy(T.doctors, "speciality").sort((a, b) => b.c - a.c),
    pendingLeaves: T.leaves.filter((l) => l.status === "Pending").length,
    openGrievances: T.grievances.filter((g) => ["Open", "InProgress"].includes(g.status)).length,
    absent3: [...absentMap.values()].filter((r) => r.absent_days >= 3),
    completing,
    perf: { opd: sum("opd_count"), ipd: sum("ipd_count"), emer: sum("emergencies"), del: sum("deliveries"), surg: sum("surgeries"), tele: sum("telemedicine") },
  };
}

function facilitiesGet(db: DB, p: URLSearchParams) {
  const district = p.get("district") || "", type = p.get("type") || "", q = p.get("q") || "";
  const rows = db.tables.facilities
    .filter((f) => (!district || f.district === district) && (!type || f.type === type) && (!q || ilike(f.name, q) || ilike(f.block, q)))
    .sort((a, b) => String(a.district).localeCompare(b.district) || String(a.type).localeCompare(b.type) || String(a.name).localeCompare(b.name))
    .slice(0, 200);
  return { facilities: rows };
}

function doctorsGet(db: DB, p: URLSearchParams) {
  const T = db.tables, fac = byId(T.facilities);
  const id = Number(p.get("id") || 0);
  if (id) {
    const d = T.doctors.find((x) => x.id === id);
    if (!d) return { doctor: null };
    const mine = (t: string) => T[t].filter((r) => r.doctor_id === id);
    return {
      doctor: doctorWithFacility(d, fac),
      attendance: mine("attendance").sort(desc("date")).slice(0, 14),
      leaves: mine("leaves").sort(desc("from_date")).slice(0, 10),
      performance: mine("performance_reports").sort((a, b) => b.year - a.year || b.month - a.month).slice(0, 6),
      events: mine("bond_events").sort(desc("event_date")).slice(0, 10),
      postings: mine("postings").sort(desc("id")).slice(0, 5).map((r) => ({ ...r, facility_name: fac.get(r.facility_id)?.name ?? null })),
    };
  }
  const q = p.get("q") || "", district = p.get("district") || "", bondType = p.get("bondType") || "", status = p.get("status") || "";
  const rows = T.doctors
    .map((d) => doctorWithFacility(d, fac))
    .filter((d) =>
      (!q || ilike(d.full_name, q) || ilike(d.council_reg_no, q) || ilike(d.speciality, q) || ilike(d.mobile, q)) &&
      (!bondType || d.bond_type === bondType) && (!status || d.bond_status === status) && (!district || d.facility_district === district))
    .sort((a, b) => a.id - b.id)
    .slice(0, 200);
  return { doctors: rows };
}

function doctorsPost(db: DB, b: Row) {
  insert(db, "doctors", {
    fullName: b.fullName, fullNameHi: b.fullNameHi ?? null, gender: b.gender ?? null, dob: b.dob ?? null, mobile: b.mobile,
    email: b.email ?? null, qualification: b.qualification ?? "MBBS", college: b.college ?? null, university: b.university ?? null,
    yearPassing: b.yearPassing ? Number(b.yearPassing) : null, councilRegNo: b.councilRegNo ?? null, abhaId: b.abhaId ?? null,
    hprId: b.hprId ?? null, speciality: b.speciality ?? "General Medicine (MBBS)", bondType: b.bondType ?? "UG",
    bondDurationMonths: Number(b.bondDurationMonths) || 36, bondAmount: Number(b.bondAmount) || 2000000,
    bondStartDate: b.bondStartDate ?? null, bondExpectedEndDate: b.bondExpectedEndDate ?? null,
    bondStatus: b.bondStatus ?? "Registered", verificationStatus: b.verificationStatus ?? "Pending",
    documents: b.documents ?? {}, currentFacilityId: b.currentFacilityId ? Number(b.currentFacilityId) : null,
  });
  audit(db, { actorName: b.createdBy ?? "HR Section", actorRole: "hr", action: "Doctor registered", entity: "doctors", details: "Registered " + b.fullName });
  return { ok: true };
}

function doctorsPatch(db: DB, b: Row) {
  const id = Number(b.id);
  const d = db.tables.doctors.find((x) => x.id === id);
  if (!id || !d) return null;
  if (b.verificationStatus) d.verification_status = b.verificationStatus;
  if (b.bondStatus) d.bond_status = b.bondStatus;
  if (b.currentFacilityId) d.current_facility_id = Number(b.currentFacilityId);
  if (b.extensionDays !== undefined) d.extension_days = Number(b.extensionDays);
  if (b.nocIssued !== undefined) d.noc_issued = b.nocIssued;
  if (b.penaltyPaid !== undefined) d.penalty_paid = Number(b.penaltyPaid);
  audit(db, { actorName: b.actorName ?? "Admin", actorRole: b.actorRole ?? "state", action: "Doctor updated: " + (b.bondStatus ?? b.verificationStatus ?? "edit"), entity: "doctors", entityId: id, details: JSON.stringify(b).slice(0, 500) });
  return { ok: true };
}

const RECORD_TABLE: Record<string, string> = {
  attendance: "attendance", leaves: "leaves", performance: "performance_reports",
  grievances: "grievances", inspections: "inspections", postings: "postings",
  joinings: "joinings", bond_events: "bond_events", transfers: "transfers",
  notifications: "notifications", roster: "duty_roster", audit: "audit_logs",
};

function recordsGet(db: DB, p: URLSearchParams) {
  const T = db.tables, fac = byId(T.facilities), doc = byId(T.doctors);
  const table = RECORD_TABLE[p.get("type") || "attendance"] ?? "attendance";
  const limit = Math.min(200, Number(p.get("limit") || 60));
  const doctorId = p.get("doctorId"), facilityId = p.get("facilityId");
  let rows = T[table].slice();
  if (doctorId && ["attendance", "leaves", "performance_reports", "grievances", "bond_events", "transfers"].includes(table))
    rows = rows.filter((r) => r.doctor_id === Number(doctorId));
  if (facilityId && ["attendance", "leaves", "performance_reports", "inspections", "grievances", "duty_roster"].includes(table))
    rows = rows.filter((r) => r.facility_id === Number(facilityId));

  const withDoc = ["attendance", "leaves", "performance_reports", "grievances", "postings", "transfers", "bond_events", "duty_roster", "joinings"].includes(table);
  const withFac = ["attendance", "leaves", "performance_reports", "inspections", "postings", "duty_roster", "joinings"].includes(table);
  rows = rows.map((r) => ({
    ...r,
    ...(withDoc ? { doctor_name: doc.get(r.doctor_id)?.full_name ?? null } : {}),
    ...(withFac ? { facility_name: fac.get(r.facility_id)?.name ?? null } : {}),
    ...(table === "inspections" ? { district: fac.get(r.facility_id)?.district ?? null } : {}),
  }));

  if (table === "attendance") rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : b.id - a.id));
  else if (table === "performance_reports") rows.sort((a, b) => b.year - a.year || b.month - a.month);
  else if (table === "inspections" || table === "duty_roster") rows.sort(desc("date"));
  else rows.sort((a, b) => b.id - a.id);
  return { rows: rows.slice(0, limit) };
}

function recordsPost(db: DB, b: Row) {
  const T = db.tables, type = b.type as string;
  const doctor = (id: unknown) => T.doctors.find((d) => d.id === Number(id));
  if (type === "attendance") {
    insert(db, "attendance", { doctorId: Number(b.doctorId), facilityId: Number(b.facilityId), date: b.date, status: b.status, checkInTime: b.checkInTime ?? null, checkOutTime: b.checkOutTime ?? null, gpsLat: b.gpsLat ? Number(b.gpsLat) : null, gpsLng: b.gpsLng ? Number(b.gpsLng) : null, geoFenced: b.geoFenced ?? true, livenessScore: Number(b.livenessScore) || 96, isOfflineSync: b.isOfflineSync ?? false, dutyType: b.dutyType ?? "OPD" });
  } else if (type === "leave") {
    const days = Math.max(1, Math.round((new Date(b.toDate).getTime() - new Date(b.fromDate).getTime()) / 86400000) + 1);
    insert(db, "leaves", { doctorId: Number(b.doctorId), facilityId: b.facilityId ? Number(b.facilityId) : null, leaveType: b.leaveType, fromDate: b.fromDate, toDate: b.toDate, days, reason: b.reason ?? null, status: "Pending" });
  } else if (type === "leave-status") {
    const l = T.leaves.find((x) => x.id === Number(b.id));
    if (l) {
      Object.assign(l, { status: b.status, approved_by: b.approvedBy ?? null, extension_days: Number(b.extensionDays) || 0 });
      const d = doctor(l.doctor_id);
      if (d && b.status === "Approved" && Number(b.extensionDays) > 0) d.extension_days = num(d.extension_days) + Number(b.extensionDays);
    }
  } else if (type === "performance") {
    insert(db, "performance_reports", { doctorId: Number(b.doctorId), facilityId: Number(b.facilityId), month: Number(b.month), year: Number(b.year), opdCount: num(b.opdCount), ipdCount: num(b.ipdCount), emergencies: num(b.emergencies), deliveries: num(b.deliveries), surgeries: num(b.surgeries), referrals: num(b.referrals), camps: num(b.camps), telemedicine: num(b.telemedicine), remarks: b.remarks ?? null });
  } else if (type === "grievance") {
    insert(db, "grievances", { doctorId: Number(b.doctorId), facilityId: b.facilityId ? Number(b.facilityId) : null, category: b.category, subject: b.subject, description: b.description ?? null, priority: b.priority ?? "Medium" });
  } else if (type === "grievance-status") {
    const g = T.grievances.find((x) => x.id === Number(b.id));
    if (g) Object.assign(g, { status: b.status, response: b.response ?? null });
  } else if (type === "inspection") {
    insert(db, "inspections", { facilityId: Number(b.facilityId), inspectedBy: b.inspectedBy, role: b.role ?? "CMO", date: b.date, presentCount: num(b.presentCount), absentCount: num(b.absentCount), rating: Number(b.rating) || 4, remarks: b.remarks ?? null, followUp: b.followUp ?? null });
  } else if (type === "posting") {
    insert(db, "postings", { doctorId: Number(b.doctorId), facilityId: Number(b.facilityId), orderNo: b.orderNo, orderDate: b.orderDate, joiningDeadline: b.joiningDeadline, status: "Ordered", orderedBy: b.orderedBy ?? "DME", remarks: b.remarks ?? null });
    const d = doctor(b.doctorId);
    if (d) Object.assign(d, { bond_status: "Posted", current_facility_id: Number(b.facilityId) });
  } else if (type === "joining") {
    insert(db, "joinings", { doctorId: Number(b.doctorId), postingId: b.postingId ? Number(b.postingId) : null, facilityId: Number(b.facilityId), joiningDate: b.joiningDate, reportUrl: "joining-report.pdf", status: "Pending", verifiedBy: null, remarks: b.remarks ?? null });
  } else if (type === "joining-verify") {
    const j = T.joinings.find((x) => x.id === Number(b.id));
    if (j) {
      Object.assign(j, { status: b.status, verified_by: b.verifiedBy ?? null });
      const d = doctor(j.doctor_id);
      if (d && b.status === "Approved") d.bond_status = "Joined";
    }
  } else if (type === "bond_event") {
    insert(db, "bond_events", { doctorId: Number(b.doctorId), eventType: b.eventType, eventDate: b.eventDate, daysExtended: num(b.daysExtended), penaltyAmount: num(b.penaltyAmount), paymentStatus: b.paymentStatus ?? "Pending", remarks: b.remarks ?? null, createdBy: b.createdBy ?? null });
    const d = doctor(b.doctorId);
    if (d && b.eventType === "BondBreak") Object.assign(d, { bond_status: "BondBreak", penalty_amount: num(b.penaltyAmount) });
    if (d && b.eventType === "Extension") d.extension_days = num(d.extension_days) + num(b.daysExtended);
  } else if (type === "transfer") {
    insert(db, "transfers", { doctorId: Number(b.doctorId), fromFacilityId: b.fromFacilityId ? Number(b.fromFacilityId) : null, toFacilityId: Number(b.toFacilityId), orderNo: b.orderNo, orderDate: b.orderDate, reason: b.reason ?? "Administrative", status: "Ordered", remarks: b.remarks ?? null });
  } else if (type === "certify") {
    T.attendance.forEach((a) => {
      if (a.doctor_id === Number(b.doctorId) && a.date >= b.fromDate && a.date <= b.toDate) Object.assign(a, { certified: true, certified_by: b.certifiedBy ?? "MOIC" });
    });
  } else if (type === "notify-read") {
    const n = T.notifications.find((x) => x.id === Number(b.id));
    if (n) n.is_read = true;
  } else if (type === "notify") {
    insert(db, "notifications", { recipientRole: b.recipientRole ?? "doctor", recipientId: b.recipientId ? Number(b.recipientId) : null, channel: b.channel ?? "InApp", title: b.title, message: b.message ?? null });
  }
  audit(db, { actorName: b.actorName ?? "Portal User", actorRole: b.actorRole ?? "state", action: "Action: " + type, entity: type, details: JSON.stringify(b).slice(0, 400) });
  return { ok: true };
}

// ---- router ----------------------------------------------------------------------

function route(url: string, init?: RequestInit): { status: number; body: unknown } {
  const u = new URL(url, "http://local");
  const method = (init?.method || "GET").toUpperCase();
  const body = init?.body ? JSON.parse(String(init.body)) : {};
  const p = u.searchParams;

  if (u.pathname === "/api/seed") {
    const db = seededDb();
    save(db);
    return { status: 200, body: { ok: true, facilities: db.tables.facilities.length, doctors: db.tables.doctors.length } };
  }

  const db = load();
  const write = method !== "GET";
  let out: unknown;
  switch (u.pathname) {
    case "/api/health": out = { ok: true }; break;
    case "/api/dashboard": out = dashboard(db); break;
    case "/api/facilities": out = facilitiesGet(db, p); break;
    case "/api/doctors":
      out = method === "POST" ? doctorsPost(db, body) : method === "PATCH" ? doctorsPatch(db, body) : doctorsGet(db, p);
      if (out === null) return { status: 400, body: { ok: false } };
      break;
    case "/api/records": out = write ? recordsPost(db, body) : recordsGet(db, p); break;
    default: return { status: 404, body: { error: "Not found" } };
  }
  if (write) save(db);
  return { status: 200, body: out };
}

/** Drop-in replacement for `fetch("/api/…")`: same URLs, same JSON responses, no server. */
export async function api(url: string, init?: RequestInit): Promise<Response> {
  let res: { status: number; body: unknown };
  try { res = route(url, init); } catch (e) { res = { status: 500, body: { ok: false, error: String(e) } }; }
  // Return a deep copy so callers can't mutate the in-memory tables.
  return new Response(JSON.stringify(res.body), { status: res.status, headers: { "Content-Type": "application/json" } });
}
