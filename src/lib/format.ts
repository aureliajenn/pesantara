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

export function formatChatTime(iso: string, now = new Date()) {
  const date = new Date(iso);
  const day = dayKey.format(date);
  if (day === dayKey.format(now)) return clock.format(date);
  if (day === dayKey.format(now.getTime() - DAY_MS)) return "Kemarin";
  return shortDate.format(date);
}
