"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import type { Lang } from "./i18n";

export type Role = "state" | "district" | "institution" | "doctor" | "hr" | "vigilance" | "public";

type AppState = {
  role: Role;
  setRole: (r: Role) => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  userName: string;
  setUserName: (n: string) => void;
  district: string;
  setDistrict: (d: string) => void;
  offline: boolean;
  setOffline: (b: boolean) => void;
  toast: string | null;
  showToast: (m: string) => void;
};

const Ctx = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<Role>("state");
  const [lang, setLangState] = useState<Lang>("en");
  const [userName, setUserName] = useState("Dr. State Nodal Officer");
  const [district, setDistrict] = useState("Chamoli");
  const [offline, setOffline] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const r = localStorage.getItem("uk-role") as Role | null;
      const l = localStorage.getItem("uk-lang") as Lang | null;
      const n = localStorage.getItem("uk-name");
      const d = localStorage.getItem("uk-district");
      if (r) setRoleState(r);
      if (l) setLangState(l);
      if (n) setUserName(n);
      if (d) setDistrict(d);
    } catch {}
  }, []);

  const setRole = (r: Role) => {
    setRoleState(r);
    try { localStorage.setItem("uk-role", r); } catch {}
  };
  const setLang = (l: Lang) => {
    setLangState(l);
    try { localStorage.setItem("uk-lang", l); } catch {}
  };

  const showToast = (m: string) => {
    setToast(m);
    setTimeout(() => setToast(null), 3200);
  };

  return (
    <Ctx.Provider value={{ role, setRole, lang, setLang, userName, setUserName, district, setDistrict, offline, setOffline, toast, showToast }}>
      {children}
      {toast && (
        <div className="fixed bottom-4 left-1/2 z-[100] -translate-x-1/2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-medium text-white shadow-xl">
          {toast}
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp outside provider");
  return v;
}

export const roleLabel = (role: Role) => {
  const m: Record<Role, string> = {
    state: "State Admin",
    district: "District Admin (CMO)",
    institution: "Institution Admin",
    doctor: "Bonded Doctor",
    hr: "HR / Establishment",
    vigilance: "Vigilance Officer",
    public: "Public Viewer",
  };
  return m[role];
};
