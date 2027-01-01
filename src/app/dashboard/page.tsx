"use client";
import { api } from "@/lib/localdb";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";
import { statusColor } from "@/lib/format";

export default function Dashboard() {
  const { lang, role, district, setDistrict, showToast } = useApp();
  const [d, setD] = useState<Record<string, never> | null>(null);

  useEffect(() => {
    api("/api/dashboard").then((r) => r.json()).then(setD).catch(() => {});
  }, []);

  if (!d) return <div className="card p-6 text-center text-sm">⏳ {t(lang, "Loading command centre… (seed data from Home if empty)", "कमांड सेंटर लोड हो रहा…")} <Link href="/" className="font-bold text-orange-700">→ Home</Link></div>;

  const dd = d as unknown as {
    total: number; byType: { bond_type: string; c: number }[]; byStatus: { bond_status: string; c: number }[];
    facilities: { c: number; sanctioned: number; filled: number };
    today: { status: string; c: number }[]; recent7: { date: string; status: string; c: number }[];
    districtWise: { district: string; facilities: number; sanctioned: number; filled: number; bonded: number }[];
    speciality: { speciality: string; c: number }[];
    pendingLeaves: number; openGrievances: number;
    absent3: { id: number; full_name: string; facility_name: string; district: string; absent_days: number }[];
    completing: { id: number; full_name: string; bond_expected_end_date: string; bond_type: string }[];
    perf: { opd: number; ipd: number; emer: number; del: number; surg: number; tele: number };
  };

  const maxSanctioned = Math.max(1, ...dd.districtWise.map((x) => x.sanctioned));
  const filtered = role === "district" ? dd.districtWise.filter((x) => x.district === district) : dd.districtWise;

  const exportCSV = () => {
    const rows = [["District", "Facilities", "Sanctioned", "Filled", "Vacant", "Bonded"], ...dd.districtWise.map((x) => [x.district, x.facilities, x.sanctioned, x.filled, x.sanctioned - x.filled, x.bonded])];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "uk-bond-district-report.csv";
    a.click();
    showToast(t(lang, "Excel/CSV exported ✓", "एक्सेल/CSV निर्यात ✓"));
  };

  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-2 p-3">
        <div>
          <h1 className="section-title">📊 {t(lang, role === "district" ? `District Command — ${district}` : "State Command Centre", role === "district" ? `जिला कमांड — ${district}` : "राज्य कमांड सेंटर")}</h1>
          <p className="muted">{t(lang, "Present today • On leave • Absent • Joining due • Bonds maturing • Vacancy heatmap", "आज उपस्थित • अवकाश • अनुपस्थित • जॉइनिंग शेष • परिपक्व बॉण्ड • रिक्ति हीटमैप")}</p>
        </div>
        <div className="ml-auto flex gap-2">
          {role === "district" && (
            <select value={district} onChange={(e) => setDistrict(e.target.value)} className="input !w-auto">
              {["Uttarkashi", "Chamoli", "Rudraprayag", "Almora", "Pithoragarh", "Tehri Garhwal", "Pauri Garhwal"].map((x) => <option key={x}>{x}</option>)}
            </select>
          )}
          <button onClick={exportCSV} className="btn btn-ghost">⬇️ Excel</button>
          <button onClick={() => window.print()} className="btn btn-ghost">🖨️ PDF</button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {[
          { l: t(lang, "Total bonded", "कुल बॉण्डेड"), v: dd.total, i: "👩‍⚕️", c: "border-l-4 border-l-blue-500" },
          { l: "UG / PG", v: dd.byType.map((x) => `${x.bond_type}:${x.c}`).join("  "), i: "🎓", c: "border-l-4 border-l-purple-500" },
          { l: t(lang, "Posts filled", "भरे पद"), v: `${dd.facilities.filled}/${dd.facilities.sanctioned}`, i: "🏥", c: "border-l-4 border-l-green-500" },
          { l: t(lang, "Grievances open", "शिकायत लंबित"), v: dd.openGrievances, i: "📩", c: "border-l-4 border-l-amber-500" },
        ].map((k) => (
          <div key={k.l} className={`card p-3 ${k.c}`}>
            <p className="text-lg">{k.i}</p>
            <p className="text-lg sm:text-xl font-extrabold">{k.v}</p>
            <p className="text-[11px] font-bold text-slate-500">{k.l}</p>
          </div>
        ))}
      </div>

      {/* Bond status bars */}
      <div className="card p-4">
        <h2 className="section-title">🧾 {t(lang, "Joined vs Not-joined • Present • Leave • Absent", "जॉइन बनाम नॉट-जॉइन • उपस्थित • अवकाश • अनुपस्थित")}</h2>
        <div className="mt-2 space-y-1.5">
          {dd.byStatus.map((s) => (
            <div key={s.bond_status} className="flex items-center gap-2 text-[12px]">
              <span className="w-28 shrink-0 font-bold">{s.bond_status}</span>
              <div className="progress flex-1"><div style={{ width: `${Math.round((s.c / Math.max(1, dd.total)) * 100)}%` }} /></div>
              <span className="w-8 text-right font-extrabold">{s.c}</span>
            </div>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          <span className="badge border bg-white">Completing 3 mo: {dd.completing.filter((c) => new Date(c.bond_expected_end_date).getTime() - Date.now() < 90 * 864e5).length}</span>
          <span className="badge border bg-white">6 mo: {dd.completing.filter((c) => new Date(c.bond_expected_end_date).getTime() - Date.now() < 180 * 864e5).length}</span>
          <span className="badge border bg-white">12 mo: {dd.completing.length}</span>
          <Link href="/bond" className="badge border bg-green-700 text-white">→ Bond clearance</Link>
        </div>
      </div>

      {/* District map table + heatmap */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="card p-4">
          <h2 className="section-title">🗺️ {t(lang, "District-wise filled vs vacant (heatmap)", "जिलेवार भरे बनाम रिक्त (हीटमैप)")}</h2>
          <div className="mt-2 space-y-2">
            {filtered.map((x) => {
              const pct = Math.round((x.filled / Math.max(1, x.sanctioned)) * 100);
              const vacant = x.sanctioned - x.filled;
              const color = pct < 40 ? "from-red-500 to-red-400" : pct < 65 ? "from-amber-500 to-amber-400" : "from-green-600 to-green-400";
              return (
                <div key={x.district} className={`rounded-xl border p-2.5 ${vacant >= 4 ? "border-red-300 bg-red-50" : "bg-white"}`}>
                  <div className="flex items-center justify-between text-[12px] font-bold">
                    <span>📍 {x.district} <span className="font-normal text-slate-500">({x.facilities} facil.)</span></span>
                    <span>{x.filled}/{x.sanctioned} • <span className="text-red-700">{vacant} vacant</span></span>
                  </div>
                  <div className="progress mt-1.5"><div className={`bg-gradient-to-r ${color}`} style={{ width: `${pct}%` }} /></div>
                  <p className="mt-1 text-[11px] text-slate-500">Bonded posted: {x.bonded} • Fill {pct}% {vacant >= 4 && "• 🔥 Priority hill-vacancy zone"}</p>
                </div>
              );
            })}
          </div>
        </div>
        <div className="space-y-3">
          <div className="card p-4">
            <h2 className="section-title">🩺 {t(lang, "Speciality shortage (hill districts)", "विशेषज्ञ कमी (पर्वतीय जिले)")}</h2>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {dd.speciality.map((s) => <span key={s.speciality} className="badge border bg-slate-50">{s.speciality}: {s.c}</span>)}
            </div>
            <p className="muted mt-2">⚠️ Anaesthesia / Surgery / OBG / Paediatrics singletons in Chamoli & Pithoragarh — deputation roster suggested. See Posting module.</p>
          </div>
          <div className="card p-4">
            <h2 className="section-title">📅 {t(lang, "Last 7 days attendance trend", "7-दिन उपस्थिति प्रवृत्ति")}</h2>
            <div className="mt-2 flex items-end gap-1.5 h-24">
              {(() => {
                const byDate: Record<string, Record<string, number>> = {};
                dd.recent7.forEach((r) => { byDate[r.date] = byDate[r.date] || {}; byDate[r.date][r.status] = r.c; });
                return Object.entries(byDate).slice(-7).map(([dt, v]) => {
                  const p = v.Present || 0, a = (v.Absent || 0) + (v.Leave || 0);
                  const h1 = Math.min(90, p * 10), h2 = Math.min(90, a * 10);
                  return (
                    <div key={dt} className="flex-1 text-center">
                      <div className="flex items-end justify-center gap-0.5">
                        <div className="w-4 rounded-t bg-green-500" style={{ height: h1 }} title={`Present ${p}`} />
                        <div className="w-4 rounded-t bg-red-400" style={{ height: h2 }} title={`Absent/Leave ${a}`} />
                      </div>
                      <p className="mt-1 text-[9px] font-bold text-slate-500">{dt.slice(5)}</p>
                    </div>
                  );
                });
              })()}
            </div>
            <p className="muted mt-1">🟩 Present &nbsp; 🟥 Absent/Leave &nbsp; • &gt;3-day absence auto-escalates to CMO + Directorate (SMS/WhatsApp)</p>
          </div>
        </div>
      </div>

      {/* Alerts + completing */}
      <div className="grid gap-3 lg:grid-cols-2">
        <div className="card border-red-200 p-4">
          <h2 className="section-title">🚨 {t(lang, "Absenteeism alerts", "अनुपस्थिति अलर्ट")}</h2>
          <div className="mt-2 space-y-1.5">
            {dd.absent3.map((a) => (
              <div key={a.id} className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-2 text-[12px]">
                <span>🔴</span>
                <span className="flex-1 font-bold">{a.full_name} — {a.facility_name}, {a.district} ({a.absent_days}d)</span>
                <Link href={`/doctors?id=${a.id}`} className="btn btn-ghost !px-2 !py-1 text-[11px]">Open</Link>
              </div>
            ))}
            {!dd.absent3.length && <p className="muted">No 3-day defaulters this week. 🎉</p>}
          </div>
        </div>
        <div className="card p-4">
          <h2 className="section-title">⏳ {t(lang, "Bond countdown (next 12 months)", "बॉण्ड काउंटडाउन (12 माह)")}</h2>
          <div className="table-wrap mt-2">
            <table className="grid-table">
              <thead><tr><th>Doctor</th><th>Type</th><th>Completes</th><th></th></tr></thead>
              <tbody>
                {dd.completing.map((c) => (
                  <tr key={c.id}><td className="font-bold">{c.full_name}</td><td><span className={`badge border ${statusColor(c.bond_type)}`}>{c.bond_type}</span></td><td>{c.bond_expected_end_date}</td><td><Link href={`/bond?id=${c.id}`} className="font-bold text-green-700">Clearance →</Link></td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
