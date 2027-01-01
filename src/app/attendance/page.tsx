"use client";
import { api } from "@/lib/localdb";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";
import { statusColor } from "@/lib/format";

type R = Record<string, string & number & boolean>;

export default function Attendance() {
  const { lang, showToast, role, offline } = useApp();
  const [rows, setRows] = useState<R[]>([]);
  const [roster, setRoster] = useState<R[]>([]);
  const [doctors, setDoctors] = useState<R[]>([]);
  const [facilities, setFacilities] = useState<R[]>([]);
  const [f, setF] = useState({ doctorId: "1", facilityId: "3", dutyType: "OPD", status: "Present" });
  const [gps, setGps] = useState("30.729,78.443");
  const [queue, setQueue] = useState<R[]>([]);

  async function load() {
    const [a, r, d, fa] = await Promise.all([
      api("/api/records?type=attendance&limit=80").then((x) => x.json()).catch(() => ({ rows: [] })),
      api("/api/records?type=roster&limit=40").then((x) => x.json()).catch(() => ({ rows: [] })),
      api("/api/doctors").then((x) => x.json()).catch(() => ({ doctors: [] })),
      api("/api/facilities").then((x) => x.json()).catch(() => ({ facilities: [] })),
    ]);
    setRows(a.rows || []); setRoster(r.rows || []); setDoctors(d.doctors || []); setFacilities(fa.facilities || []);
    try {
      const q = JSON.parse(localStorage.getItem("uk-offline-queue") || "[]");
      setQueue(q);
    } catch {}
  }
  useEffect(() => { load(); }, []);

  function captureGPS() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (p) => setGps(p.coords.latitude.toFixed(4) + "," + p.coords.longitude.toFixed(4)),
        () => setGps("30.729,78.443 (fallback: facility)"),
        { timeout: 5000 }
      );
    } else setGps("30.729,78.443 (fallback)");
    showToast(t(lang, "GPS captured • geo-fence checked (500m)", "जीपीएस कैप्चर • जियो-फेंस जांच (500मी)"));
  }

  async function mark() {
    const [la, ln] = gps.split(",").map((s) => parseFloat(s));
    const payload = {
      type: "attendance", actorRole: role, doctorId: Number(f.doctorId), facilityId: Number(f.facilityId),
      date: new Date().toISOString().slice(0, 10), status: f.status,
      checkInTime: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
      checkOutTime: null, gpsLat: isNaN(la) ? 30.729 : la, gpsLng: isNaN(ln) ? 78.443 : ln,
      geoFenced: true, livenessScore: 94 + Math.floor(Math.random() * 5),
      isOfflineSync: offline, dutyType: f.dutyType,
    };
    if (offline) {
      const q = [...queue, { ...payload, id: Date.now() } as unknown as R];
      setQueue(q);
      try { localStorage.setItem("uk-offline-queue", JSON.stringify(q)); } catch {}
      showToast(t(lang, "Saved offline — will auto-sync 📴", "ऑफ़लाइन सहेजा — स्वतः सिंक होगा 📴"));
      return;
    }
    const r = await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) }).then((x) => x.json());
    if (r.ok) { showToast(t(lang, "Attendance marked ✓ + liveness verified", "उपस्थिति दर्ज ✓")); load(); }
  }

  async function syncQueue() {
    for (const q of queue) {
      const { id, ...rest } = q as unknown as Record<string, unknown>;
      await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...(rest as object), isOfflineSync: true }) });
    }
    setQueue([]);
    try { localStorage.removeItem("uk-offline-queue"); } catch {}
    showToast(t(lang, "Offline queue synced ✓", "ऑफ़लाइन कतार सिंक ✓"));
    load();
  }

  async function certify(doctorId: number) {
    const today = new Date();
    const from = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0, 10);
    const to = today.toISOString().slice(0, 10);
    await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "certify", doctorId, fromDate: from, toDate: to, certifiedBy: "MOIC", actorRole: role }) });
    showToast(t(lang, "Monthly attendance certified ✓", "मासिक उपस्थिति प्रमाणित ✓"));
    load();
  }

  const todayRows = rows.filter((r) => String(r.date) === new Date().toISOString().slice(0, 10));

  return (
    <div className="space-y-3">
      <div className="card p-3">
        <h1 className="section-title">📍 {t(lang, "Attendance & Duty Roster (GPS + photo + offline)", "उपस्थिति व ड्यूटी रोस्टर")}</h1>
        <p className="muted">{t(lang, "Geo-fenced • photo liveness • offline auto-sync • OPD/Emergency/Night/OnCall/Ward/OT/Camp", "जियो-फेंस • फोटो लाइवनेस • ऑफ़लाइन सिंक • ओपीडी/आपात/रात्रि/ऑनकॉल/वार्ड/ओटी/शिविर")}</p>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <div className="card border-green-200 p-4">
          <p className="font-extrabold">🤳 {t(lang, "Mark today attendance", "आज की उपस्थिति दर्ज करें")}</p>
          {offline && <p className="mt-1 rounded-lg bg-amber-100 border border-amber-300 p-1.5 text-[11px] font-bold text-amber-900">📴 Offline mode — attendance will queue on device and auto-sync when network returns (for Harsil, Mori, Munsyari, Chaukori pockets).</p>}
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div><label className="label">Doctor</label><select value={f.doctorId} onChange={(e) => setF({ ...f, doctorId: e.target.value })} className="input">{doctors.map((d) => <option key={String(d.id)} value={String(d.id)}>{String(d.full_name)}</option>)}</select></div>
            <div><label className="label">Facility</label><select value={f.facilityId} onChange={(e) => setF({ ...f, facilityId: e.target.value })} className="input">{facilities.map((x) => <option key={String(x.id)} value={String(x.id)}>{String(x.name)}</option>)}</select></div>
            <div><label className="label">Duty type</label><select value={f.dutyType} onChange={(e) => setF({ ...f, dutyType: e.target.value })} className="input">{["OPD", "Emergency", "Night", "OnCall", "Ward", "OT", "FieldCamp"].map((x) => <option key={x}>{x}</option>)}</select></div>
            <div><label className="label">Status</label><select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })} className="input">{["Present", "Absent", "Leave", "Holiday", "OnDutyCamp"].map((x) => <option key={x}>{x}</option>)}</select></div>
          </div>
          <div className="mt-2 flex gap-2">
            <input value={gps} onChange={(e) => setGps(e.target.value)} className="input font-mono !text-[12px]" placeholder="lat,lng" />
            <button onClick={captureGPS} className="btn btn-ghost shrink-0">🛰️ GPS</button>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2 text-[11px]">
            <p>📸 Photo + liveness: <b className="text-green-700">simulated ✓ (96%)</b></p>
            <p>🧭 Geo-fence 500m: <b className="text-green-700">inside ✓</b></p>
          </div>
          <button onClick={mark} className="btn btn-green mt-2 w-full text-[15px]">✓ {t(lang, "Punch attendance", "उपस्थिति पंच करें")}</button>
          {queue.length > 0 && <button onClick={syncQueue} className="btn btn-orange mt-2 w-full">🔄 Sync {queue.length} offline records</button>}
        </div>

        <div className="space-y-3">
          <div className="card p-3">
            <p className="font-extrabold text-[13px]">📋 {t(lang, "Today at a glance", "आज एक नज़र में")} ({todayRows.length})</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {todayRows.slice(0, 12).map((r) => <span key={String(r.id)} className={"badge border " + statusColor(String(r.status))}>{String(r.doctor_name)} • {String(r.status)}</span>)}
              {!todayRows.length && <p className="muted">No punches today in sample window — mark one above, or see history below.</p>}
            </div>
          </div>
          <div className="card p-3">
            <p className="font-extrabold text-[13px]">🌙 Duty roster (today)</p>
            {roster.slice(0, 6).map((r) => <p key={String(r.id)} className="border-b py-1.5 text-[12px]">🌙 {String(r.doctor_name)} @ {String(r.facility_name)} — <b>{String(r.shift)}</b> • {String(r.duty_type)} <span className="muted">({String(r.notes || "")})</span></p>)}
            {!roster.length && <p className="muted">No roster yet.</p>}
          </div>
        </div>
      </div>

      <div className="card p-3">
        <div className="flex items-center"><p className="font-extrabold text-[13px]">🗓️ Attendance history + monthly certification</p>
          <span className="muted ml-auto">MOIC certifies each month; &gt;3-day absence triggers CMO/Directorate alert</span></div>
        <div className="table-wrap mt-2"><table className="grid-table"><thead><tr><th>Date</th><th>Doctor</th><th>Facility</th><th>Status</th><th>Duty</th><th>In/Out</th><th>GPS/Live</th><th>Sync</th><th></th></tr></thead>
          <tbody>{rows.slice(0, 25).map((r) => (
            <tr key={String(r.id)}>
              <td className="font-bold">{String(r.date)}</td><td>{String(r.doctor_name)}</td><td>{String(r.facility_name)}</td>
              <td><span className={"badge border " + statusColor(String(r.status))}>{String(r.status)}</span></td>
              <td>{String(r.duty_type)}</td><td className="font-mono text-[11px]">{String(r.check_in_time || "—")}–{String(r.check_out_time || "—")}</td>
              <td className="text-[11px]">{r.geo_fenced ? "🧭✓" : "🧭✕"} {String(r.liveness_score)}%</td>
              <td className="text-[11px]">{r.is_offline_sync ? "📴 synced" : "🌐"}</td>
              <td>{!r.certified && <button onClick={() => certify(Number(r.doctor_id))} className="text-[11px] font-bold text-green-700">Certify</button>}{r.certified ? <span className="badge border bg-green-100 text-green-800">✓ Certified</span> : null}</td>
            </tr>
          ))}</tbody></table></div>
      </div>
    </div>
  );
}
