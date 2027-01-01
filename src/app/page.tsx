"use client";
import { api } from "@/lib/localdb";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";
import { statusColor, terrainBadge, facilityTypeColor } from "@/lib/format";

type Dash = {
  total: number; byType: { bond_type: string; c: number }[]; byStatus: { bond_status: string; c: number }[];
  facilities: { c: number; sanctioned: number; filled: number };
  districtWise: { district: string; facilities: number; sanctioned: number; filled: number; bonded: number }[];
  absent3: { id: number; full_name: string; facility_name: string; district: string; absent_days: number }[];
  completing: { id: number; full_name: string; bond_expected_end_date: string; bond_type: string }[];
  pendingLeaves: number; openGrievances: number;
  perf: { opd: number; ipd: number; emer: number; del: number; surg: number; tele: number };
};

export default function Home() {
  const { lang, showToast } = useApp();
  const [dash, setDash] = useState<Dash | null>(null);
  const [facilities, setFacilities] = useState<never[]>([]);
  const [seeded, setSeeded] = useState(false);

  async function load() {
    try {
      const d = await api("/api/dashboard").then((r) => r.json());
      if (d.total) setDash(d);
      const f = await api("/api/facilities").then((r) => r.json());
      if (f.facilities) setFacilities(f.facilities.slice(0, 8));
    } catch {}
  }
  useEffect(() => { load(); }, []);

  async function seed() {
    showToast(t(lang, "Loading sample data for 5 hill districts…", "5 पर्वतीय जिलों का नमूना डेटा लोड हो रहा…"));
    const r = await api("/api/seed", { method: "POST" }).then((x) => x.json());
    if (r.ok) { setSeeded(true); showToast(t(lang, "Sample data loaded!", "नमूना डेटा लोड हो गया!")); load(); }
    else showToast("Seed failed: " + (r.error || "").slice(0, 120));
  }

  const hillDistricts = ["Uttarkashi", "Chamoli", "Rudraprayag", "Almora", "Pithoragarh"];

  return (
    <div className="space-y-4">
      {/* Hero */}
      <div className="card overflow-hidden">
        <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-green-950 p-4 sm:p-7 text-white relative">
          <div className="absolute right-3 top-3 text-5xl opacity-20">🏔️</div>
          <p className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold">🇮🇳 {t(lang, "Govt. of Uttarakhand • DME + DHS", "उत्तराखण्ड शासन • चिकित्सा शिक्षा + स्वास्थ्य")} </p>
          <h1 className="mt-2 text-xl sm:text-3xl font-extrabold leading-tight">{t(lang, "Bonded Doctor Hill-Monitoring Portal", "बॉण्डेड चिकित्सक पर्वतीय निगरानी पोर्टल")}</h1>
          <p className="mt-1 max-w-2xl text-[12px] sm:text-sm text-slate-300">{t(lang, "One dashboard to track every UG/PG bonded doctor — posting, joining, GPS attendance, roster, leave, performance, bond completion & penalty — across Uttarkashi, Chamoli, Rudraprayag, Tehri, Pauri, Almora, Bageshwar, Pithoragarh, Champawat & hill Nainital/Dehradun.", "प्रत्येक यूजी/पीजी बॉण्डेड चिकित्सक की तैनाती, जॉइनिंग, जीपीएस उपस्थिति, रोस्टर, अवकाश, प्रदर्शन, बॉण्ड पूर्णता व शास्ति — एक ही डैशबोर्ड पर।")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/dashboard" className="btn btn-orange">📊 {t(lang, "Open Command Centre", "कमांड सेंटर खोलें")}</Link>
            <Link href="/attendance" className="btn bg-white text-slate-900 hover:bg-slate-100">📍 {t(lang, "Mark Attendance", "उपस्थिति दर्ज करें")}</Link>
            <Link href="/reports" className="btn border border-white/30 text-white hover:bg-white/10">📚 {t(lang, "SRS & Roadmap", "एसआरएस व रोडमैप")}</Link>
            {!dash?.total && <button onClick={seed} className="btn bg-green-600 text-white hover:bg-green-500">🌱 {t(lang, "Load Sample Data (5 districts)", "नमूना डेटा लोड करें (5 जिले)")}</button>}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-bold">
            {hillDistricts.map((d) => <span key={d} className="rounded-full bg-white/10 px-2 py-0.5">📍 {d}</span>)}
            <span className="rounded-full bg-white/10 px-2 py-0.5">+ 6 more hill areas</span>
          </div>
        </div>
        {/* KPI strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 p-3 sm:p-4">
          {[
            { label: t(lang, "Bonded doctors", "बॉण्डेड चिकित्सक"), v: dash?.total ?? "—", icon: "👩‍⚕️", bg: "bg-blue-50" },
            { label: t(lang, "Hill facilities", "पर्वतीय सुविधाएँ"), v: dash?.facilities?.c ?? "—", icon: "🏥", bg: "bg-green-50" },
            { label: t(lang, "Absent 3+ days ⚠️", "3+ दिन अनुपस्थित"), v: dash?.absent3?.length ?? "—", icon: "🚨", bg: "bg-red-50" },
            { label: t(lang, "Pending leaves", "लंबित अवकाश"), v: dash?.pendingLeaves ?? "—", icon: "🗓️", bg: "bg-amber-50" },
          ].map((k) => (
            <div key={k.label} className={`rounded-xl border p-3 ${k.bg}`}>
              <p className="text-xl">{k.icon}</p>
              <p className="text-xl sm:text-2xl font-extrabold">{k.v}</p>
              <p className="text-[11px] font-bold text-slate-600">{k.label}</p>
            </div>
          ))}
        </div>
      </div>

      {!dash?.total && (
        <div className="card border-amber-300 bg-amber-50 p-4 text-[13px]">
          <p className="font-extrabold">⚠️ {t(lang, "Database is empty — load sample data to explore the full portal", "डेटाबेस खाली है — पूरा पोर्टल देखने हेतु नमूना डेटा लोड करें")}</p>
          <p className="muted mt-1">{t(lang, "Includes 20 hill facilities + 12 doctors across Uttarkashi, Chamoli, Rudraprayag, Almora, Pithoragarh with attendance, leaves, inspections, grievances & bond cases.", "उत्तरकाशी, चमोली, रुद्रप्रयाग, अल्मोड़ा, पिथौरागढ़ के 20 पर्वतीय संस्थान + 12 चिकित्सक, उपस्थिति, अवकाश, निरीक्षण, शिकायत व बॉण्ड प्रकरण सहित।")}</p>
          <button onClick={seed} className="btn btn-primary mt-2">🌱 {t(lang, "Seed now (one click)", "अभी लोड करें (एक क्लिक)")}</button>
        </div>
      )}

      {/* Status + vacancy */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-4">
          <h2 className="section-title">📊 {t(lang, "Bond status snapshot", "बॉण्ड स्थिति स्नैपशॉट")}</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {dash?.byStatus?.map((s) => (
              <span key={s.bond_status} className={`badge border ${statusColor(s.bond_status)}`}>{s.bond_status}: {s.c}</span>
            )) ?? <p className="muted">—</p>}
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {dash?.byType?.map((s) => (
              <span key={s.bond_type} className="badge border bg-slate-100 text-slate-700">{s.bond_type} bond: {s.c}</span>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            {[
              { l: t(lang, "OPD (yr)", "ओपीडी"), v: dash?.perf?.opd },
              { l: t(lang, "Emergencies", "आपात"), v: dash?.perf?.emer },
              { l: t(lang, "Telemed.", "टेलीमेडि."), v: dash?.perf?.tele },
            ].map((x) => <div key={x.l} className="rounded-xl bg-slate-50 p-2"><p className="text-lg font-extrabold">{x.v?.toLocaleString("en-IN") ?? "—"}</p><p className="text-[11px] font-bold text-slate-500">{x.l}</p></div>)}
          </div>
          <Link href="/dashboard" className="btn btn-ghost mt-3 w-full">→ {t(lang, "Full analytics & heatmap", "पूर्ण विश्लेषण व हीटमैप")}</Link>
        </div>

        <div className="card p-4">
          <h2 className="section-title">🚨 {t(lang, "Absentee alerts (>3 days)", "अनुपस्थिति अलर्ट (>3 दिन)")}</h2>
          <div className="mt-2 space-y-2">
            {dash?.absent3?.length ? dash.absent3.map((a) => (
              <div key={a.id} className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-2.5">
                <span className="text-xl">🔴</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold">{a.full_name}</p>
                  <p className="text-[11px] text-slate-600">{a.facility_name} • {a.district} • {a.absent_days} days absent</p>
                </div>
                <Link href={`/doctors?id=${a.id}`} className="btn btn-ghost !py-1 text-[11px]">View</Link>
              </div>
            )) : <p className="muted">{t(lang, "No critical absenteeism — or data not loaded yet.", "गंभीर अनुपस्थिति नहीं — या डेटा लोड नहीं हुआ।")}</p>}
          </div>
          <h2 className="section-title mt-4">⏳ {t(lang, "Bonds completing in 12 months", "12 माह में पूर्ण होने वाले बॉण्ड")}</h2>
          <div className="mt-1 space-y-1">
            {dash?.completing?.slice(0, 4).map((c) => (
              <div key={c.id} className="flex justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-[12px] font-semibold">
                <span>{c.full_name} <span className="badge ml-1 border bg-white">{c.bond_type}</span></span>
                <span className="text-slate-500">{c.bond_expected_end_date}</span>
              </div>
            )) ?? null}
          </div>
        </div>
      </div>

      {/* Facilities preview */}
      <div className="card p-4">
        <div className="flex items-center justify-between">
          <h2 className="section-title">🏥 {t(lang, "Hill facility vacancy preview (public view)", "पर्वतीय संस्थान रिक्ति पूर्वावलोकन")}</h2>
          <Link href="/facilities" className="text-[12px] font-bold text-orange-700">View all →</Link>
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {facilities.map((f: never) => {
            const x = f as unknown as Record<string, string & number>;
            return (
              <div key={x.id as number} className="rounded-xl border p-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="text-[13px] font-bold">{String(x.name)}</p>
                  <span className={`badge border ${facilityTypeColor(String(x.type))}`}>{String(x.type)}</span>
                  <span className={`badge ${terrainBadge(String(x.terrain_difficulty))}`}>⛰️ {String(x.terrain_difficulty)}</span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500">📍 {String(x.district)} • {String(x.block)} • {String(x.altitude_m)}m • {String(x.distance_from_hq_km)} km from HQ</p>
                <p className="mt-1 text-[12px] font-bold">MO: {String(x.filled_mo)}/{String(x.sanctioned_mo)} • Specialist: {String(x.filled_specialist)}/{String(x.sanctioned_specialist)} {(Number(x.sanctioned_mo) - Number(x.filled_mo) > 0) && <span className="badge ml-1 border bg-red-100 text-red-800">Vacant {Number(x.sanctioned_mo) - Number(x.filled_mo)}</span>}</p>
              </div>
            );
          })}
          {!facilities.length && <p className="muted">Load sample data to see facilities.</p>}
        </div>
      </div>

      {/* Role shortcuts */}
      <div className="card p-4">
        <h2 className="section-title">🧭 {t(lang, "Enter as your role", "अपनी भूमिका से प्रवेश करें")}</h2>
        <div className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2">
          {[
            { r: "/dashboard", t: "State Admin", i: "🏛️" }, { r: "/dashboard", t: "CMO District", i: "📍" },
            { r: "/attendance", t: "Doctor: Attendance", i: "🤳" }, { r: "/leaves", t: "Doctor: Leave", i: "🗓️" },
            { r: "/postings", t: "Posting Orders", i: "📜" }, { r: "/bond", t: "Bond Clearance", i: "✅" },
            { r: "/field", t: "Inspection", i: "🔍" }, { r: "/reports", t: "SRS Docs", i: "📚" },
          ].map((s) => (
            <Link key={s.t} href={s.r} className="rounded-xl border p-3 text-center hover:border-orange-400 hover:bg-orange-50">
              <p className="text-2xl">{s.i}</p><p className="mt-1 text-[12px] font-bold">{s.t}</p>
            </Link>
          ))}
        </div>
        <p className="muted mt-2">🔐 {t(lang, "Production: OTP login (mobile) + role-based access + full audit trail. Demo: switch roles from top bar. DPDP Act 2023 compliant — masked Aadhaar/ABHA only.", "प्रोडक्शन: ओटीपी लॉगिन + भूमिका-आधारित एक्सेस + पूर्ण ऑडिट ट्रेल। डेमो: टॉप बार से भूमिका बदलें। डीपीडीपी 2023 अनुरूप — केवल मास्क्ड आधार/आभा।")}</p>
      </div>
    </div>
  );
}
