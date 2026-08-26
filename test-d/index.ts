import {
  ERROR_CODES,
  createRaastPayload,
  createRaastQrDataUrl,
  createRaastQrSvg,
  type RaastQrOptions
} from "sendkardo-qr";

const payment = {
  iban: "PK33ABCD0000000000000000",
  amount: 500,
  expiry: "2026-12-31"
};
const qrOptions: RaastQrOptions = {
  errorCorrectionLevel: "H",
  width: 320,
  color: { dark: "#01411C", light: "#FFFFFFFF" }
};

const payload: string = createRaastPayload(payment);
const png: Promise<string> = createRaastQrDataUrl(payment, qrOptions);
const svg: Promise<string> = createRaastQrSvg(payment, qrOptions);
const qrErrorCode: "INVALID_QR_OPTIONS" = ERROR_CODES.INVALID_QR_OPTIONS;

void [payload, png, svg, qrErrorCode];
