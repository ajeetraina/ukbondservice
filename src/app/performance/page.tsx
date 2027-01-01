"use client";
import { api } from "@/lib/localdb";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";

type R = Record<string, string & number>;

export default function Performance() {
  const { lang, showToast, role } = useApp();
  const [rows, setRows] = useState<R[]>([]);
  const [doctors, setDoctors] = useState<R[]>([]);
  const [facilities, setFacilities] = useState<R[]>([]);
  const [f, setF] = useState<Record<string, string>>({ doctorId: "1", facilityId: "3", month: String(new Date().getMonth() + 1), year: String(new Date().getFullYear()), opdCount: "520", ipdCount: "30", emergencies: "40", deliveries: "5", surgeries: "3", referrals: "10", camps: "2", telemedicine: "25", remarks: "" });

  async function load() {
    const [p, d, fa] = await Promise.all([
      api("/api/records?type=performance&limit=100").then((x) => x.json()).catch(() => ({ rows: [] })),
      api("/api/doctors").then((x) => x.json()).catch(() => ({ doctors: [] })),
      api("/api/facilities").then((x) => x.json()).catch(() => ({ facilities: [] })),
    ]);
    setRows(p.rows || []); setDoctors(d.doctors || []); setFacilities(fa.facilities || []);
  }
  useEffect(() => { load(); }, []);

  async function submit() {
    const r = await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "performance", actorRole: role, doctorId: Number(f.doctorId), facilityId: Number(f.facilityId), month: Number(f.month), year: Number(f.year), opdCount: Number(f.opdCount), ipdCount: Number(f.ipdCount), emergencies: Number(f.emergencies), deliveries: Number(f.deliveries), surgeries: Number(f.surgeries), referrals: Number(f.referrals), camps: Number(f.camps), telemedicine: Number(f.telemedicine), remarks: f.remarks }) }).then((x) => x.json());
    if (r.ok) { showToast(t(lang, "Monthly report submitted → MOIC verification", "मासिक रिपोर्ट प्रस्तुत")); load(); }
  }

  const tot = (k: string) => rows.reduce((s, r) => s + Number(r[k] || 0), 0);
  const top = [...rows].sort((a, b) => Number(b.opd_count) - Number(a.opd_count)).slice(0, 5);
  const maxOpd = Math.max(1, ...top.map((r) => Number(r.opd_count)));

  const set = (k: string, v: string) => setF({ ...f, [k]: v });

  return (
    <div className="space-y-3">
      <div className="card p-3">
        <h1 className="section-title">📈 {t(lang, "Performance & Service Reporting", "प्रदर्शन व सेवा रिपोर्टिंग")}</h1>
        <p className="muted">{t(lang, "OPD • IPD • emergencies • deliveries • surgeries • referrals • camps • telemedicine — doctor-wise + facility-wise", "ओपीडी • आईपीडी • आपात • प्रसव • सर्जरी • रेफरल • शिविर • टेलीमेडिसिन")}</p>
        <div className="mt-2 grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
          {[["OPD", tot("opd_count"), "🩺"], ["IPD", tot("ipd_count"), "🛏️"], ["Emerg.", tot("emergencies"), "🚑"], ["Deliveries", tot("deliveries"), "🤱"], ["Surgeries", tot("surgeries"), "🔪"], ["Telemed", tot("telemedicine"), "📹"]].map(([l, v, i]) => (
            <div key={l as string} className="rounded-xl bg-slate-50 p-2"><p className="text-sm">{i}</p><p className="text-base font-extrabold">{Number(v).toLocaleString("en-IN")}</p><p className="text-[10px] font-bold text-slate-500">{l}</p></div>
          ))}
        </div>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="card p-4">
          <p className="font-extrabold">✍️ {t(lang, "Submit monthly report (MPR)", "मासिक रिपोर्ट प्रस्तुत करें")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div><label className="label">Doctor</label><select value={f.doctorId} onChange={(e) => set("doctorId", e.target.value)} className="input">{doctors.map((d) => <option key={String(d.id)} value={String(d.id)}>{String(d.full_name)}</option>)}</select></div>
            <div><label className="label">Facility</label><select value={f.facilityId} onChange={(e) => set("facilityId", e.target.value)} className="input">{facilities.map((x) => <option key={String(x.id)} value={String(x.id)}>{String(x.name)}</option>)}</select></div>
            {[["month", "Month"], ["year", "Year"], ["opdCount", "OPD patients"], ["ipdCount", "IPD cases"], ["emergencies", "Emergencies"], ["deliveries", "Deliveries"], ["surgeries", "Surgeries/procedures"], ["referrals", "Referrals"], ["camps", "Health camps"], ["telemedicine", "Telemedicine"]].map(([k, l]) => (
              <div key={k}><label className="label">{l}</label><input value={f[k] || ""} onChange={(e) => set(k, e.target.value)} className="input" inputMode="numeric" /></div>
            ))}
          </div>
          <button onClick={submit} className="btn btn-green mt-2 w-full">Submit MPR ✓</button>
        </div>
        <div className="card p-4">
          <p className="font-extrabold">🏆 {t(lang, "Top OPD performers (this sample month)", "शीर्ष ओपीडी प्रदर्शन")}</p>
          <div className="mt-2 space-y-1.5">
            {top.map((r) => (
              <div key={String(r.id)} className="text-[12px]">
                <div className="flex justify-between font-bold"><span>{String(r.doctor_name)} <span className="font-normal text-slate-500">@ {String(r.facility_name)}</span></span><span>{String(r.opd_count)} OPD</span></div>
                <div className="progress mt-1"><div style={{ width: Math.round((Number(r.opd_count) / maxOpd) * 100) + "%" }} /></div>
              </div>
            ))}
            {!top.length && <p className="muted">No reports yet.</p>}
          </div>
          <p className="muted mt-2">Facility in-charge adds remarks; CMO verifies. Low OPD at remote PHCs is read together with terrain + camp/tele load — not punished blindly.</p>
        </div>
      </div>

      <div className="card p-3">
        <p className="font-extrabold text-[13px]">📋 Doctor-wise service table</p>
        <div className="table-wrap mt-2"><table className="grid-table"><thead><tr><th>Doctor @ Facility</th><th>M/Y</th><th>OPD</th><th>IPD</th><th>Emer</th><th>Deliv</th><th>Surg</th><th>Ref</th><th>Camps</th><th>Tele</th></tr></thead>
          <tbody>{rows.slice(0, 20).map((r) => <tr key={String(r.id)}><td className="font-bold">{String(r.doctor_name)}<br /><span className="muted">{String(r.facility_name)}</span></td><td>{String(r.month)}/{String(r.year)}</td><td className="font-extrabold">{String(r.opd_count)}</td><td>{String(r.ipd_count)}</td><td>{String(r.emergencies)}</td><td>{String(r.deliveries)}</td><td>{String(r.surgeries)}</td><td>{String(r.referrals)}</td><td>{String(r.camps)}</td><td>{String(r.telemedicine)}</td></tr>)}</tbody></table></div>
      </div>
    </div>
  );
}
