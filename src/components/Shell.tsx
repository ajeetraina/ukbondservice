"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useApp, roleLabel } from "@/lib/store";
import { t } from "@/lib/i18n";

const NAV = [
  { href: "/", en: "Home / State Dashboard", hi: "मुख्य / राज्य डैशबोर्ड", icon: "🏔️", roles: ["state","district","institution","doctor","hr","vigilance","public"] },
  { href: "/dashboard", en: "Command Centre", hi: "कमांड सेंटर", icon: "📊", roles: ["state","district","institution","hr","vigilance"] },
  { href: "/doctors", en: "Doctors & Bonds", hi: "चिकित्सक व बॉण्ड", icon: "👩‍⚕️", roles: ["state","district","institution","hr","vigilance","doctor"] },
  { href: "/facilities", en: "Facilities & Vacancies", hi: "सुविधाएँ व रिक्तियाँ", icon: "🏥", roles: ["state","district","institution","hr","vigilance","public","doctor"] },
  { href: "/postings", en: "Posting & Transfer", hi: "तैनाती व स्थानांतरण", icon: "📜", roles: ["state","district","institution","hr","doctor"] },
  { href: "/attendance", en: "Attendance & Roster", hi: "उपस्थिति व रोस्टर", icon: "📍", roles: ["state","district","institution","doctor","hr","vigilance"] },
  { href: "/leaves", en: "Leave Management", hi: "अवकाश प्रबंधन", icon: "🗓️", roles: ["state","district","institution","doctor","hr"] },
  { href: "/performance", en: "Performance", hi: "प्रदर्शन", icon: "📈", roles: ["state","district","institution","doctor","vigilance"] },
  { href: "/bond", en: "Bond & Clearance", hi: "बॉण्ड व अनापत्ति", icon: "✅", roles: ["state","district","hr","doctor","institution"] },
  { href: "/field", en: "Inspection & Grievance", hi: "निरीक्षण व शिकायत", icon: "🔍", roles: ["state","district","institution","doctor","vigilance","hr"] },
  { href: "/reports", en: "SRS & Documents", hi: "एसआरएस व दस्तावेज़", icon: "📚", roles: ["state","district","institution","doctor","hr","vigilance","public"] },
  { href: "/notifications", en: "Alerts", hi: "अलर्ट", icon: "🔔", roles: ["state","district","institution","doctor","hr","vigilance"] },
];

export default function Shell({ children }: { children: React.ReactNode }) {
  const { role, setRole, lang, setLang, userName, offline, setOffline } = useApp();
  const path = usePathname();
  // True when served through the login gate's decrypting service worker (protected build).
  const [gated, setGated] = useState(false);
  useEffect(() => { setGated(!!navigator.serviceWorker?.controller); }, []);
  const items = NAV.filter((n) => n.roles.includes(role));

  return (
    <div className="min-h-screen bg-[#eef3f7]">
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-orange-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2 sm:gap-3 sm:px-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-orange-600 via-white to-green-700 text-lg font-bold shadow">🏔️</span>
            <span className="hidden sm:block">
              <span className="block text-[13px] font-extrabold leading-tight text-slate-900">
                {t(lang, "UK Bond Seva Portal", "यूके बॉण्ड सेवा पोर्टल")}
              </span>
              <span className="block text-[10px] font-medium text-slate-500">DME • DHS Uttarakhand | उत्तराखण्ड</span>
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setOffline(!offline)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${offline ? "bg-amber-100 text-amber-800 border border-amber-300" : "bg-green-100 text-green-800 border border-green-300"}`}
              title="Simulate offline mode for hill areas"
            >
              {offline ? "📴 Offline (sim)" : "🌐 Online"}
            </button>
            <div className="flex overflow-hidden rounded-full border border-slate-300 text-[11px] font-bold">
              <button onClick={() => setLang("en")} className={`px-2.5 py-1 ${lang === "en" ? "bg-slate-900 text-white" : "bg-white"}`}>EN</button>
              <button onClick={() => setLang("hi")} className={`px-2.5 py-1 ${lang === "hi" ? "bg-slate-900 text-white" : "bg-white"}`}>हिं</button>
            </div>
            <select value={role} onChange={(e) => setRole(e.target.value as never)} className="max-w-[130px] sm:max-w-[190px] rounded-full border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold">
              <option value="state">State Admin</option>
              <option value="district">District (CMO)</option>
              <option value="institution">Institution</option>
              <option value="doctor">Doctor</option>
              <option value="hr">HR</option>
              <option value="vigilance">Vigilance</option>
              <option value="public">Public</option>
            </select>
            <Link href="/login" className="hidden sm:grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-sm text-white" title={userName}>👤</Link>
            {gated && <a href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/__logout/`} className="grid h-8 w-8 place-items-center rounded-full border border-slate-300 bg-white text-sm" title="Sign out (require username & password again)">🔒</a>}
          </div>
        </div>
        <div className="bg-gradient-to-r from-orange-600 via-white to-green-700 h-[3px]" />
      </header>

      <div className="mx-auto flex max-w-7xl gap-0 sm:gap-4 sm:px-4">
        {/* Side nav desktop */}
        <aside className="hidden w-60 shrink-0 py-4 sm:block">
          <div className="rounded-2xl border bg-white p-3 shadow-sm">
            <div className="rounded-xl bg-slate-900 p-3 text-white">
              <p className="text-[11px] uppercase tracking-wide text-slate-300">{t(lang, "Logged in as", "लॉगिन भूमिका")}</p>
              <p className="text-sm font-bold">{roleLabel(role)}</p>
              <p className="truncate text-xs text-slate-300">{userName}</p>
            </div>
            <nav className="mt-2 space-y-0.5">
              {items.map((n) => (
                <Link key={n.href} href={n.href} className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-semibold ${path === n.href ? "bg-orange-50 text-orange-800 border border-orange-200" : "text-slate-700 hover:bg-slate-50"}`}>
                  <span>{n.icon}</span>
                  <span>{t(lang, n.en, n.hi)}</span>
                </Link>
              ))}
            </nav>
            <div className="mt-3 rounded-xl bg-blue-50 p-2.5 text-[11px] text-blue-900 border border-blue-100">
              {t(lang, "DPDP Act 2023: No full Aadhaar stored. OTP login + audit trail enabled.", "डीपीडीपी अधिनियम 2023: पूर्ण आधार संग्रहित नहीं। ओटीपी लॉगिन + ऑडिट ट्रेल।")}
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1 px-3 py-3 sm:px-0 sm:py-4 pb-24 sm:pb-8">{children}</main>
      </div>

      {/* Bottom nav mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t bg-white/95 backdrop-blur sm:hidden">
        <div className="grid grid-cols-6 gap-0.5 px-1 py-1.5">
          {[
            { href: "/", icon: "🏠", label: "Home" },
            { href: "/doctors", icon: "👩‍⚕️", label: "Doctors" },
            { href: "/attendance", icon: "📍", label: "Attend" },
            { href: "/facilities", icon: "🏥", label: "Facil." },
            { href: "/bond", icon: "✅", label: "Bond" },
            { href: "/dashboard", icon: "📊", label: "Stats" },
          ].map((n) => (
            <Link key={n.href+n.label} href={n.href} className={`flex flex-col items-center rounded-lg py-1 text-[10px] font-bold ${path === n.href ? "text-orange-700" : "text-slate-500"}`}>
              <span className="text-lg leading-none">{n.icon}</span>{n.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
