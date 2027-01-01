"use client";
import { useState } from "react";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";

const TABS = ["SRS", "Stories", "Schema", "Screens", "Flows", "Tech", "Data", "Roadmap", "Security"];

export default function Reports() {
  const { lang } = useApp();
  const [tab, setTab] = useState("SRS");

  return (
    <div className="space-y-3">
      <div className="card p-3">
        <h1 className="section-title">📚 {t(lang, "Deliverables: SRS • Stories • Schema • Wireframes • Workflows • Roadmap • Security", "प्रलेख: एसआरएस • स्टोरी • स्कीमा • वायरफ्रेम • वर्कफ़्लो • रोडमैप • सुरक्षा")}</h1>
        <p className="muted">{t(lang, "Full product-manager + architect pack for the Directorate review meeting. Print to PDF for circulation.", "निदेशालय समीक्षा हेतु पूर्ण दस्तावेज़। PDF प्रिंट करें।")}</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {TABS.map((x) => <button key={x} onClick={() => setTab(x)} className={"btn !px-3 !py-1.5 text-[12px] " + (tab === x ? "btn-primary" : "btn-ghost")}>{x}</button>)}
          <button onClick={() => window.print()} className="btn btn-orange !px-3 !py-1.5 text-[12px]">🖨️ Print / PDF</button>
        </div>
      </div>

      {tab === "SRS" && <SRS />}
      {tab === "Stories" && <Stories />}
      {tab === "Schema" && <SchemaDoc />}
      {tab === "Screens" && <Screens />}
      {tab === "Flows" && <Flows />}
      {tab === "Tech" && <Tech />}
      {tab === "Data" && <DataDoc />}
      {tab === "Roadmap" && <Roadmap />}
      {tab === "Security" && <Security />}
    </div>
  );
}

function H({ children }: { children: React.ReactNode }) {
  return <h2 className="section-title mt-4 first:mt-0">{children}</h2>;
}
function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-1 text-[13px] leading-relaxed text-slate-700">{children}</p>;
}
function Li({ children }: { children: React.ReactNode }) {
  return <li className="ml-4 list-disc text-[13px] leading-relaxed text-slate-700">{children}</li>;
}
function Card({ children }: { children: React.ReactNode }) {
  return <div className="card mt-2 p-4">{children}</div>;
}

