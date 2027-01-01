"use client";
import { api } from "@/lib/localdb";
import { useEffect, useState } from "react";
import { useApp } from "@/lib/store";
import { t } from "@/lib/i18n";

type R = Record<string, string & number & boolean>;

export default function Notifications() {
  const { lang, showToast } = useApp();
  const [rows, setRows] = useState<R[]>([]);

  async function load() {
    const r = await api("/api/records?type=notifications&limit=80").then((x) => x.json()).catch(() => ({ rows: [] }));
    setRows(r.rows || []);
  }
  useEffect(() => { load(); }, []);

  async function read(id: number) {
    await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "notify-read", id }) });
    load();
  }
  async function test() {
    await api("/api/records", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "notify", recipientRole: "doctor", title: "Test alert — joining deadline", message: "Demo: posting order alert via SMS + WhatsApp + Email + InApp.", channel: "WhatsApp" }) });
    showToast(t(lang, "Test alert queued (SMS+WhatsApp+Email)", "परीक्षण अलर्ट भेजा गया"));
    load();
  }

  const chan = (c: string) => (c === "SMS" ? "💬" : c === "WhatsApp" ? "🟢" : c === "Email" ? "✉️" : "🔔");

  return (
    <div className="space-y-3">
      <div className="card flex flex-wrap items-center gap-2 p-3">
        <div><h1 className="section-title">🔔 {t(lang, "Notification Centre (SMS • Email • WhatsApp • In-App)", "अलर्ट केंद्र")}</h1>
          <p className="muted">{t(lang, "Posting order • joining deadline • attendance default • leave decision • bond completion • verification", "तैनाती • जॉइनिंग समय-सीमा • अनुपस्थिति • अवकाश निर्णय • बॉण्ड पूर्णता • सत्यापन")}</p></div>
        <button onClick={test} className="btn btn-orange ml-auto">＋ Send test alert</button>
      </div>
      <div className="grid gap-2">
        {rows.map((n) => (
          <div key={String(n.id)} className={"card flex items-start gap-2.5 p-3 " + (!n.is_read ? "border-orange-300 bg-orange-50/40" : "")}>
            <span className="text-xl">{chan(String(n.channel))}</span>
            <div className="flex-1">
              <p className="text-[13px] font-extrabold">{String(n.title)} <span className="badge ml-1 border bg-white">{String(n.channel)} → {String(n.recipient_role)}</span></p>
              <p className="text-[12px] text-slate-600">{String(n.message || "")}</p>
              <p className="muted mt-0.5">{new Date(String(n.created_at)).toLocaleString("en-IN")}</p>
            </div>
            {!n.is_read && <button onClick={() => read(Number(n.id))} className="btn btn-ghost !px-2.5 !py-1 text-[11px]">Mark read</button>}
          </div>
        ))}
        {!rows.length && <p className="muted card p-6 text-center">No alerts — seed data from Home.</p>}
      </div>
      <div className="card border-blue-200 bg-blue-50 p-3 text-[12px]">
        <p className="font-extrabold">📡 Delivery design (low-bandwidth hills)</p>
        <p>SMS gateway (2G-safe) as primary for deadlines/absentee alerts; WhatsApp + Email as rich channels; In-App inbox always. Reminder engine: T-7/T-3/T-1 day before joining deadline & bond completion. All sends logged with audit trail.</p>
      </div>
    </div>
  );
}
