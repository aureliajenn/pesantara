const TIME_ZONE = "Asia/Jakarta";
const DAY_MS = 24 * 60 * 60 * 1000;

const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE });
const clock = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  hour: "2-digit",
  minute: "2-digit",
});
const shortDate = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "short",
});

const fullDate = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "long",
  year: "numeric",
});

const dayAndMonth = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "long",
});

const wholeNumber = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

const shortFullDate = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

const longDate = new Intl.DateTimeFormat("id-ID", {
  timeZone: TIME_ZONE,
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatNumber(value: number) {
  return wholeNumber.format(value);
}

export function formatRupiah(amount: number) {
  return `${amount < 0 ? "−" : ""}Rp${wholeNumber.format(Math.abs(amount))}`;
}

const seconds = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatDuration(ms: number) {
  return `${seconds.format(ms / 1000)} dtk`;
}

export function formatDate(iso: string) {
  return fullDate.format(new Date(iso));
}

export function formatShortDate(iso: string) {
  return shortFullDate.format(new Date(iso));
}

export function formatLongDate(date: Date) {
  return longDate.format(date);
}

export function formatDayAndMonth(iso: string) {
  return dayAndMonth.format(new Date(iso));
}

export function formatDayAndShortMonth(iso: string) {
  return shortDate.format(new Date(iso));
}

export function formatClock(iso: string) {
  return clock.format(new Date(iso));
}

export function formatChatDay(iso: string, now = new Date()) {
  const date = new Date(iso);
  const day = dayKey.format(date);
  if (day === dayKey.format(now)) return "Hari ini";
  if (day === dayKey.format(now.getTime() - DAY_MS)) return "Kemarin";
  return shortFullDate.format(date);
}

// "hari ini" and "kemarin" are lowercase inside a sentence, month names are not.
export function formatDayInSentence(iso: string, now = new Date()) {
  const day = formatChatDay(iso, now);
  return /^\d/.test(day) ? day : day.toLowerCase();
}

export function formatChatTime(iso: string, now = new Date()) {
  const date = new Date(iso);
  const day = dayKey.format(date);
  if (day === dayKey.format(now)) return clock.format(date);
  if (day === dayKey.format(now.getTime() - DAY_MS)) return "Kemarin";
  return shortDate.format(date);
}
