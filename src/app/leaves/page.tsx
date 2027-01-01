"use client";
import { api } from "@/lib/localdb";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";
import { fmtDate, statusColor } from "@/lib/format";

type R = Record<string, string & number & boolean>;

const TYPES = [
  { id: "CL", en: "Casual Leave (12/yr, no extension)", hi: "आकस्मिक अवकाश" },
  { id: "EL", en: "Earned Leave (extends bond)", hi: "अर्जित अवकाश" },
  { id: "ML", en: "Medical Leave (extends bond)", hi: "चिकित्सा अवकाश" },
  { id: "Maternity", en: "Maternity (180d, pro-rata extension)", hi: "मातृत्व" },
  { id: "Paternity", en: "Paternity (15d)", hi: "पितृत्व" },
  { id: "Study", en: "Study Leave (extends bond fully)", hi: "अध्ययन अवकाश" },
  { id: "LWP", en: "Leave Without Pay (extends bond fully)", hi: "अवैतनिक अवकाश" },
];

export default function Leaves() {
  const { lang, showToast, role } = useApp();
  const [rows, setRows] = useState<R[]>([]);
  const [doctors, setDoctors] = useState<R[]>([]);
  const [f, setF] = useState({ doctorId: "7", leaveType: "EL", fromDate: new Date().toISOString().slice(0, 10), toDate: new Date().toISOString().slice(0, 10), reason: "" });

  async function load() {
    const [l, d] = await Promise.all([
      api("/api/records?type=leaves&limit=100").then((x) => x.json()).catch(() => ({ rows: [] })),
      api("/api/doctors").then((x) => x.json()).catch(() => ({ doctors: [] })),
    ]);
    setRows(l.rows || []); setDoctors(d.doctors || []);
  }
  useEffect(() => { load(); }, []);

  async function apply() {
    const r = await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "leave", actorRole: role, doctorId: Number(f.doctorId), facilityId: Number(doctors.find((d) => String(d.id) === f.doctorId)?.current_facility_id) || null, leaveType: f.leaveType, fromDate: f.fromDate, toDate: f.toDate, reason: f.reason }) }).then((x) => x.json());
    if (r.ok) { showToast(t(lang, "Leave applied → MOIC/CMO queue + SMS", "अवकाश आवेदन भेजा गया")); load(); }
  }
  async function decide(id: number, status: string, ext: number) {
    await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "leave-status", id, status, approvedBy: role === "district" ? "CMO" : "MOIC", extensionDays: ext, actorRole: role }) });
    showToast(status === "Approved" ? t(lang, `Approved — bond extended +${ext}d`, `स्वीकृत — बॉण्ड +${ext} दिन`) : t(lang, "Rejected", "अस्वीकृत"));
    load();
  }

  const pending = rows.filter((r) => String(r.status) === "Pending");

  return (
    <div className="space-y-3">
      <div className="card p-3">
        <h1 className="section-title">🗓️ {t(lang, "Leave Application & Approval (bond-linked)", "अवकाश आवेदन व स्वीकृति (बॉण्ड-लिंक्ड)")}</h1>
        <p className="muted">{t(lang, "CL/EL/ML/Maternity/Paternity/Study/LWP — EL+ automatically extends bond end-date; >3-day absence without leave = alert", "सीएल/ईएल/एमएल/मातृत्व/पितृत्व/अध्ययन/एलडब्ल्यूपी — स्वतः बॉण्ड विस्तार; बिना स्वीकृति 3+ दिन अनुपस्थिति = अलर्ट")}</p>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="card p-4">
          <p className="font-extrabold">✍️ {t(lang, "Apply for leave (doctor, offline-capable)", "अवकाश हेतु आवेदन")}</p>
          <label className="label mt-2">Doctor</label>
          <select value={f.doctorId} onChange={(e) => setF({ ...f, doctorId: e.target.value })} className="input">{doctors.map((d) => <option key={String(d.id)} value={String(d.id)}>{String(d.full_name)}</option>)}</select>
          <label className="label mt-2">Leave type</label>
          <select value={f.leaveType} onChange={(e) => setF({ ...f, leaveType: e.target.value })} className="input">{TYPES.map((x) => <option key={x.id} value={x.id}>{x.id} — {lang === "hi" ? x.hi : x.en}</option>)}</select>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div><label className="label">From</label><input type="date" value={f.fromDate} onChange={(e) => setF({ ...f, fromDate: e.target.value })} className="input" /></div>
            <div><label className="label">To</label><input type="date" value={f.toDate} onChange={(e) => setF({ ...f, toDate: e.target.value })} className="input" /></div>
          </div>
          <label className="label mt-2">Reason (+ certificate for ML)</label>
          <textarea value={f.reason} onChange={(e) => setF({ ...f, reason: e.target.value })} className="input" rows={2} placeholder="Reason…" />
          <button onClick={apply} className="btn btn-green mt-2 w-full">Submit application ✓</button>
        </div>

        <div className="card border-amber-300 p-3 lg:col-span-2">
          <p className="font-extrabold text-[13px]">⏳ Pending approvals ({pending.length}) — MOIC → CMO → DME chain</p>
          <div className="mt-2 space-y-1.5">
            {pending.map((r) => (
              <div key={String(r.id)} className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-[12px]">
                <p className="font-bold">{String(r.doctor_name)} • {String(r.leave_type)} • {fmtDate(String(r.from_date))} → {fmtDate(String(r.to_date))} ({String(r.days)}d)</p>
                <p className="text-slate-600">{String(r.reason || "")} @ {String(r.facility_name || "")}</p>
                <div className="mt-1.5 flex gap-1.5">
                  <button onClick={() => decide(Number(r.id), "Approved", Number(r.days) > 3 ? Number(r.days) : 0)} className="btn btn-green !px-2.5 !py-1 text-[11px]">✓ Approve (+ext)</button>
                  <button onClick={() => decide(Number(r.id), "Approved", 0)} className="btn btn-ghost !px-2.5 !py-1 text-[11px]">Approve (no ext)</button>
                  <button onClick={() => decide(Number(r.id), "Rejected", 0)} className="btn btn-ghost !px-2.5 !py-1 text-[11px]">✕ Reject</button>
                </div>
              </div>
            ))}
            {!pending.length && <p className="muted">No pending leaves. 🎉</p>}
          </div>
        </div>
      </div>

      <div className="card p-3">
        <p className="font-extrabold text-[13px]">📜 Leave ledger (auto bond effect)</p>
        <div className="table-wrap mt-2"><table className="grid-table"><thead><tr><th>Doctor</th><th>Type</th><th>Period</th><th>Days</th><th>Status</th><th>Bond ext</th></tr></thead>
          <tbody>{rows.slice(0, 20).map((r) => <tr key={String(r.id)}><td className="font-bold">{String(r.doctor_name)}</td><td><span className="badge border bg-white">{String(r.leave_type)}</span></td><td>{fmtDate(String(r.from_date))} → {fmtDate(String(r.to_date))}</td><td>{String(r.days)}</td><td><span className={"badge border " + statusColor(String(r.status))}>{String(r.status)}</span></td><td>{String(r.extension_days || 0)}d</td></tr>)}</tbody></table></div>
      </div>
    </div>
  );
}
