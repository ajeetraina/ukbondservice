"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/lib/store";
import { t, ROLES } from "@/lib/i18n";

export default function Login() {
  const { lang, setRole, setUserName, showToast } = useApp();
  const [mobile, setMobile] = useState("94105XXXX1");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);
  const [role, setR] = useState("doctor");
  const router = useRouter();

  const send = () => {
    if (mobile.replace(/\D/g, "").length < 10) { showToast(t(lang, "Enter valid 10-digit mobile", "वैध 10-अंकीय मोबाइल दर्ज करें")); return; }
    setSent(true);
    showToast(t(lang, "Demo OTP sent: 123456 (SMS + WhatsApp)", "डेमो ओटीपी भेजा गया: 123456"));
  };
  const verify = () => {
    if (otp !== "123456") { showToast(t(lang, "Invalid OTP — use 123456 in demo", "गलत ओटीपी — डेमो में 123456 लिखें")); return; }
    setRole(role as never);
    const names: Record<string, string> = { state: "State Nodal Officer (DME)", district: "CMO Chamoli", institution: "MOIC, CHC Joshimath", doctor: "Dr. Anjali Rawat (Bonded MO)", hr: "HR Establishment Clerk", vigilance: "Vigilance Inspector", public: "Public Viewer" };
    setUserName(names[role] || "Portal User");
    try { localStorage.setItem("uk-name", names[role] || "Portal User"); } catch {}
    showToast(t(lang, "Logged in with OTP ✓", "ओटीपी से लॉगिन सफल ✓"));
    router.push(role === "public" ? "/" : "/dashboard");
  };

  return (
    <div className="mx-auto max-w-md space-y-3">
      <div className="card p-5">
        <p className="text-4xl">🔐</p>
        <h1 className="section-title mt-1"> {t(lang, "Secure OTP Login", "सुरक्षित ओटीपी लॉगिन")}</h1>
        <p className="muted">{t(lang, "Mobile OTP • Role-based access • Audit trail • DPDP 2023", "मोबाइल ओटीपी • भूमिका-आधारित एक्सेस • ऑडिट ट्रेल • डीपीडीपी 2023")}</p>
        <label className="label mt-4">{t(lang, "Select role", "भूमिका चुनें")}</label>
        <select value={role} onChange={(e) => setR(e.target.value)} className="input">
          {ROLES.map((r) => <option key={r.id} value={r.id}>{lang === "hi" ? r.hi : r.en}</option>)}
        </select>
        <label className="label mt-3">{t(lang, "Mobile number", "मोबाइल नंबर")}</label>
        <div className="flex gap-2">
          <input value={mobile} onChange={(e) => setMobile(e.target.value)} className="input" placeholder="94105XXXXX" inputMode="numeric" />
          <button onClick={send} className="btn btn-orange shrink-0">{t(lang, "Send OTP", "ओटीपी भेजें")}</button>
        </div>
        {sent && (
          <>
            <label className="label mt-3">{t(lang, "Enter OTP (demo: 123456)", "ओटीपी दर्ज करें (डेमो: 123456)")}</label>
            <input value={otp} onChange={(e) => setOtp(e.target.value)} className="input text-center text-xl font-extrabold tracking-[0.4em]" placeholder="••••••" inputMode="numeric" maxLength={6} />
            <button onClick={verify} className="btn btn-primary mt-3 w-full">✓ {t(lang, "Verify & Login", "सत्यापित करें व लॉगिन")}</button>
          </>
        )}
        <div className="mt-3 rounded-xl bg-blue-50 border border-blue-100 p-2.5 text-[11px] text-blue-900">
          {t(lang, "Low-bandwidth ready: OTP via SMS works on 2G. Sessions cached for offline attendance. No Aadhaar number stored — only masked ABHA/HPR IDs.", "कम-बैंडविड्थ हेतु: 2G पर SMS ओटीपी। ऑफ़लाइन उपस्थिति हेतु सत्र कैश। आधार नंबर संग्रहित नहीं — केवल मास्क्ड आभा/एचपीआर।")}
        </div>
      </div>
      <div className="card p-4 text-[12px]">
        <p className="font-extrabold">🧪 {t(lang, "Demo credentials", "डेमो विवरण")}</p>
        <p className="muted">Mobile: any 10 digits • OTP: 123456 • Switch role from top bar anytime</p>
      </div>
    </div>
  );
}
