import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { DateTime } from "luxon";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const formatDateShort = (isoDate: string | Date, timezone = "UTC") => {
  return DateTime.fromISO(isoDate instanceof Date ? isoDate.toISOString() : isoDate, {
    zone: timezone,
  }).toFormat("MMM dd, yyyy");
};

export const formatRelative = (isoDate: string | Date, timezone = "UTC") => {
  const dt = DateTime.fromISO(isoDate instanceof Date ? isoDate.toISOString() : isoDate, {
    zone: timezone,
  });
  return dt.toRelative({ base: DateTime.now().setZone(timezone), style: "short" });
};

export const formatTime = (isoDate: string | Date, timezone = "UTC") => {
  return DateTime.fromISO(isoDate instanceof Date ? isoDate.toISOString() : isoDate, {
    zone: timezone,
  }).toFormat("h:mm a");
};

export const isProPlan = (plan: string | undefined | null) => plan === "PRO";

export const hexOrDefault = (value: string | null | undefined, fallback = "#7C3AED") =>
  value?.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i) ? value : fallback;
