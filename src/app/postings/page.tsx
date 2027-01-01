"use client";
import { api } from "@/lib/localdb";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";
import { fmtDate, statusColor } from "@/lib/format";

type R = Record<string, string & number>;

export default function Postings() {
  const { lang, showToast, role } = useApp();
  const [postings, setPostings] = useState<R[]>([]);
  const [joinings, setJoinings] = useState<R[]>([]);
  const [transfers, setTransfers] = useState<R[]>([]);
  const [doctors, setDoctors] = useState<R[]>([]);
  const [facilities, setFacilities] = useState<R[]>([]);
  const [f, setF] = useState<Record<string, string>>({ doctorId: "", facilityId: "", orderNo: "", orderDate: new Date().toISOString().slice(0, 10), joiningDeadline: "", remarks: "" });
  const [jf, setJf] = useState<Record<string, string>>({ doctorId: "", postingId: "", facilityId: "", joiningDate: new Date().toISOString().slice(0, 10), remarks: "" });
  const [tf, setTf] = useState<Record<string, string>>({ doctorId: "", toFacilityId: "", orderNo: "", orderDate: new Date().toISOString().slice(0, 10), reason: "Administrative" });

  async function load() {
    const [p, j, tr, d, fa] = await Promise.all([
      api("/api/records?type=postings&limit=80").then((x) => x.json()).catch(() => ({ rows: [] })),
      api("/api/records?type=joinings&limit=80").then((x) => x.json()).catch(() => ({ rows: [] })),
      api("/api/records?type=transfers&limit=80").then((x) => x.json()).catch(() => ({ rows: [] })),
      api("/api/doctors").then((x) => x.json()).catch(() => ({ doctors: [] })),
      api("/api/facilities").then((x) => x.json()).catch(() => ({ facilities: [] })),
    ]);
    setPostings(p.rows || []); setJoinings(j.rows || []); setTransfers(tr.rows || []);
    setDoctors(d.doctors || []); setFacilities(fa.facilities || []);
  }
  useEffect(() => { load(); }, []);

  async function post(type: string, body: Record<string, unknown>) {
    const r = await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type, actorRole: role, ...body }) }).then((x) => x.json());
    if (r.ok) { showToast(t(lang, "Order saved ✓ (SMS/WhatsApp alert queued)", "आदेश सहेजा गया ✓")); load(); }
    else showToast("Failed: " + (r.error || "").slice(0, 100));
  }

  const set = (k: string, v: string) => setF({ ...f, [k]: v });

  return (
    <div className="space-y-3">
      <div className="card p-3">
        <h1 className="section-title">📜 {t(lang, "Posting, Joining, Transfer & Relieving", "तैनाती, जॉइनिंग, स्थानांतरण व कार्यमुक्ति")}</h1>
        <p className="muted">{t(lang, "Order → joining deadline alert → online joining → MOIC+CMO verification → relieving → bond countdown", "आदेश → जॉइनिंग अलर्ट → ऑनलाइन जॉइनिंग → सत्यापन → कार्यमुक्ति → बॉण्ड काउंटडाउन")}</p>
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <div className="card p-3">
          <p className="font-extrabold text-[13px]">📜 {t(lang, "New posting order (against vacancy)", "नया तैनाती आदेश")}</p>
          <label className="label mt-2">Doctor</label>
          <select value={f.doctorId} onChange={(e) => set("doctorId", e.target.value)} className="input">{[<option key="" value="">Select…</option>, ...doctors.map((d) => <option key={String(d.id)} value={String(d.id)}>{String(d.full_name)} ({String(d.bond_type)})</option>)]}</select>
          <label className="label mt-2">Facility (vacant hill post)</label>
          <select value={f.facilityId} onChange={(e) => set("facilityId", e.target.value)} className="input">{[<option key="" value="">Select…</option>, ...facilities.map((x) => <option key={String(x.id)} value={String(x.id)}>{String(x.name)} — {String(x.district)} (MO {String(x.filled_mo)}/{String(x.sanctioned_mo)})</option>)]}</select>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div><label className="label">Order no</label><input value={f.orderNo} onChange={(e) => set("orderNo", e.target.value)} className="input" placeholder="UK/DME/2025/Post/…" /></div>
            <div><label className="label">Joining deadline</label><input type="date" value={f.joiningDeadline} onChange={(e) => set("joiningDeadline", e.target.value)} className="input" /></div>
          </div>
          <button onClick={() => post("posting", { doctorId: Number(f.doctorId), facilityId: Number(f.facilityId), orderNo: f.orderNo || `UK/DME/${new Date().getFullYear()}/Post/${Math.floor(Math.random() * 9000 + 1000)}`, orderDate: f.orderDate, joiningDeadline: f.joiningDeadline || f.orderDate, orderedBy: "Director, Medical Education", remarks: f.remarks })} className="btn btn-orange mt-2 w-full">Generate order 📜</button>
          <p className="muted mt-1">Preference rank + hardship weight auto-recorded. SMS/WhatsApp to doctor + CMO.</p>
        </div>

        <div className="card p-3">
          <p className="font-extrabold text-[13px]">🤝 {t(lang, "Online joining report (doctor)", "ऑनलाइन जॉइनिंग रिपोर्ट")}</p>
          <label className="label mt-2">Doctor</label>
          <select value={jf.doctorId} onChange={(e) => setJf({ ...jf, doctorId: e.target.value })} className="input">{[<option key="" value="">Select…</option>, ...doctors.map((d) => <option key={String(d.id)} value={String(d.id)}>{String(d.full_name)}</option>)]}</select>
          <label className="label mt-2">Facility joined</label>
          <select value={jf.facilityId} onChange={(e) => setJf({ ...jf, facilityId: e.target.value })} className="input">{[<option key="" value="">Select…</option>, ...facilities.map((x) => <option key={String(x.id)} value={String(x.id)}>{String(x.name)}</option>)]}</select>
          <label className="label mt-2">Joining date</label>
          <input type="date" value={jf.joiningDate} onChange={(e) => setJf({ ...jf, joiningDate: e.target.value })} className="input" />
          <button onClick={() => post("joining", { doctorId: Number(jf.doctorId), facilityId: Number(jf.facilityId), joiningDate: jf.joiningDate, remarks: jf.remarks || "Joined, report uploaded" })} className="btn btn-green mt-2 w-full">Submit joining ✓</button>
          <p className="muted mt-1">Goes to MOIC → CMO for verification. Bond clock starts.</p>
        </div>

        <div className="card p-3">
          <p className="font-extrabold text-[13px]">🔀 {t(lang, "Transfer / deputation order", "स्थानांतरण / प्रतिनियुक्ति")}</p>
          <label className="label mt-2">Doctor</label>
          <select value={tf.doctorId} onChange={(e) => setTf({ ...tf, doctorId: e.target.value })} className="input">{[<option key="" value="">Select…</option>, ...doctors.map((d) => <option key={String(d.id)} value={String(d.id)}>{String(d.full_name)} — {String(d.facility_name || "")}</option>)]}</select>
          <label className="label mt-2">Transfer to</label>
          <select value={tf.toFacilityId} onChange={(e) => setTf({ ...tf, toFacilityId: e.target.value })} className="input">{[<option key="" value="">Select…</option>, ...facilities.map((x) => <option key={String(x.id)} value={String(x.id)}>{String(x.name)} — {String(x.district)}</option>)]}</select>
          <label className="label mt-2">Reason</label>
          <select value={tf.reason} onChange={(e) => setTf({ ...tf, reason: e.target.value })} className="input">{["Administrative", "Request", "Deputation", "Vacancy", "YatraSeason", "HardshipRotation"].map((r) => <option key={r}>{r}</option>)}</select>
          <button onClick={() => post("transfer", { doctorId: Number(tf.doctorId), fromFacilityId: Number(doctors.find((d) => String(d.id) === tf.doctorId)?.current_facility_id) || null, toFacilityId: Number(tf.toFacilityId), orderNo: tf.orderNo || `UK/DME/Tr/${Math.floor(Math.random() * 9000 + 1000)}`, orderDate: tf.orderDate, reason: tf.reason })} className="btn btn-primary mt-2 w-full">Issue transfer 🔀</button>
          <p className="muted mt-1">Full history preserved per doctor — relieving + re-joining chain.</p>
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="card p-3">
          <p className="font-extrabold text-[13px]">📜 Posting orders ({postings.length})</p>
          <div className="table-wrap mt-2"><table className="grid-table"><thead><tr><th>Order</th><th>Doctor → Facility</th><th>Deadline</th><th>Status</th></tr></thead>
            <tbody>{postings.slice(0, 12).map((p) => <tr key={String(p.id)}><td className="font-bold">{String(p.order_no)}<br /><span className="muted">{fmtDate(String(p.order_date))}</span></td><td>{String(p.doctor_name)} → {String(p.facility_name)}</td><td>{String(p.joining_deadline || "—")}</td><td><span className={"badge border " + statusColor(String(p.status))}>{String(p.status)}</span></td></tr>)}</tbody></table></div>
        </div>
        <div className="space-y-3">
          <div className="card p-3">
            <p className="font-extrabold text-[13px]">🤝 Joining verifications ({joinings.length})</p>
            <div className="mt-1 space-y-1.5">
              {joinings.slice(0, 6).map((j) => (
                <div key={String(j.id)} className="flex items-center gap-2 rounded-lg bg-slate-50 p-2 text-[12px]">
                  <span className="flex-1 font-semibold">{String(j.doctor_name)} @ {String(j.facility_name)} • {fmtDate(String(j.joining_date))}</span>
                  <span className={"badge border " + statusColor(String(j.status))}>{String(j.status)}</span>
                  {String(j.status) === "Pending" && (
                    <span className="flex gap-1">
                      <button onClick={() => post("joining-verify", { id: Number(j.id), status: "Approved", verifiedBy: "MOIC+CMO" })} className="btn btn-green !px-2 !py-1 text-[11px]">Approve</button>
                      <button onClick={() => post("joining-verify", { id: Number(j.id), status: "Rejected", verifiedBy: "MOIC" })} className="btn btn-ghost !px-2 !py-1 text-[11px]">Reject</button>
                    </span>
                  )}
                </div>
              ))}
              {!joinings.length && <p className="muted">No joinings yet.</p>}
            </div>
          </div>
          <div className="card p-3">
            <p className="font-extrabold text-[13px]">🔀 Transfers ({transfers.length})</p>
            {transfers.slice(0, 6).map((x) => <p key={String(x.id)} className="border-b py-1.5 text-[12px]">🔀 {String(x.doctor_name)} • {String(x.order_no)} • {String(x.reason)} <span className="badge ml-1 border bg-white">{String(x.status)}</span></p>)}
            {!transfers.length && <p className="muted">No transfers yet.</p>}
          </div>
        </div>
      </div>

      <div className="card border-blue-200 bg-blue-50 p-3 text-[12px]">
        <p className="font-extrabold">🔄 Posting → Joining → Attendance → Bond workflow</p>
        <p>1) DME/HR issues posting against live vacancy → 2) SMS/WhatsApp + 7-day joining deadline → 3) Doctor submits online joining (photo + GPS) → 4) MOIC verifies → CMO approves → 5) Daily GPS attendance starts → 6) Leave/extensions auto-adjust bond end-date → 7) Completion → NOC + originals released.</p>
      </div>
    </div>
  );
}
