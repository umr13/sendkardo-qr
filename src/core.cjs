"use strict";

const QRCode = require("qrcode");

const ERROR_CODES = Object.freeze({
  INVALID_OPTIONS: "INVALID_OPTIONS",
  INVALID_IBAN: "INVALID_IBAN",
  INVALID_AMOUNT: "INVALID_AMOUNT",
  INVALID_EXPIRY: "INVALID_EXPIRY",
  INVALID_CRC_INPUT: "INVALID_CRC_INPUT",
  INVALID_QR_OPTIONS: "INVALID_QR_OPTIONS"
});

const DEFAULT_QR_OPTIONS = Object.freeze({
  errorCorrectionLevel: "H",
  margin: 4,
  width: 900
});

class SendKardoError extends TypeError {
  constructor(code, message) {
    super(message);
    this.name = "SendKardoError";
    this.code = code;
  }
}

/**
 * Remove spaces and uppercase a Pakistani IBAN without validating it.
 *
 * @param {unknown} value
 * @returns {string}
 */
function normalizePakistaniIban(value) {
  if (typeof value !== "string") return "";
  return value.trim().toUpperCase().replace(/\s+/g, "");
}

/**
 * Validate the structure and ISO 13616 checksum of a Pakistani IBAN.
 *
 * @param {unknown} value
 * @returns {boolean}
 */
function isValidPakistaniIban(value) {
  const iban = normalizePakistaniIban(value);
  if (!/^PK\d{2}[A-Z]{4}[A-Z0-9]{16}$/.test(iban)) return false;

  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;

  for (const character of rearranged) {
    const expanded = /[A-Z]/.test(character)
      ? String(character.charCodeAt(0) - 55)
      : character;

    for (const digit of expanded) {
      remainder = (remainder * 10 + Number(digit)) % 97;
    }
  }

  return remainder === 1;
}

/**
 * Normalize an amount for the payload. Returns an empty string when omitted
 * and null when the supplied value is invalid.
 *
 * @param {unknown} value
 * @returns {string|null}
 */
function normalizeAmount(value) {
  if (value === undefined || value === null) return "";
  if (typeof value !== "string" && typeof value !== "number") return null;

  const raw = String(value).trim().replace(/,/g, "");
  if (!raw) return "";
  if (!/^\d+(?:\.\d{1,2})?$/.test(raw)) return null;

  const amount = Number(raw);
  if (!Number.isFinite(amount) || amount <= 0) return null;

  const normalized = raw.replace(/^0+(?=\d)/, "");
  return normalized.length <= 10 ? normalized : null;
}

/**
 * Calculate the CRC-16/CCITT-FALSE checksum used by the existing generator.
 *
 * @param {string} value
 * @returns {string}
 */
function crc16(value) {
  if (typeof value !== "string") {
    throw new SendKardoError(
      ERROR_CODES.INVALID_CRC_INPUT,
      "CRC input must be a string."
    );
  }

  let crc = 0xFFFF;

  for (let i = 0; i < value.length; i += 1) {
    crc ^= value.charCodeAt(i) << 8;

    for (let bit = 0; bit < 8; bit += 1) {
      crc = crc & 0x8000
        ? ((crc << 1) ^ 0x1021) & 0xFFFF
        : (crc << 1) & 0xFFFF;
    }
  }

  return crc.toString(16).toUpperCase().padStart(4, "0");
}

/**
 * Normalize and validate an optional YYYY-MM-DD expiry date.
 *
 * @param {unknown} value
 * @returns {string|null}
 */
function normalizeExpiry(value) {
  if (value === undefined || value === null || value === "") return "";
  if (typeof value !== "string") return null;

  const expiry = value.trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(expiry);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = match[4] === undefined ? 23 : Number(match[4]);
  const minute = match[5] === undefined ? 59 : Number(match[5]);
  const date = new Date(Date.UTC(year, month - 1, day, hour, minute));

  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day ||
    date.getUTCHours() !== hour ||
    date.getUTCMinutes() !== minute
  ) return null;

  return expiry;
}

/**
 * Return the next local calendar day in YYYY-MM-DD format.
 *
 * @param {Date} [now]
 * @returns {string}
 */
