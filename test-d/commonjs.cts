import sendkardo = require("sendkardo-qr");

const png: Promise<string> = sendkardo.createRaastQrDataUrl({
  iban: "PK33ABCD0000000000000000"
});

void png;
