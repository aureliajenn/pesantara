// Imitates the agent that reads quantities. The backend replaces this file.

// Sizes and order numbers are not quantities.
const NOT_AMOUNTS = /\b(180|160)(\s*x\s*200)?\b|\b(50\s*x\s*70)\b|\b(so|inv)[-\s]?\d+/gi;

function findAmount(text: string) {
  return text.replace(NOT_AMOUNTS, " ").match(/(?:(?<=^|\s)[-−])?\b\d+\b/)?.[0];
}

export function readAmount(text: string) {
  const amount = Number(findAmount(text)?.replace("−", "-"));
  return amount > 0 ? amount : undefined;
}

// A quantity that can not be used, as the customer wrote it.
export function readInvalidAmount(text: string) {
  const amount = findAmount(text);
  return amount && !readAmount(text) ? amount.replace("-", "−") : undefined;
}
