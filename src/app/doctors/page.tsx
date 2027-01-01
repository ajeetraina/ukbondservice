"use client";
import { api } from "@/lib/localdb";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";
import { fmtDate, bondProgress, inr, statusColor } from "@/lib/format";

type Doc = Record<string, string & number & boolean>;

function Body() {
  const { lang, showToast, role } = useApp();
  const qp = useSearchParams();
  const focusId = qp.get("id");
  const [list, setList] = useState<Doc[]>([]);
  const [q, setQ] = useState("");
  const [bondType, setBondType] = useState("");
  const [status, setStatus] = useState("");
  const [sel, setSel] = useState<Record<string, unknown> | null>(null);
  const [detail, setDetail] = useState<Record<string, never[]> | null>(null);
  const [showReg, setShowReg] = useState(false);
  const [facilities, setFacilities] = useState<Doc[]>([]);

  async function load() {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (bondType) p.set("bondType", bondType);
    if (status) p.set("status", status);
    const r = await api("/api/doctors?" + p.toString()).then((x) => x.json()).catch(() => ({ doctors: [] }));
    setList(r.doctors || []);
    const f = await api("/api/facilities").then((x) => x.json()).catch(() => ({ facilities: [] }));
    setFacilities(f.facilities || []);
  }
  useEffect(() => { load(); }, []);
  useEffect(() => { if (focusId) openDetail(Number(focusId)); }, [focusId]);

  async function openDetail(id: number) {
    const r = await api("/api/doctors?id=" + id).then((x) => x.json());
    setSel(r.doctor);
    setDetail(r);
  }

  async function verify(v: string) {
    if (!sel) return;
    await api("/api/doctors", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: (sel as Doc).id, verificationStatus: v, actorName: "HR Section", actorRole: role }) });
    showToast(t(lang, "Verification updated", "सत्यापन अद्यतन"));
    openDetail((sel as Doc).id as number); load();
  }

  const prog = (d: Doc) => bondProgress(d.bond_start_date as string, d.bond_expected_end_date as string);

  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-2 p-3">
        <div><h1 className="section-title">👩‍⚕️ {t(lang, "Doctor Registration & Bond Profiles", "चिकित्सक पंजीकरण व बॉण्ड प्रोफ़ाइल")}</h1>
          <p className="muted">{t(lang, "Photo • Council reg • ABHA/HPR (masked) • Bond docs • Verification", "फोटो • परिषद पंजीकरण • आभा/एचपीआर (मास्क्ड) • बॉण्ड दस्तावेज़ • सत्यापन")}</p></div>
        <button onClick={() => setShowReg(!showReg)} className="btn btn-orange ml-auto">＋ {t(lang, "Register doctor", "चिकित्सक जोड़ें")}</button>
      </div>

      {showReg && <RegForm facilities={facilities} onDone={() => { setShowReg(false); load(); }} />}

      <div className="card flex flex-wrap gap-2 p-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && load()} placeholder={t(lang, "Search name / reg no / speciality / mobile…", "नाम / पंजीकरण / विशेषज्ञता खोजें…")} className="input !w-56" />
        <select value={bondType} onChange={(e) => setBondType(e.target.value)} className="input !w-auto"><option value="">UG+PG</option><option value="UG">UG bond</option><option value="PG">PG bond</option></select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input !w-auto"><option value="">All status</option>{["Registered", "Posted", "Joined", "OnLeave", "Absent", "NotJoined", "Completed", "BondBreak"].map((s) => <option key={s}>{s}</option>)}</select>
        <button onClick={load} className="btn btn-primary">🔎 {t(lang, "Search", "खोजें")}</button>
        <span className="muted ml-auto self-center">{list.length} {t(lang, "doctors", "चिकित्सक")}</span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((d) => {
          const p = prog(d);
          return (
            <div key={d.id as number} className="card cursor-pointer p-3 hover:border-orange-400" onClick={() => openDetail(d.id as number)}>
              <div className="flex items-center gap-2.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-600 to-green-600 text-lg text-white font-extrabold">{String(d.full_name).replace("Dr. ", "").slice(0, 1)}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-extrabold">{String(d.full_name)}</p>
                  <p className="truncate text-[11px] text-slate-500">{String(d.speciality)} • {String(d.qualification)} • {String(d.college)}</p>
                </div>
                <span className={`badge border ${statusColor(String(d.bond_status))}`}>{String(d.bond_status)}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">
                <span className="badge border bg-slate-900 text-white">{String(d.bond_type)} • {inr(Number(d.bond_amount))}</span>
                <span className={`badge border ${statusColor(String(d.verification_status))}`}>{String(d.verification_status)}</span>
                <span className="badge border bg-white">📍 {String(d.facility_name || "—")} </span>
              </div>
              <div className="mt-2">
                <div className="flex justify-between text-[11px] font-bold"><span>⏳ {p.done}/{p.total} days • {p.left} left</span><span>{p.pct}%</span></div>
                <div className="progress mt-1"><div style={{ width: `${p.pct}%` }} /></div>
              </div>
              <p className="muted mt-1">Reg: {String(d.council_reg_no)} • ABHA {String(d.abha_id || "—")} • {String(d.mobile)}</p>
            </div>
          );
        })}
        {!list.length && <p className="muted card p-6 text-center sm:col-span-3">No doctors yet — seed sample data from Home, or register above.</p>}
      </div>

      {sel && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-3" onClick={() => { setSel(null); setDetail(null); }}>
          <div className="card max-h-[92vh] w-full max-w-2xl overflow-y-auto p-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start gap-3">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-blue-600 to-green-600 text-2xl text-white font-extrabold">{String((sel as Doc).full_name).replace("Dr. ", "").slice(0, 1)}</span>
              <div className="flex-1">
                <h2 className="text-lg font-extrabold">{String((sel as Doc).full_name)}</h2>
                <p className="text-[12px] text-slate-500">{String((sel as Doc).qualification)} • {String((sel as Doc).speciality)} • {String((sel as Doc).college)}, {String((sel as Doc).university)} ({String((sel as Doc).year_passing)})</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  <span className={`badge border ${statusColor(String((sel as Doc).bond_status))}`}>{String((sel as Doc).bond_status)}</span>
                  <span className="badge border bg-slate-900 text-white">{String((sel as Doc).bond_type)} bond • {inr(Number((sel as Doc).bond_amount))}</span>
                  <span className={`badge border ${statusColor(String((sel as Doc).verification_status))}`}>Docs: {String((sel as Doc).verification_status)}</span>
                </div>
              </div>
              <button onClick={() => { setSel(null); setDetail(null); }} className="btn btn-ghost !px-2.5">✕</button>
            </div>

            <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[12px]">
              {[["📱 Mobile", String((sel as Doc).mobile)], ["✉️ Email", String((sel as Doc).email || "—")], ["🪪 Council Reg", String((sel as Doc).council_reg_no)], ["🧬 ABHA/HPR", `${String((sel as Doc).abha_id || "masked")} / ${String((sel as Doc).hpr_id || "—")}`], ["📍 Posting", `${String((sel as Doc).facility_name || "—")} (${String((sel as Doc).facility_district || "")})`], ["⛰️ Terrain", String((sel as Doc).terrain_difficulty || "—")], ["▶️ Bond start", fmtDate(String((sel as Doc).bond_start_date))], ["🏁 Expected end", fmtDate(String((sel as Doc).bond_expected_end_date))]].map(([l, v]) => (
                <div key={l} className="rounded-xl bg-slate-50 p-2"><p className="text-[10px] font-bold uppercase text-slate-400">{l}</p><p className="truncate font-bold">{v}</p></div>
              ))}
            </div>

            <div className="mt-3 rounded-xl border p-2.5">
              <p className="text-[12px] font-extrabold">📎 Documents (bond agreement • degree • registration • posting order • joining report)</p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {["bondAgreement", "degree", "councilCert", "postingOrder"].map((k) => <span key={k} className="badge border bg-green-50 text-green-800">✓ {k}.pdf</span>)}
              </div>
              <div className="mt-2 flex gap-2">
                <button onClick={() => verify("Verified")} className="btn btn-green !py-1.5 text-[12px]">✓ Verify</button>
                <button onClick={() => verify("Rejected")} className="btn btn-ghost !py-1.5 text-[12px]">✕ Reject</button>
                <span className="muted self-center">DPDP 2023: full Aadhaar never stored.</span>
              </div>
            </div>

            <div className="mt-3 grid sm:grid-cols-2 gap-2">
              <div className="rounded-xl border p-2.5">
                <p className="text-[12px] font-extrabold">📍 Recent attendance ({detail?.attendance?.length ?? 0})</p>
                {(detail?.attendance as Doc[] | undefined)?.slice(0, 6).map((a) => (
                  <p key={a.id as number} className="flex justify-between border-b py-1 text-[11px]"><span>{String(a.date)} • {String(a.duty_type)}</span><span className={`badge border ${statusColor(String(a.status))}`}>{String(a.status)}</span></p>
                ))}
              </div>
              <div className="rounded-xl border p-2.5">
                <p className="text-[12px] font-extrabold">📜 Postings & bond events</p>
                {(detail?.postings as Doc[] | undefined)?.map((p) => (
                  <p key={p.id as number} className="border-b py-1 text-[11px]">📜 {String(p.order_no)} → {String(p.facility_name)} <span className="badge ml-1 border bg-white">{String(p.status)}</span></p>
                ))}
                {(detail?.events as Doc[] | undefined)?.map((e) => (
                  <p key={"e" + (e.id as number)} className="border-b py-1 text-[11px]">⚖️ {String(e.event_type)}: {String(e.remarks || "")} {Number(e.penalty_amount) ? `• ${inr(Number(e.penalty_amount))}` : ""}</p>
                ))}
                {!(detail?.events as Doc[] | undefined)?.length && !(detail?.postings as Doc[] | undefined)?.length && <p className="muted">—</p>}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function RegForm({ facilities, onDone }: { facilities: Doc[]; onDone: () => void }) {
  const { showToast } = useApp();
  const [f, setF] = useState<Record<string, string>>({ fullName: "", mobile: "", bondType: "UG", speciality: "General Medicine (MBBS)", qualification: "MBBS", bondDurationMonths: "36", bondAmount: "2000000" });
  const set = (k: string, v: string) => setF({ ...f, [k]: v });
  const submit = async () => {
    if (!f.fullName || !f.mobile) { showToast("Name + mobile required"); return; }
    const r = await api("/api/doctors", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, yearPassing: Number(f.yearPassing) || 2024, currentFacilityId: f.currentFacilityId ? Number(f.currentFacilityId) : null, bondStartDate: f.bondStartDate || new Date().toISOString().slice(0, 10), bondExpectedEndDate: f.bondExpectedEndDate || "2028-01-01" }) }).then((x) => x.json());
    if (r.ok) { showToast("Doctor registered ✓"); onDone(); } else showToast("Failed: " + (r.error || "").slice(0, 100));
  };
  return (
    <div className="card grid gap-2 p-4 sm:grid-cols-3">
      <div className="sm:col-span-3 font-extrabold">＋ {("New bonded doctor (works offline — syncs later)")}</div>
      {[["fullName", "Full name *"], ["mobile", "Mobile *"], ["email", "Email"], ["qualification", "Qualification"], ["college", "College"], ["councilRegNo", "Council reg no"], ["abhaId", "ABHA ID (masked)"], ["yearPassing", "Year passing"], ["bondStartDate", "Bond start (YYYY-MM-DD)"], ["bondExpectedEndDate", "Expected end"]].map(([k, l]) => (
        <div key={k}><label className="label">{l}</label><input value={f[k] || ""} onChange={(e) => set(k, e.target.value)} className="input" /></div>
      ))}
      <div><label className="label">Bond type</label><select value={f.bondType} onChange={(e) => set("bondType", e.target.value)} className="input"><option>UG</option><option>PG</option></select></div>
      <div><label className="label">Speciality</label><select value={f.speciality} onChange={(e) => set("speciality", e.target.value)} className="input">{["General Medicine (MBBS)", "General Surgery", "Anaesthesia", "Paediatrics", "Obstetrics & Gynaecology", "Orthopaedics", "General Medicine", "Community Medicine", "Radiology"].map((s) => <option key={s}>{s}</option>)}</select></div>
      <div><label className="label">Facility</label><select value={f.currentFacilityId || ""} onChange={(e) => set("currentFacilityId", e.target.value)} className="input"><option value="">— Unposted —</option>{facilities.map((x) => <option key={x.id as number} value={String(x.id)}>{String(x.name)} ({String(x.district)})</option>)}</select></div>
      <div className="sm:col-span-3"><button onClick={submit} className="btn btn-green w-full">✓ Register + generate bond profile</button></div>
    </div>
  );
}

export default function Page() {
  return <Suspense fallback={<div className="card p-6 text-sm">Loading…</div>}><Body /></Suspense>;
}
