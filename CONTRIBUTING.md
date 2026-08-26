# Contributing to the sendkardo-qr package

Use Node.js 18 or newer and run package commands from this directory.

```sh
npm install
npm test
npm run check
```

The payload strings covered by regression tests are the package's compatibility contract. Do not change their output unintentionally. Discuss deliberate payload-format changes first and release them as a breaking major version.

Keep changes focused, include tests for behavior changes, and avoid runtime dependencies unless their benefit outweighs the added package size and maintenance cost.
