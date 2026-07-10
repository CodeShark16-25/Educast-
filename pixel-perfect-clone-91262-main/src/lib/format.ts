import { format, formatDistanceToNow, isToday, isTomorrow, parseISO } from "date-fns";

const safeParse = (v: string | Date) => (typeof v === "string" ? parseISO(v) : v);

export function formatDate(v: string | Date) {
  return format(safeParse(v), "MMM d, yyyy");
}

export function formatTime(v: string | Date) {
  return format(safeParse(v), "h:mm a");
}

export function formatDateTime(v: string | Date) {
  return format(safeParse(v), "MMM d, yyyy • h:mm a");
}

export function relative(v: string | Date) {
  return formatDistanceToNow(safeParse(v), { addSuffix: true });
}

export function dayLabel(v: string | Date) {
  const d = safeParse(v);
  if (isToday(d)) return "Today";
  if (isTomorrow(d)) return "Tomorrow";
  return format(d, "EEE, MMM d");
}
