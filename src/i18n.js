// Simple i18n for sendkardo-qr (English + Urdu)
let locale = "en";

const MESSAGES = {
  en: {
    INVALID_OPTIONS: "createRaastPayload expects an options object.",
    INVALID_IBAN: "Enter a valid 24-character Pakistani IBAN.",
    INVALID_AMOUNT:
      "Amount must be positive, use no more than two decimal places, and fit within 10 characters.",
    INVALID_EXPIRY:
      "Expiry must be a valid date in YYYY-MM-DD or YYYY-MM-DDTHH:mm format.",
    INVALID_CRC_INPUT: "CRC input must be a string.",
    INVALID_QR_OPTIONS: "QR options must be an object when provided.",
    DEFAULT_EXPIRY_INVALID: "Default expiry requires a valid Date."
  },
  ur: {
    INVALID_OPTIONS: "createRaastPayload ایک options آبجیکٹ کی توقع کرتا ہے۔",
    INVALID_IBAN: "براہِ کرم 24 حرفی درست پاکستانی IBAN داخل کریں۔",
    INVALID_AMOUNT:
      "رقم مثبت ہونی چاہیے، زیادہ سے زیادہ دو اعشاری مقامات استعمال کریں، اور 10 حروف میں فٹ ہونی چاہیے۔",
    INVALID_EXPIRY:
      "میعاد ایک درست تاریخ ہونی چاہیے YYYY-MM-DD یا YYYY-MM-DDTHH:mm کے فارمیٹ میں۔",
    INVALID_CRC_INPUT: "CRC ان پٹ ایک سٹرنگ ہونی چاہیے۔",
    INVALID_QR_OPTIONS: "جب فراہم کی جائیں تو QR آپشنز ایک آبجیکٹ ہونا چاہیے۔",
    DEFAULT_EXPIRY_INVALID: "ڈیفالٹ میعاد کے لیے ایک درست Date درکار ہے۔"
  }
};

export function setLocale(lang) {
  locale = String(lang || "en").toLowerCase().startsWith("ur") ? "ur" : "en";
}

export function getLocale() {
  return locale;
}

export function getMessage(code) {
  const c = String(code);
  if (MESSAGES[locale] && MESSAGES[locale][c]) return MESSAGES[locale][c];
  if (MESSAGES.en && MESSAGES.en[c]) return MESSAGES.en[c];
  return c;
}
