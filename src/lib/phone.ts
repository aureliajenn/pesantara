// Turns "+62 812-…", "62812…" and "0812 …" into "0812…".
export function normalizePhone(input: string) {
  return input.replace(/\D/g, "").replace(/^62/, "0");
}

export function isMobilePhone(phone: string) {
  return /^08\d{7,11}$/.test(phone);
}
