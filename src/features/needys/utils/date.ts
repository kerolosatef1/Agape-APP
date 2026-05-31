import { IApiDate } from "../types/needys.types";

export function toApiDate(d: Date): IApiDate {
  return {
    year: d.getFullYear(),
    month: d.getMonth() + 1, // JS أشهر 0-based
    day: d.getDate(),
    dayOfWeek: d.getDay(),
  };
}

export function fromApiDate(v: IApiDate | string | null | undefined): Date {
  if (!v) return new Date();
  if (typeof v === "string") {
    const parsed = new Date(v);
    return isNaN(parsed.getTime()) ? new Date() : parsed;
  }
  return new Date(v.year, Math.max(0, (v.month || 1) - 1), v.day || 1);
}

export function formatApiDate(v: IApiDate | string | null | undefined, locale = "ar-EG"): string {
  if (!v) return "—";
  const d = fromApiDate(v);
  return d.toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
}