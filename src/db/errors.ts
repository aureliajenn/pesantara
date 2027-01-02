// Kode dan status dari docs/pesantara-backend-role.id.md, bagian 5.
export const ERROR_STATUS = {
  INVALID_INPUT: 400,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CARD_OUTDATED: 409,
  CARD_CLOSED: 409,
  STOCK_CHANGED: 409,
  PRICE_CHANGED: 409,
  REPLY_WINDOW_CLOSED: 409,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
} as const;

export type ErrorCode = keyof typeof ERROR_STATUS;

// Kesalahan yang pesannya boleh ditampilkan kepada pengguna.
export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = "AppError";
  }

  get status() {
    return ERROR_STATUS[this.code];
  }
}
