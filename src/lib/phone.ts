// Turns "+62 812-…", "62812…" and "0812 …" into "0812…".
export function normalizePhone(input: string) {
  return input.replace(/\D/g, "").replace(/^62/, "0");
}

// "081200000006" becomes "0812-0000-0006".
export function formatPhone(phone: string) {
  return phone.replace(/(\d{4})(?=\d)/g, "$1-");
}

export function isMobilePhone(phone: string) {
  return /^08\d{7,11}$/.test(phone);
}
