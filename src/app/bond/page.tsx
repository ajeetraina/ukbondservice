"use client";
import { api } from "@/lib/localdb";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";
import { fmtDate, bondProgress, inr, statusColor } from "@/lib/format";

type R = Record<string, string & number & boolean>;

function Body() {
  const { lang, showToast, role } = useApp();
  const qp = useSearchParams();
  const [doctors, setDoctors] = useState<R[]>([]);
  const [events, setEvents] = useState<R[]>([]);
  const [f, setF] = useState({ doctorId: qp.get("id") || "12", eventType: "BondBreak", penaltyAmount: "5000000", daysExtended: "0", remarks: "" });

  async function load() {
    const [d, e] = await Promise.all([
      api("/api/doctors").then((x) => x.json()).catch(() => ({ doctors: [] })),
      api("/api/records?type=bond_events&limit=100").then((x) => x.json()).catch(() => ({ rows: [] })),
    ]);
    setDoctors(d.doctors || []); setEvents(e.rows || []);
  }
  useEffect(() => { load(); }, []);

  async function record() {
    const r = await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "bond_event", actorRole: role, createdBy: "DME/HR", doctorId: Number(f.doctorId), eventType: f.eventType, eventDate: new Date().toISOString().slice(0, 10), daysExtended: Number(f.daysExtended), penaltyAmount: Number(f.penaltyAmount), paymentStatus: f.eventType === "BondBreak" ? "Pending" : "NA", remarks: f.remarks }) }).then((x) => x.json());
    if (r.ok) { showToast(t(lang, "Bond case recorded + legal/SMS trail", "बॉण्ड प्रकरण दर्ज")); load(); }
  }
  async function pay(id: number, doctorId: number, amt: number) {
    await api("/api/doctors", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: doctorId, penaltyPaid: amt, actorRole: role }) });
    await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "bond_event", actorRole: role, doctorId, eventType: "Payment", eventDate: new Date().toISOString().slice(0, 10), penaltyAmount: amt, paymentStatus: "Partial", remarks: "Penalty payment updated (challan)" }) });
    showToast(t(lang, "Payment tracked ✓", "भुगतान दर्ज ✓")); load();
  }
  async function noc(id: number) {
    await api("/api/doctors", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, nocIssued: true, bondStatus: "Completed", actorRole: role }) });
    showToast(t(lang, "NOC issued + originals released ✓", "अनापत्ति जारी ✓")); load();
  }

  function penaltyFor(d: R) {
    if (Number(d.penalty_amount)) return Number(d.penalty_amount);
    return String(d.bond_type) === "PG" ? 7500000 : 2000000;
  }

  return (
    <div className="space-y-3">
      <div className="card p-3">
        <h1 className="section-title">✅ {t(lang, "Bond Completion, Penalty & Clearance", "बॉण्ड पूर्णता, शास्ति व अनापत्ति")}</h1>
        <p className="muted">{t(lang, "Countdown • auto penalty as per Uttarakhand rules (UG ≈ ₹20L • PG ≈ ₹50–75L) • payment tracking • NOC + originals • legal notice/recovery", "काउंटडाउन • स्वतः शास्ति • भुगतान ट्रैकिंग • अनापत्ति • विधिक नोटिस/वसूली")}</p>
      </div>

      <div className="grid gap-2 lg:grid-cols-2">
        {doctors.map((d) => {
          const p = bondProgress(String(d.bond_start_date), String(d.bond_expected_end_date));
          const pen = penaltyFor(d);
          const bal = pen - Number(d.penalty_paid || 0);
          const isBreak = String(d.bond_status) === "BondBreak";
          return (
            <div key={String(d.id)} className={"card p-3 " + (isBreak ? "border-red-300" : p.left < 120 ? "border-green-300" : "")}>
              <div className="flex items-center gap-2">
                <p className="flex-1 text-[13px] font-extrabold">{String(d.full_name)} <span className="badge ml-1 border bg-slate-900 text-white">{String(d.bond_type)}</span></p>
                <span className={"badge border " + statusColor(String(d.bond_status))}>{String(d.bond_status)}</span>
              </div>
              <div className="mt-1.5 flex justify-between text-[11px] font-bold"><span>⏳ {p.done}/{p.total} days • {p.left} left (incl. +{String(d.extension_days)}d ext)</span><span>{p.pct}%</span></div>
              <div className="progress mt-1"><div style={{ width: p.pct + "%" }} /></div>
              <p className="mt-1 text-[11px] text-slate-500">🏁 {fmtDate(String(d.bond_expected_end_date))} (extended) @ {String(d.facility_name || "—")}</p>
              {isBreak && (
                <div className="mt-1.5 rounded-xl border border-red-200 bg-red-50 p-2 text-[12px]">
                  <p className="font-extrabold">⚖️ Penalty {inr(pen)} • Paid {inr(Number(d.penalty_paid || 0))} • Balance <b className="text-red-700">{inr(bal)}</b></p>
                  <div className="progress mt-1"><div style={{ width: Math.round((Number(d.penalty_paid || 0) / Math.max(1, pen)) * 100) + "%" }} /></div>
                  <div className="mt-1.5 flex gap-1.5">
                    <button onClick={() => pay(Number(d.id), Number(d.id), Number(d.penalty_paid || 0) + 500000)} className="btn btn-green !px-2.5 !py-1 text-[11px]">+ ₹5L payment</button>
                    <button onClick={() => pay(Number(d.id), Number(d.id), pen)} className="btn btn-ghost !px-2.5 !py-1 text-[11px]">Mark full paid</button>
                  </div>
                </div>
              )}
              {p.left < 120 && !isBreak && String(d.bond_status) !== "Completed" && (
                <button onClick={() => noc(Number(d.id))} className="btn btn-green mt-1.5 w-full !py-1.5 text-[12px]">Issue NOC + release originals ✅</button>
              )}
              {d.noc_issued ? <p className="mt-1 badge border bg-green-100 text-green-800">✓ NOC issued</p> : null}
            </div>
          );
        })}
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="card p-4">
          <p className="font-extrabold">⚖️ Record bond case (break / resignation / absence / extension / notice)</p>
          <label className="label mt-2">Doctor</label>
          <select value={f.doctorId} onChange={(e) => setF({ ...f, doctorId: e.target.value })} className="input">{doctors.map((d) => <option key={String(d.id)} value={String(d.id)}>{String(d.full_name)} ({String(d.bond_type)} • {String(d.bond_status)})</option>)}</select>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div><label className="label">Event</label><select value={f.eventType} onChange={(e) => setF({ ...f, eventType: e.target.value })} className="input">{["Extension", "Absence", "NonJoining", "BondBreak", "Resignation", "Penalty", "Payment", "NOC", "LegalNotice"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className="label">Penalty ₹</label><input value={f.penaltyAmount} onChange={(e) => setF({ ...f, penaltyAmount: e.target.value })} className="input" inputMode="numeric" /></div>
          </div>
          <label className="label mt-2">Extension days (leave/absence beyond admissible)</label>
          <input value={f.daysExtended} onChange={(e) => setF({ ...f, daysExtended: e.target.value })} className="input" inputMode="numeric" />
          <label className="label mt-2">Remarks / notice no</label>
          <input value={f.remarks} onChange={(e) => setF({ ...f, remarks: e.target.value })} className="input" placeholder="e.g. Legal notice UK/DME/Legal/… " />
          <button onClick={record} className="btn btn-orange mt-2 w-full">Record case ⚖️</button>
        </div>
        <div className="card p-3">
          <p className="font-extrabold text-[13px]">📜 Legal & recovery trail ({events.length})</p>
          <div className="mt-1 space-y-1.5">
            {events.slice(0, 8).map((e) => (
              <div key={String(e.id)} className="rounded-lg bg-slate-50 p-2 text-[12px]">
                <p className="font-bold">⚖️ {String(e.event_type)} — {String(e.doctor_name)} <span className="badge ml-1 border bg-white">{String(e.payment_status)}</span></p>
                <p className="text-slate-600">{String(e.event_date || "")} {Number(e.penalty_amount) ? "• " + inr(Number(e.penalty_amount)) : ""} {Number(e.days_extended) ? "• +" + String(e.days_extended) + "d" : ""} — {String(e.remarks || "")}</p>
              </div>
            ))}
            {!events.length && <p className="muted">No bond cases yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<div className="card p-6 text-sm">Loading…</div>}><Body /></Suspense>;
}
