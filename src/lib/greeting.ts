const hour = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jakarta", hour: "2-digit" });

export function greetingFor(date: Date) {
  const now = Number(hour.format(date));
  if (now >= 4 && now < 11) return "Selamat pagi";
  if (now >= 11 && now < 15) return "Selamat siang";
  if (now >= 15 && now < 18) return "Selamat sore";
  return "Selamat malam";
}
