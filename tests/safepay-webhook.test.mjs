import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const Module = require("node:module");
const ts = require("typescript");
function loadTypeScript(relativePath) {
 const helperPath = fileURLToPath(new URL(relativePath, import.meta.url));
 const source = readFileSync(helperPath, "utf8");
 const compiled = ts.transpileModule(source, {
  compilerOptions: {
   module: ts.ModuleKind.CommonJS,
   target: ts.ScriptTarget.ES2022,
  },
 }).outputText;
 const helper = new Module(helperPath);
 helper.filename = helperPath;
 helper.paths = Module._nodeModulePaths(path.dirname(helperPath));
 helper._compile(compiled, helperPath);
 return helper.exports;
}

const webhook = loadTypeScript("../src/lib/server/safepay-webhook-utils.ts");
const trackerUtils = loadTypeScript("../src/lib/server/safepay-tracker-utils.ts");
const {
 isValidSafepaySignature,
 parseSafepayPaymentEvent,
 safepayEventMatchesPayment,
} = webhook;
const secret = "test-only-webhook-secret";
const payload = {
 token: "evt_test_123",
 merchant_api_key: "sec_test_public",
 type: "payment.succeeded",
 data: {
  tracker: "track_test_123",
  state: "TRACKER_ENDED",
  amount: 1500000,
  currency: "PKR",
  metadata: { order_id: "booking_test_123" },
 },
};
const rawBody = JSON.stringify(payload);
const signature = createHmac("sha512", secret).update(rawBody).digest("hex");

test("validates Safepay HMAC signatures against the raw request body", () => {
 assert.equal(isValidSafepaySignature(rawBody, signature, secret), true);
 assert.equal(isValidSafepaySignature(`${rawBody} `, signature, secret), false);
 assert.equal(isValidSafepaySignature(rawBody, null, secret), false);
 assert.equal(isValidSafepaySignature(rawBody, "not-a-signature", secret), false);
});

test("matches only the expected successful tracker, order, amount, and currency", () => {
 const event = parseSafepayPaymentEvent(payload);
 const expected = {
  trackerToken: "track_test_123",
  bookingUid: "booking_test_123",
  amountPaisa: 1500000,
  currency: "PKR",
 };

 assert.equal(safepayEventMatchesPayment(event, expected), true);
 assert.equal(
  safepayEventMatchesPayment(event, { ...expected, amountPaisa: 1500001 }),
  false,
 );
 assert.equal(
  safepayEventMatchesPayment(event, { ...expected, bookingUid: "another_booking" }),
  false,
 );
 assert.equal(
  safepayEventMatchesPayment(
   parseSafepayPaymentEvent({ ...payload, type: "payment.failed" }),
   expected,
  ),
  false,
 );
});

test("recognizes a captured Safepay tracker only when all stored payment details match", () => {
 const tracker = trackerUtils.parseSafepayTracker({
  data: {
   tracker: {
    token: "track_test_123",
    state: "TRACKER_ENDED",
    metadata: {
     order_id: { value: "booking_test_123" },
    },
    charge: {
     capture: {
      kind: "CAPTURE",
      totals: { amount: 1500000, currency: "PKR" },
     },
    },
   },
  },
 });
 const expected = {
  trackerToken: "track_test_123",
  bookingUid: "booking_test_123",
  amountPaisa: 1500000,
  currency: "PKR",
 };

 assert.equal(trackerUtils.isSafepayPaymentCaptured(tracker, expected), true);
 assert.equal(
  trackerUtils.isSafepayPaymentCaptured(tracker, { ...expected, amountPaisa: 1 }),
  false,
 );
 assert.throws(() =>
  trackerUtils.parseSafepayTracker({ data: { tracker: { state: "TRACKER_ENDED" } } }),
 );
});