function SRS() {
  return (
    <Card>
      <H>1. Software Requirement Specification (SRS) — UK Bond Seva Portal v1.0</H>
      <H>1.1 Purpose & scope</H>
      <P>Centralised, role-based, mobile-first web portal for the Directorate of Medical Education (DME) and Directorate of Health Services (DHS), Uttarakhand, to monitor UG (MBBS) and PG bonded doctors posted in hill districts/facilities. Covers registration → posting → joining → GPS attendance → roster → leave → performance → inspection → grievance → bond completion/penalty/NOC, with analytics, alerts and audit.</P>
      <H>1.2 Stakeholders & roles</H>
      <ul className="mt-1 space-y-0.5"><Li>State Admin (DME/DHS): full visibility, posting policy, escalations, review reports.</Li><Li>District Admin (CMO/DHO): district doctors, verification, absentee action, inspections.</Li><Li>Institution Admin (Principal/MS/MOIC): facility roster, attendance certification, MPR verification, joining verification.</Li><Li>Bonded Doctor (UG/PG): joining, attendance, leave, MPR, grievance, countdown.</Li><Li>HR/Establishment: documents, bond ledger, extensions, penalty/NOC, service record.</Li><Li>Vigilance/Inspection: surprise checks, photo evidence, ratings, follow-ups.</Li><Li>Public Viewer: vacancy/facility directory only (no personal data).</Li></ul>
      <H>1.3 Functional requirements (FR)</H>
      <ul className="mt-1 space-y-0.5">
        <Li>FR-1 Registration: personal + qualification + council reg + masked ABHA/HPR; upload bond/degree/certs/posting/joining; verification workflow (Pending→Verified/Rejected).</Li>
        <Li>FR-2 Facility master: district/block/type/GPS/altitude/terrain/distance-from-HQ; sanctioned vs filled vs vacant by MO & specialist.</Li>
        <Li>FR-3 Posting: order generation against live vacancy, preference rank, joining deadline, SMS/WhatsApp alert; transfer/deputation/relieving with history.</Li>
        <Li>FR-4 Joining: online joining report (photo+GPS), MOIC→CMO approval chain, auto bond-clock start.</Li>
        <Li>FR-5 Attendance: daily GPS geo-fenced (500m) + photo liveness, offline queue + auto-sync, duty types (OPD/Emergency/Night/OnCall/Ward/OT/FieldCamp), monthly MOIC certification; &gt;3-day unapproved absence → auto alert to CMO + Directorate.</Li>
        <Li>FR-6 Leave: CL/EL/ML/Maternity/Paternity/Study/LWP; EL+ auto-extends bond end-date; ledger visible to doctor + HR.</Li>
        <Li>FR-7 Performance: monthly MPR (OPD/IPD/emergency/delivery/surgery/referral/camp/telemedicine), MOIC remark, CMO verify; dashboards.</Li>
        <Li>FR-8 Bond: countdown per doctor; break/resignation/absence/non-joining cases; auto penalty (UG ≈ ₹20L, PG ≈ ₹50–75L per govt rules, configurable); payment tracking; NOC + originals release; legal notice/recovery status.</Li>
        <Li>FR-9 Analytics: state/district/facility dashboards, speciality shortage, zero-doctor heatmap, 3/6/12-month completion lists; CSV/PDF export.</Li>
        <Li>FR-10 Alerts: SMS + Email + WhatsApp + In-App for 8 event types; T-7/T-3/T-1 reminders.</Li>
      </ul>
      <H>1.4 Non-functional requirements (NFR)</H>
      <ul className="mt-1 space-y-0.5"><Li>Mobile-first responsive; works on 2G/3G; text-first pages &lt;150KB; offline attendance queue.</Li><Li>Hindi + English (all labels, SMS templates).</Li><Li>OTP login, RBAC, immutable audit log, DPDP Act 2023 (no full Aadhaar; masked IDs; consent; retention policy).</Li><Li>Availability 99.5%, daily encrypted backups, RPO 24h / RTO 4h.</Li><Li>Integration-ready: REST APIs + webhooks for HRMS, e-Hospital (HMIS), ABDM (ABHA/HPR), state HR/health systems.</Li></ul>
      <H>1.5 Assumptions & constraints</H>
      <P>Bond amounts/durations configurable per latest Govt Orders (UG ≈ 2–3 yrs; PG ≈ 3–5 yrs). Penalty rules table-driven. GPS accuracy depends on device; geo-fence failures fall back to MOIC attestation. Aadhaar eKYC optional via UIDAI — never store full number.</P>
    </Card>
  );
}

function Stories() {
  const stories: [string, string[]][] = [
    ["State Admin (DME/DHS)", ["As State Admin I can see joined vs not-joined, present today, absent 3+ days, and zero-doctor facilities on one map so that review meetings take minutes.", "As State Admin I can export district/speciality shortage to Excel/PDF for the Hon'ble Minister's review.", "As State Admin I get absentee + long-vacancy escalations by SMS/WhatsApp."]],
    ["District Admin (CMO)", ["As CMO I can approve joinings and leaves for my district and see only my facilities.", "As CMO I can file a surprise inspection with photos and trigger a show-cause for absentees.", "As CMO I can request a reliever for a Very-Difficult PHC before winter."]],
    ["Institution (Principal/MS/MOIC)", ["As MOIC I can certify the month's attendance in one click and build tomorrow's OPD/Night/OT roster.", "As MS I can verify a joining report and mark a doctor 'Joined'.", "As Principal I can see PG specialists' OT/surgery output per month."]],
    ["Bonded Doctor (UG/PG)", ["As a doctor in Harsil with no signal I can punch attendance offline and it syncs later.", "As a doctor I can apply for EL with a photo of my certificate and see my bond end-date move automatically.", "As a doctor I can see my bond countdown, raise an accommodation grievance, and download my posting order."]],
    ["HR / Establishment", ["As HR I can verify uploaded bond documents and keep the service ledger (extensions, penalties, NOC).", "As HR I can compute the penalty for a bond-break and track challan payments + legal notice status."]],
    ["Vigilance Officer", ["As Vigilance I can geo-tag a surprise check, rate the facility, and assign a follow-up with a deadline.", "As Vigilance I can list all 4+-day absentees across hill districts this month."]],
    ["Public Viewer", ["As a citizen I can see which PHC/CHC near me has a doctor and what the OPD days are — without seeing any personal data."]],
  ];
  return (
    <Card>
      <H>2. User stories (acceptance-ready)</H>
      {stories.map(([role, arr]) => (
        <div key={role} className="mt-3"><p className="text-[13px] font-extrabold">👤 {role}</p><ul className="mt-1 space-y-0.5">{arr.map((s) => <Li key={s}>{s}</Li>)}</ul></div>
      ))}
      <P>Acceptance example: offline punch → queue badge increments → on reconnect auto-syncs with is_offline_sync=true and audit entry.</P>
    </Card>
  );
}

