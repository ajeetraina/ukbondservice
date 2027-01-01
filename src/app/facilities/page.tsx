"use client";
import { api } from "@/lib/localdb";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";
import { facilityTypeColor, terrainBadge } from "@/lib/format";

type F = Record<string, string & number & boolean>;

export default function Facilities() {
  const { lang } = useApp();
  const [list, setList] = useState<F[]>([]);
  const [district, setDistrict] = useState("");
  const [type, setType] = useState("");
  const [q, setQ] = useState("");

  async function load() {
    const p = new URLSearchParams();
    if (district) p.set("district", district);
    if (type) p.set("type", type);
    if (q) p.set("q", q);
    const r = await api("/api/facilities?" + p.toString()).then((x) => x.json()).catch(() => ({ facilities: [] }));
    setList(r.facilities || []);
  }
  useEffect(() => { load(); }, []);

  const zeroMO = list.filter((f) => Number(f.filled_mo) === 0);
  const sorted = [...list].sort((a, b) => Number(b.altitude_m) - Number(a.altitude_m)).slice(0, 14);

  function fillPct(f: F) {
    const tot = Number(f.sanctioned_mo) + Number(f.sanctioned_specialist);
    const fill = Number(f.filled_mo) + Number(f.filled_specialist);
    if (!tot) return 0;
    return Math.round((fill / tot) * 100);
  }
  function dotFor(f: F) {
    const vac = Number(f.sanctioned_mo) + Number(f.sanctioned_specialist) - Number(f.filled_mo) - Number(f.filled_specialist);
    if (Number(f.filled_mo) === 0) return "🔴";
    if (vac > 2) return "🟠";
    if (vac > 0) return "🟡";
    return "🟢";
  }

  return (
    <div className="space-y-3">
      <div className="card p-3">
        <h1 className="section-title">🏥 {t(lang, "Facility Master & Vacancy — Hill Uttarakhand", "संस्थान मास्टर व रिक्ति")}</h1>
        <p className="muted">{t(lang, "GPS • altitude • terrain • distance from HQ • sanctioned/filled/vacant", "जीपीएस • ऊंचाई • दुर्गमता • मुख्यालय से दूरी • स्वीकृत/भरे/रिक्त")}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <select value={district} onChange={(e) => setDistrict(e.target.value)} className="input !w-auto">
            <option value="">All districts</option>
            {["Uttarkashi", "Chamoli", "Rudraprayag", "Almora", "Pithoragarh", "Tehri Garhwal", "Pauri Garhwal", "Bageshwar", "Champawat"].map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
          <select value={type} onChange={(e) => setType(e.target.value)} className="input !w-auto">
            <option value="">All types</option>
            {["Medical College", "District Hospital", "Sub-District Hospital", "CHC", "PHC"].map((x) => <option key={x} value={x}>{x}</option>)}
          </select>
          <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} placeholder="Search facility…" className="input !w-44" />
          <button onClick={load} className="btn btn-primary">🔎 Filter</button>
          <span className="badge self-center border bg-red-100 text-red-800">🔥 {zeroMO.length} with ZERO MO</span>
        </div>
      </div>

      <div className="card p-4">
        <h2 className="section-title">🗺️ {t(lang, "Hill vacancy map — altitude ladder (highest first)", "पर्वतीय रिक्ति मानचित्र — ऊंचाई क्रम")}</h2>
        <div className="mt-2 space-y-1.5">
          {sorted.map((f) => (
            <div key={String(f.id)} className="flex items-center gap-2 text-[12px]">
              <span className="w-16 shrink-0 text-right font-bold text-slate-500">{String(f.altitude_m)}m</span>
              <span>{dotFor(f)}</span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold">{String(f.name)}</span>
                  <span className="text-slate-500">{String(f.district)}</span>
                  <span className={"badge " + terrainBadge(String(f.terrain_difficulty))}>{String(f.terrain_difficulty)}</span>
                </div>
                <div className="progress mt-1"><div style={{ width: fillPct(f) + "%" }} /></div>
              </div>
              <span className="w-20 shrink-0 text-right font-extrabold">{String(Number(f.filled_mo) + Number(f.filled_specialist))}/{String(Number(f.sanctioned_mo) + Number(f.sanctioned_specialist))}</span>
            </div>
          ))}
          {sorted.length === 0 && <p className="muted">Seed data from Home to view map.</p>}
        </div>
      </div>

      <div className="grid gap-2 lg:grid-cols-2">
        {list.map((f) => {
          const vacMO = Number(f.sanctioned_mo) - Number(f.filled_mo);
          const vacSp = Number(f.sanctioned_specialist) - Number(f.filled_specialist);
          const hasVac = vacMO > 0 || vacSp > 0;
          const high = Number(f.altitude_m) > 1800;
          const noDoc = Number(f.filled_mo) === 0;
          const moW = Math.round((Number(f.filled_mo) / Math.max(1, Number(f.sanctioned_mo))) * 100) + "%";
          const spW = Math.round((Number(f.filled_specialist) / Math.max(1, Number(f.sanctioned_specialist))) * 100) + "%";
          return (
            <div key={String(f.id)} className={noDoc ? "card border-red-300 p-3" : "card p-3"}>
              <div className="flex flex-wrap items-center gap-1.5">
                <p className="text-[13px] font-extrabold">{String(f.name)}</p>
                <span className={"badge border " + facilityTypeColor(String(f.type))}>{String(f.type)}</span>
                <span className={"badge " + terrainBadge(String(f.terrain_difficulty))}>⛰️ {String(f.terrain_difficulty)}</span>
                {noDoc && <span className="badge border bg-red-600 text-white">🔥 NO DOCTOR</span>}
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                📍 {String(f.district)} • {String(f.block)} • {String(f.altitude_m)}m • {String(f.distance_from_hq_km)} km from HQ • 📶 {String(f.network_status)}
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-xl bg-slate-50 p-2">
                  <p className="font-bold">MO: {String(f.filled_mo)}/{String(f.sanctioned_mo)}</p>
                  <div className="progress mt-1"><div style={{ width: moW }} /></div>
                </div>
                <div className="rounded-xl bg-slate-50 p-2">
                  <p className="font-bold">Specialist: {String(f.filled_specialist)}/{String(f.sanctioned_specialist)}</p>
                  <div className="progress mt-1"><div style={{ width: spW }} /></div>
                </div>
              </div>
              {hasVac && (
                <p className="mt-1.5 rounded-lg border border-amber-200 bg-amber-50 p-1.5 text-[11px] font-bold text-amber-900">
                  Vacant: {vacMO} MO + {vacSp} Specialist — {high ? "high-altitude hardship; suggest incentive + rotation" : "priority posting from bond pool"}
                </p>
              )}
              <p className="muted mt-1">👤 {String(f.incharge_name || "—")} • CMO {String(f.cmo_name || "—")}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
