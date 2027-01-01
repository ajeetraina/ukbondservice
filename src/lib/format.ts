export function fmtDate(d: string | Date | null | undefined) {
  if (!d) return "—";
  try {
    const dt = new Date(d);
    return dt.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  } catch { return String(d); }
}
export function daysBetween(a: string, b: string) {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86400000);
}
export function bondProgress(start: string | null, end: string | null) {
  if (!start || !end) return { pct: 0, done: 0, total: 1, left: 0 };
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  const now = Date.now();
  const total = Math.max(1, Math.round((e - s) / 86400000));
  const done = Math.min(total, Math.max(0, Math.round((now - s) / 86400000)));
  const left = Math.max(0, total - done);
  const pct = Math.round((done / total) * 100);
  return { pct, done, total, left };
}
export function inr(n: number) {
  return "₹" + Number(n || 0).toLocaleString("en-IN");
}
export const facilityTypeColor = (t: string) => {
  if (t.includes("Medical")) return "bg-purple-100 text-purple-800 border-purple-200";
  if (t.includes("District")) return "bg-blue-100 text-blue-800 border-blue-200";
  if (t.includes("Sub")) return "bg-cyan-100 text-cyan-800 border-cyan-200";
  if (t.includes("CHC")) return "bg-teal-100 text-teal-800 border-teal-200";
  if (t.includes("PHC")) return "bg-green-100 text-green-800 border-green-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
};
export const terrainBadge = (t: string | null) => {
  if (!t) return "bg-slate-100 text-slate-600";
  if (t.includes("Very")) return "bg-red-100 text-red-800";
  if (t.includes("Difficult")) return "bg-orange-100 text-orange-800";
  if (t.includes("Moderate")) return "bg-yellow-100 text-yellow-800";
  return "bg-green-100 text-green-800";
};
export const statusColor = (s: string) => {
  const x = (s || "").toLowerCase();
  if (x.includes("present") || x.includes("joined") || x.includes("approved") || x.includes("completed") || x.includes("resolved") || x.includes("verified")) return "bg-green-100 text-green-800 border-green-200";
  if (x.includes("absent") || x.includes("break") || x.includes("reject") || x.includes("pending") && x.includes("overdue")) return "bg-red-100 text-red-800 border-red-200";
  if (x.includes("pending") || x.includes("ordered") || x.includes("open")) return "bg-amber-100 text-amber-800 border-amber-200";
  if (x.includes("leave") || x.includes("transfer") || x.includes("progress")) return "bg-blue-100 text-blue-800 border-blue-200";
  return "bg-slate-100 text-slate-700 border-slate-200";
};