function SchemaDoc() {
  const tables: [string, string][] = [
    ["facilities", "id, name, name_hi, district, block, type, latitude, longitude, altitude_m, terrain_difficulty, distance_from_hq_km, sanctioned_mo/specialist, filled_mo/specialist, accommodation, network_status, cmo/incharge, phone"],
    ["doctors", "id, full_name(+hi), photo, gender, dob, mobile, email, qualification, college, university, year_passing, council_reg_no, abha_id (masked), hpr_id, speciality, bond_type UG/PG, duration_months, amount, start/expected_end, bond_status, verification_status, documents JSONB, current_facility_id FK, service_days, extension_days, penalty_amount/paid, noc_issued"],
    ["postings", "id, doctor_id FK, facility_id FK, order_no, order_date, joining_deadline, status, ordered_by, preference_rank"],
    ["joinings", "id, doctor_id, posting_id, facility_id, joining_date, report_url, status, verified_by/at"],
    ["attendance", "id, doctor_id, facility_id, date, status, check_in/out, gps_lat/lng, geo_fenced, photo_url, liveness_score, is_offline_sync, duty_type, certified/by"],
    ["duty_roster", "id, facility_id, doctor_id, date, shift, duty_type, notes"],
    ["leaves", "id, doctor_id, facility_id, leave_type, from/to, days, reason, status, approved_by, affects_bond, extension_days"],
    ["performance_reports", "id, doctor_id, facility_id, month/year, opd/ipd/emergencies/deliveries/surgeries/referrals/camps/telemedicine, remarks, verified_by"],
    ["inspections", "id, facility_id, inspected_by, role, date, present/absent counts, rating, remarks, photo_url, follow_up"],
    ["grievances", "id, doctor_id, facility_id, category, subject, description, status, priority, response"],
    ["bond_events", "id, doctor_id, event_type (Extension/Absence/NonJoining/BondBreak/Resignation/Penalty/Payment/NOC/LegalNotice), event_date, days_extended, penalty_amount, payment_status, remarks, created_by"],
    ["transfers", "id, doctor_id, from/to facility, order_no/date, reason, status"],
    ["notifications", "id, recipient_role/id, channel (SMS/Email/WhatsApp/InApp), title, message, is_read, created_at"],
    ["audit_logs", "id, actor_name/role, action, entity, entity_id, details, created_at (append-only)"],
  ];
  return (
    <Card>
      <H>3. Database schema / ER diagram (PostgreSQL + Drizzle ORM)</H>
      <P>Relations: facilities 1—N doctors (via current_facility_id); doctors 1—N postings/joinings/attendance/leaves/performance/bond_events/transfers/grievances; facilities 1—N postings/inspections/roster. ER (text): FACILITIES ||—o&lt; DOCTORS : posts; DOCTORS ||—o&lt; ATTENDANCE : punches; DOCTORS ||—o&lt; LEAVES : applies; DOCTORS ||—o&lt; BOND_EVENTS : ledger.</P>
      <div className="table-wrap mt-2"><table className="grid-table"><thead><tr><th>Table</th><th>Key columns</th></tr></thead><tbody>{tables.map(([n, c]) => <tr key={n}><td className="font-mono font-bold">{n}</td><td>{c}</td></tr>)}</tbody></table></div>
      <P>Indexes: attendance(doctor_id, date), doctors(bond_status, bond_type), facilities(district, type), leaves(status), bond_events(doctor_id). PII: mobile/email encrypted at rest; ABHA/HPR masked display (91-XXXX-••••).</P>
    </Card>
  );
}

