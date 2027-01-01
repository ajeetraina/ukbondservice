"use client";
import { api } from "@/lib/localdb";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";
import { fmtDate, statusColor } from "@/lib/format";

type R = Record<string, string & number>;

export default function Field() {
  const { lang, showToast, role } = useApp();
  const [insp, setInsp] = useState<R[]>([]);
  const [griev, setGriev] = useState<R[]>([]);
  const [facilities, setFacilities] = useState<R[]>([]);
  const [doctors, setDoctors] = useState<R[]>([]);
  const [f, setF] = useState({ facilityId: "4", inspectedBy: "CMO Inspection Team", role2: "CMO", date: new Date().toISOString().slice(0, 10), presentCount: "0", absentCount: "1", rating: "2", remarks: "", followUp: "" });
  const [g, setG] = useState({ doctorId: "1", facilityId: "3", category: "Accommodation", subject: "", description: "", priority: "Medium" });

  async function load() {
    const [i, gr, fa, d] = await Promise.all([
      api("/api/records?type=inspections&limit=60").then((x) => x.json()).catch(() => ({ rows: [] })),
      api("/api/records?type=grievances&limit=60").then((x) => x.json()).catch(() => ({ rows: [] })),
      api("/api/facilities").then((x) => x.json()).catch(() => ({ facilities: [] })),
      api("/api/doctors").then((x) => x.json()).catch(() => ({ doctors: [] })),
    ]);
    setInsp(i.rows || []); setGriev(gr.rows || []); setFacilities(fa.facilities || []); setDoctors(d.doctors || []);
  }
  useEffect(() => { load(); }, []);

  async function submitInsp() {
    const r = await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "inspection", actorRole: role, facilityId: Number(f.facilityId), inspectedBy: f.inspectedBy, role: f.role2, date: f.date, presentCount: Number(f.presentCount), absentCount: Number(f.absentCount), rating: Number(f.rating), remarks: f.remarks, followUp: f.followUp }) }).then((x) => x.json());
    if (r.ok) { showToast(t(lang, "Inspection filed + geo-photo ✓", "निरीक्षण दर्ज")); load(); }
  }
  async function submitGriev() {
    if (!g.subject) { showToast("Subject required"); return; }
    const r = await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "grievance", actorRole: role, doctorId: Number(g.doctorId), facilityId: Number(g.facilityId), category: g.category, subject: g.subject, description: g.description, priority: g.priority }) }).then((x) => x.json());
    if (r.ok) { showToast(t(lang, "Grievance raised → CMO queue", "शिकायत दर्ज")); setG({ ...g, subject: "", description: "" }); load(); }
  }
  async function resolve(id: number, status: string) {
    await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "grievance-status", id, status, response: status === "Resolved" ? "Action taken by CMO/DME — verified on next inspection." : "Under process", actorRole: role }) });
    showToast(t(lang, "Grievance updated", "शिकायत अद्यतन")); load();
  }

  return (
    <div className="space-y-3">
      <div className="card p-3">
        <h1 className="section-title">🔍 {t(lang, "Inspection / Vigilance & Doctor Grievances", "निरीक्षण/सतर्कता व चिकित्सक शिकायत")}</h1>
        <p className="muted">{t(lang, "Surprise checks with photos • ratings • follow-ups — plus accommodation/safety/salary/equipment/staff/terrain grievance redressal", "औचक निरीक्षण • फोटो • रेटिंग • फॉलो-अप — आवास/सुरक्षा/वेतन/उपकरण/स्टाफ/दुर्गमता शिकायत निवारण")}</p>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="card p-4">
          <p className="font-extrabold">📝 {t(lang, "New inspection report", "नई निरीक्षण रिपोर्ट")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div className="col-span-2"><label className="label">Facility</label><select value={f.facilityId} onChange={(e) => setF({ ...f, facilityId: e.target.value })} className="input">{facilities.map((x) => <option key={String(x.id)} value={String(x.id)}>{String(x.name)} — {String(x.district)}</option>)}</select></div>
            <div><label className="label">Inspector</label><input value={f.inspectedBy} onChange={(e) => setF({ ...f, inspectedBy: e.target.value })} className="input" /></div>
            <div><label className="label">Role</label><select value={f.role2} onChange={(e) => setF({ ...f, role2: e.target.value })} className="input">{["CMO", "State", "Vigilance", "Principal", "MS"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className="label">Present</label><input value={f.presentCount} onChange={(e) => setF({ ...f, presentCount: e.target.value })} className="input" inputMode="numeric" /></div>
            <div><label className="label">Absent</label><input value={f.absentCount} onChange={(e) => setF({ ...f, absentCount: e.target.value })} className="input" inputMode="numeric" /></div>
            <div className="col-span-2"><label className="label">Rating (1–5)</label><input type="range" min={1} max={5} value={f.rating} onChange={(e) => setF({ ...f, rating: e.target.value })} className="w-full" /></div>
            <div className="col-span-2"><label className="label">Remarks (+ photo in production)</label><textarea value={f.remarks} onChange={(e) => setF({ ...f, remarks: e.target.value })} className="input" rows={2} /></div>
            <div className="col-span-2"><label className="label">Follow-up action</label><input value={f.followUp} onChange={(e) => setF({ ...f, followUp: e.target.value })} className="input" /></div>
          </div>
          <button onClick={submitInsp} className="btn btn-primary mt-2 w-full">File inspection 🔍</button>
        </div>

        <div className="card p-4">
          <p className="font-extrabold">📩 {t(lang, "Raise grievance (doctor)", "शिकायत दर्ज करें")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div><label className="label">Doctor</label><select value={g.doctorId} onChange={(e) => setG({ ...g, doctorId: e.target.value })} className="input">{doctors.map((d) => <option key={String(d.id)} value={String(d.id)}>{String(d.full_name)}</option>)}</select></div>
            <div><label className="label">Category</label><select value={g.category} onChange={(e) => setG({ ...g, category: e.target.value })} className="input">{["Accommodation", "Safety", "Salary", "Equipment", "StaffShortage", "Terrain", "Other"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div className="col-span-2"><label className="label">Subject</label><input value={g.subject} onChange={(e) => setG({ ...g, subject: e.target.value })} className="input" placeholder="e.g. No water in quarter…" /></div>
            <div className="col-span-2"><label className="label">Description</label><textarea value={g.description} onChange={(e) => setG({ ...g, description: e.target.value })} className="input" rows={2} /></div>
          </div>
          <button onClick={submitGriev} className="btn btn-orange mt-2 w-full">Submit grievance 📩</button>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="card p-3">
          <p className="font-extrabold text-[13px]">🔍 Inspection log ({insp.length})</p>
          <div className="mt-1 space-y-1.5">
            {insp.slice(0, 6).map((x) => (
              <div key={String(x.id)} className="rounded-xl border p-2.5 text-[12px]">
                <p className="font-bold">{"⭐".repeat(Math.max(1, Number(x.rating)))} — {String(x.facility_name)} <span className="muted">({fmtDate(String(x.date))} • {String(x.inspected_by)}, {String(x.role)})</span></p>
                <p>Present {String(x.present_count)} • Absent {String(x.absent_count)} — {String(x.remarks)}</p>
                {String(x.follow_up) ? <p className="mt-0.5 rounded bg-amber-50 border border-amber-200 p-1">↪ {String(x.follow_up)}</p> : null}
              </div>
            ))}
          </div>
        </div>
        <div className="card p-3">
          <p className="font-extrabold text-[13px]">📩 Grievance redressal ({griev.length})</p>
          <div className="mt-1 space-y-1.5">
            {griev.slice(0, 6).map((x) => (
              <div key={String(x.id)} className="rounded-xl border p-2.5 text-[12px]">
                <p className="font-bold">[{String(x.category)}] {String(x.subject)} <span className={"badge ml-1 border " + statusColor(String(x.status))}>{String(x.status)}</span></p>
                <p className="text-slate-600">{String(x.doctor_name)} • {String(x.description || "")}</p>
                {String(x.response) ? <p className="mt-0.5 text-green-800">✓ {String(x.response)}</p> : null}
                {["Open", "InProgress"].includes(String(x.status)) && (
                  <div className="mt-1 flex gap-1.5">
                    <button onClick={() => resolve(Number(x.id), "InProgress")} className="btn btn-ghost !px-2 !py-1 text-[11px]">Take up</button>
                    <button onClick={() => resolve(Number(x.id), "Resolved")} className="btn btn-green !px-2 !py-1 text-[11px]">Resolve ✓</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
