export interface RaastPayloadOptions {
  /** A 24-character Pakistani IBAN. Spaces and letter casing are normalized. */
  iban: string;
  /** Optional positive payment amount with no more than two decimal places. */
  amount?: string | number;
  /** Optional expiry in YYYY-MM-DD or YYYY-MM-DDTHH:mm format. Defaults to tomorrow at 23:59 when amount is present. */
  expiry?: string;
}

export type QrErrorCorrectionLevel =
  | "L"
  | "M"
  | "Q"
  | "H"
  | "low"
  | "medium"
  | "quartile"
  | "high";

export interface RaastQrOptions {
  /** QR error correction level. Defaults to H. */
  errorCorrectionLevel?: QrErrorCorrectionLevel;
  /** Quiet-zone width in modules. Defaults to 4. */
  margin?: number;
  /** Scale factor. Ignored when width is provided. */
  scale?: number;
  /** Image width and height in pixels. Defaults to 900. */
  width?: number;
  /** Optional fixed QR version from 1 through 40. */
  version?: number;
  /** Optional fixed mask pattern from 0 through 7. */
  maskPattern?: number;
  /** Dark and light colors in hexadecimal RGBA notation. */
  color?: {
    dark?: string;
    light?: string;
  };
}

export type SendKardoErrorCode =
  | "INVALID_OPTIONS"
  | "INVALID_IBAN"
  | "INVALID_AMOUNT"
  | "INVALID_EXPIRY"
  | "INVALID_CRC_INPUT"
  | "INVALID_QR_OPTIONS";

export declare const ERROR_CODES: Readonly<{
  INVALID_OPTIONS: "INVALID_OPTIONS";
  INVALID_IBAN: "INVALID_IBAN";
  INVALID_AMOUNT: "INVALID_AMOUNT";
  INVALID_EXPIRY: "INVALID_EXPIRY";
  INVALID_CRC_INPUT: "INVALID_CRC_INPUT";
  INVALID_QR_OPTIONS: "INVALID_QR_OPTIONS";
}>;

export declare class SendKardoError extends TypeError {
  readonly code: SendKardoErrorCode;
  constructor(code: SendKardoErrorCode, message: string);
}

/** Create a payment payload using SendKardo's supported Raast payload format. */
export declare function createRaastPayload(options: RaastPayloadOptions): string;

/** Create a PNG data URL containing the Raast payment QR code. */
export declare function createRaastQrDataUrl(
  options: RaastPayloadOptions,
  qrOptions?: RaastQrOptions
): Promise<string>;

/** Create an SVG string containing the Raast payment QR code. */
export declare function createRaastQrSvg(
  options: RaastPayloadOptions,
  qrOptions?: RaastQrOptions
): Promise<string>;

/** Return the next local calendar day in YYYY-MM-DD format. */
export declare function getDefaultExpiry(now?: Date): string;

/** Validate the structure and checksum of a Pakistani IBAN. */
export declare function isValidPakistaniIban(value: unknown): boolean;

/** Remove spaces and uppercase a Pakistani IBAN without validating it. */
export declare function normalizePakistaniIban(value: unknown): string;

/** Normalize an amount, return an empty string when omitted, or null when invalid. */
export declare function normalizeAmount(value: unknown): string | null;

/** Calculate the CRC-16 checksum used by the payment payload. */
export declare function crc16(value: string): string;

/** Set the current locale for error messages. Use 'en' (default) or 'ur'. */
export declare function setLocale(lang?: string): void;

/** Get the current locale. */
export declare function getLocale(): string;