function Screens() {
  const screens: [string, string][] = [
    ["01 Landing + State snapshot", "Hero (tricolour), KPI strip, bond-status chips, absentee alerts, 12-mo completion, facility vacancy preview, role shortcuts, seed-data CTA."],
    ["02 OTP Login", "Role picker + mobile + 6-digit OTP (demo 123456), 2G-safe SMS note, DPDP consent line."],
    ["03 Command Centre", "KPI cards, joined/leave/absent bars, district heatmap (fill %), speciality shortage, 7-day trend, 3-day absentee list, 12-mo countdown, Excel/CSV + Print."],
    ["04 Doctors & Bonds", "Search (name/reg/speciality/mobile) + UG/PG + status filters; profile cards with bond progress bar; detail modal: posting, docs verify, attendance, postings, bond events; registration form."],
    ["05 Facilities & Vacancies", "District/type/search filters; ZERO-MO badges; altitude-ladder schematic map; MO & specialist fill bars; hardship posting suggestions."],
    ["06 Posting & Transfer", "3 forms: posting order / online joining / transfer-deputation + tables of orders, joining approvals (Approve/Reject), transfer history; workflow strip."],
    ["07 Attendance & Roster", "Punch card (doctor/facility/duty/status + GPS capture + liveness + offline queue + sync), today glance, duty roster, history + monthly certify."],
    ["08 Leave Management", "Apply form with 7 leave types + bond-effect hints; pending approval queue (Approve+ext / Approve / Reject); leave ledger."],
    ["09 Performance", "Year totals, MPR form (10 indicators), top-OPD chart, doctor-wise service table."],
    ["10 Bond & Clearance", "Per-doctor countdown cards, penalty math + payment buttons, NOC issuance, case recorder, legal/recovery trail."],
    ["11 Inspection & Grievance", "Inspection form (counts, rating slider, photo, follow-up) + log; grievance form (7 categories) + redressal buttons."],
    ["12 Alerts", "Multi-channel inbox (SMS/WhatsApp/Email/InApp), mark-read, test-alert sender, delivery design note."],
    ["13 SRS & Documents (this page)", "All 9 deliverables with print-to-PDF."],
  ];
  return (
    <Card>
      <H>4. Screens + wireframe descriptions (13 screens, mobile-first)</H>
      <div className="table-wrap mt-2"><table className="grid-table"><thead><tr><th># Screen</th><th>Wireframe description</th></tr></thead><tbody>{screens.map(([n, d]) => <tr key={n}><td className="font-bold">{n}</td><td>{d}</td></tr>)}</tbody></table></div>
      <P>Wireframe pattern: top tricolour bar → role switcher → card sections → bottom mobile nav (Home/Doctors/Attend/Facil./Bond/Stats). Every form is single-column on phones, ≤2 taps to primary action, works at 360px width.</P>
    </Card>
  );
}

function Flows() {
  const flows: [string, string[]][] = [
    ["A. Posting flow", ["Vacancy detected (filled<sanctioned, 90+ days vacant flagged) → DME/HR drafts order (preference + hardship weight) → Order issued → SMS/WhatsApp/Email to doctor + CMO + MOIC → T-7/T-3/T-1 joining reminders → Joined (clock starts) / Overdue (escalation + non-joining case)."]],
    ["B. Joining flow", ["Doctor: OTP login → Joining module → select posting → upload report + live photo + GPS → Submit → MOIC verifies (approve/reject + remark) → CMO approves → status=Joined → attendance enabled → audit entries at each step."]],
    ["C. Attendance flow", ["Daily punch (GPS 500m fence + photo liveness) → Present/Absent/Leave/Camp → offline? queue on device : submit → auto-sync worker → MOIC monthly certify → >3-day unapproved absence → auto SMS/WhatsApp to CMO + Directorate + bond-extension draft."]],
    ["D. Leave flow", ["Doctor applies (type + dates + reason + certificate) → MOIC recommends → CMO/DME approves (EL/ML/Study/LWP auto-compute extensionDays) → bond_expected_end += extension → ledger + notification → payroll/HRMS webhook (Phase 2)."]],
    ["E. Bond completion flow", ["Countdown (T-90/T-30/T-7 alerts) → service-days reconciled (joining→relieving minus inadmissible leave + extensions) → HR verifies → NOC generated → originals released (biometric/OTP handover) → audit + ABDM/HRMS closure → alumni record. Break path: show-cause → penalty computed → challan payments → legal notice → recovery status → DRC write-off only per rules."]],
  ];
  return (
    <Card>
      <H>5. Workflow diagrams (text BPMN)</H>
      {flows.map(([h, steps]) => <div key={h} className="mt-3"><p className="text-[13px] font-extrabold">{h}</p>{steps.map((s) => <P key={s}>{s}</P>)}</div>)}
      <P>Escalation matrix: Day 1–3 absence → MOIC calls doctor; Day 4 → CMO notice + Directorate alert; Day 8 → show-cause + bond-extension; Day 15 → non-joining/break proceedings.</P>
    </Card>
  );
}