function getDefaultExpiry(now = new Date()) {
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) {
    throw new SendKardoError(
      ERROR_CODES.INVALID_EXPIRY,
      "Default expiry requires a valid Date."
    );
  }

  const expiry = new Date(now.getTime());
  expiry.setDate(expiry.getDate() + 1);

  const year = expiry.getFullYear();
  const month = String(expiry.getMonth() + 1).padStart(2, "0");
  const day = String(expiry.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Create the payment payload emitted by the SendKardo web generator.
 *
 * @param {{iban: string, amount?: string|number, expiry?: string}} options
 * @returns {string}
 */
function createRaastPayload(options) {
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new SendKardoError(
      ERROR_CODES.INVALID_OPTIONS,
      "createRaastPayload expects an options object."
    );
  }

  const iban = normalizePakistaniIban(options.iban);
  if (!isValidPakistaniIban(iban)) {
    throw new SendKardoError(
      ERROR_CODES.INVALID_IBAN,
      "Enter a valid 24-character Pakistani IBAN."
    );
  }

  const amount = normalizeAmount(options.amount);
  if (amount === null) {
    throw new SendKardoError(
      ERROR_CODES.INVALID_AMOUNT,
      "Amount must be positive, use no more than two decimal places, and fit within 10 characters."
    );
  }

  const expiry = normalizeExpiry(
    options.expiry || (amount ? getDefaultExpiry() : "")
  );
  if (expiry === null) {
    throw new SendKardoError(
      ERROR_CODES.INVALID_EXPIRY,
      "Expiry must be a valid date in YYYY-MM-DD or YYYY-MM-DDTHH:mm format."
    );
  }

  const dynamic = Boolean(amount || expiry);
  let payload = "000202";
  payload += "0102" + (dynamic ? "12" : "11");
  payload += "020200";
  payload += "0424" + iban;

  if (amount) {
    payload += "05" + String(amount.length).padStart(2, "0") + amount;
  }

  if (expiry) {
    const [datePart, timePart = "23:59"] = expiry.split("T");
    const [year, month, day] = datePart.split("-");
    payload += "0712" + day + month + year + timePart.replace(":", "");
  }

  payload += "1004";
  return payload + crc16(payload);
}

/**
 * Merge user QR rendering options with SendKardo's scan-friendly defaults.
 *
 * @param {object|undefined} options
 * @returns {object}
 */
function normalizeQrOptions(options) {
  if (options === undefined) return { ...DEFAULT_QR_OPTIONS };
  if (!options || typeof options !== "object" || Array.isArray(options)) {
    throw new SendKardoError(
      ERROR_CODES.INVALID_QR_OPTIONS,
      "QR options must be an object when provided."
    );
  }

  const normalized = { ...DEFAULT_QR_OPTIONS, ...options };
  if ("scale" in options && !("width" in options)) delete normalized.width;
  return normalized;
}

/**
 * Create a PNG data URL containing the Raast payment QR code.
 *
 * @param {{iban: string, amount?: string|number, expiry?: string}} options
 * @param {object} [qrOptions]
 * @returns {Promise<string>}
 */
async function createRaastQrDataUrl(options, qrOptions) {
  const payload = createRaastPayload(options);
  return QRCode.toDataURL(payload, {
    ...normalizeQrOptions(qrOptions),
    type: "image/png"
  });
}

/**
 * Create an SVG string containing the Raast payment QR code.
 *
 * @param {{iban: string, amount?: string|number, expiry?: string}} options
 * @param {object} [qrOptions]
 * @returns {Promise<string>}
 */
async function createRaastQrSvg(options, qrOptions) {
  const payload = createRaastPayload(options);
  return QRCode.toString(payload, {
    ...normalizeQrOptions(qrOptions),
    type: "svg"
  });
}

module.exports = {
  ERROR_CODES,
  SendKardoError,
  crc16,
  createRaastPayload,
  createRaastQrDataUrl,
  createRaastQrSvg,
  getDefaultExpiry,
  isValidPakistaniIban,
  normalizeAmount,
  normalizePakistaniIban
};