function Tech() {
  return (
    <Card>
      <H>6. Tech stack • API structure • cloud architecture • integrations</H>
      <H>Stack (this portal)</H>
      <ul className="mt-1"><Li>Frontend: Next.js 16 (App Router) + React 19 + Tailwind 4, bilingual (EN/HI) context, PWA-ready offline queue (localStorage → background sync).</Li><Li>Backend: Next.js Route Handlers (REST), Drizzle ORM + node-postgres, PostgreSQL 15.</Li><Li>Auth: mobile OTP (SMS gateway) + role sessions; RBAC middleware per route; audit_logs append-only.</Li><Li>Attendance fraud controls: GPS fence + photo liveness score + device binding (Phase 2) + MOIC certification.</Li></ul>
      <H>API structure (live in this build)</H>
      <div className="table-wrap mt-2"><table className="grid-table"><thead><tr><th>Endpoint</th><th>Purpose</th></tr></thead><tbody>
        {[["GET /api/dashboard", "Aggregated KPIs, heatmaps, trends, alerts, countdowns"], ["GET /api/doctors (+?id)", "List/search + full profile (attendance, leaves, MPR, events, postings)"], ["POST/PATCH /api/doctors", "Register • verify • status • NOC • payments"], ["GET /api/facilities", "Master + vacancy filters"], ["GET /api/records?type=", "attendance|leaves|performance|grievances|inspections|postings|joinings|bond_events|transfers|notifications|roster|audit"], ["POST /api/records", "All writes above + certify/verify/decide/notify"], ["POST /api/seed", "Load 5-district sample dataset"], ["/api/health", "Uptime probe"]].map(([a, b]) => <tr key={a}><td className="font-mono font-bold">{a}</td><td>{b}</td></tr>)}
      </tbody></table></div>
      <H>Cloud hosting (recommended, NIC/MeitY-empanelled)</H>
      <P>Production: NIC MeghRaj / STQC-audited VPC → Next.js on managed containers (2+ AZ), PostgreSQL managed HA (standby + PITR), Redis for OTP/session rate-limit, S3-compatible object store (encrypted) for documents/photos, SMS (NIC SMS gateway) + Email + WhatsApp Business API, CloudFront-like CDN, WAF + TLS 1.2+, daily snapshots to second region. Staging + production environments; IaC + CI/CD with signed builds.</P>
      <H>Integration-ready</H>
      <ul className="mt-1"><Li>HRMS: posting/joining/leave/bond events via REST webhooks (employee code mapping).</Li><Li>e-Hospital/HMIS: doctor roster + OPD counts reconciled against HMIS (facility code mapping).</Li><Li>ABDM: ABHA/HPR ID verification (masked storage), consent-manager hooks.</Li><Li>State systems: CMO/DG portals SSO (OAuth2/OIDC), SMS gateway, e-Pramaan/MeriPehchaan login (Phase 2).</Li></ul>
    </Card>
  );
}

function DataDoc() {
  return (
    <Card>
      <H>7. Sample data — 5 hill districts (live, seedable)</H>
      <ul className="mt-1"><Li><b>20 facilities:</b> Uttarkashi (DH Uttarkashi, CHC Bhatwari, PHC Harsil 2620m, PHC Mori 0-MO/135km), Chamoli (GMC Gopeshwar, DH Gopeshwar, CHC Joshimath, PHC Badrinath 3100m seasonal, CHC Ghat), Rudraprayag (DH, CHC Ukhimath, PHC Guptkashi), Almora (GMC Almora, CHC Dwarahat, PHC Jageshwar 0-MO), Pithoragarh (DH, CHC Dharchula border, PHC Munsyari 2298m, SDH Berinag, CHC Chaukori 0-MO).</Li><Li><b>12 doctors:</b> 6 UG + 6 PG (Anaesthesia, Surgery, Paediatrics, OBG, Medicine, Community Medicine); statuses cover Joined/Posted/OnLeave/Absent/NotJoined/Completed/BondBreak.</Li><Li><b>60+ attendance punches (7 days), duty roster, 4 leaves, 7 MPRs, 3 inspections, 3 grievances, 4 bond events (incl. ₹50L break + partial payment), 2 transfers, 5 notifications, audit trail.</b></Li><Li>Reload anytime: Home → “Load Sample Data” → POST /api/seed.</Li></ul>
      <H>Terrain legend</H>
      <P>Moderate (&lt;1200m, road-connected) • Difficult (1200–2000m / 30–100km) • Very Difficult (&gt;2000m or &gt;100km / seasonal / border). Distance-from-HQ + altitude + network status drive hardship posting priority.</P>
    </Card>
  );
}

function Roadmap() {
  const rows: [string, string, string][] = [
    ["MVP (0–3 mo) — this build", "Auth+RBAC+HIN/EN, registry + docs verify, facility master + vacancy, posting/joining chain, GPS+photo+offline attendance, roster, leave-with-extension, MPR, inspections, grievances, bond countdown + penalty + NOC, command dashboards, SMS/Email/WhatsApp/InApp, CSV/PDF, audit, seed data.", "Pilot in 5 districts; ≥90% daily punch rate; zero-doctor list in every review."],
    ["Phase 2 (4–9 mo)", "PWA + native device binding + true liveness SDK, e-Pramaan/MeriPehchaan SSO, HRMS + e-Hospital + ABDM live sync, payroll-linked extensions, GIS map (Survey of India tiles), supervisor mobile app, IVRS fallback for 2G, analytics warehouse + CM review deck auto-gen.", "HRMS/HMIS live in 3 districts; SSO on; GIS map live."],
    ["Phase 3 (10–18 mo)", "AI absentee-risk prediction, hardship-incentive engine, telemedicine-load balancing, patient-feedback loop, blockchain-anchored NOCs, open public vacancy API, NMC/UKMC council sync, multi-state replication (HP/J&K/NE hills).", "Absenteeism down 50%; NOCs verifiable; open API published."],
  ];
  return (
    <Card>
      <H>8. Development roadmap</H>
      <div className="table-wrap mt-2"><table className="grid-table"><thead><tr><th>Phase</th><th>Scope</th><th>Exit criteria</th></tr></thead><tbody>{rows.map(([a, b, c]) => <tr key={a}><td className="font-bold">{a}</td><td>{b}</td><td>{c}</td></tr>)}</tbody></table></div>
    </Card>
  );
}

function Security() {
  return (
    <Card>
      <H>9. Security, privacy (DPDP 2023) & backup plan</H>
      <H>Authentication & access</H>
      <ul className="mt-1"><Li>OTP login (rate-limited, 5-min expiry, device fingerprint); sessions HttpOnly+Secure; RBAC on every API (state/district/institution/doctor/hr/vigilance/public); row-level scoping (CMO sees own district).</Li><Li>Passwords (admins): Argon2/bcrypt, MFA for state/HR roles. All writes → audit_logs (who/what/when, immutable, 8-yr retention).</Li></ul>
      <H>DPDP Act 2023 compliance</H>
      <ul className="mt-1"><Li>No full Aadhaar stored — ever. ABHA/HPR stored masked (show last-4 only); consent screen in Hindi+English at registration; purpose-limited use notice.</Li><Li>Data minimisation: public role sees only facility/vacancy aggregates; photos visible only to MOIC/CMO chain.</Li><Li>Rights: access/correction/deletion requests via HR with 30-day SLA; grievance officer + DPO published; breach notification within 72h per rules.</Li></ul>
      <H>Data protection & backup</H>
      <ul className="mt-1"><Li>TLS 1.2+ in transit; AES-256 at rest (DB + object store); KMS-managed keys rotated yearly; PII columns encrypted.</Li><Li>Backups: daily automated + pre-release snapshots, PITR 30 days, cross-region copy, quarterly restore drills; RPO 24h / RTO 4h.</Li><Li>Hardening: WAF, security headers, dependency scanning, yearly STQC/VAPT audit, log integrity hashing for attendance/legal evidence.</Li></ul>
      <H>Low-connectivity safety</H>
      <P>Offline queue is signed per-device; on sync, server re-validates GPS fence + timestamps + liveness before accepting; conflicts flagged to MOIC (never silently overwritten).</P>
    </Card>
  );
}
