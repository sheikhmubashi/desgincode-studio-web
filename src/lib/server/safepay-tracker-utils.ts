type JsonRecord = Record<string, unknown>;

export type SafepayTracker = {
 token: string;
 state: string;
 captured: boolean;
 amount: number | null;
 currency: string | null;
 orderId: string | null;
};

function record(value: unknown): JsonRecord | null {
 return typeof value === "object" && value !== null
  ? (value as JsonRecord)
  : null;
}

function stringValue(value: unknown) {
 return typeof value === "string" && value.trim() ? value.trim() : null;
}

function numberValue(value: unknown) {
 if (
  typeof value !== "number" &&
  (typeof value !== "string" || !value.trim())
 ) {
  return null;
 }
 const parsed = Number(value);
 return Number.isFinite(parsed) ? parsed : null;
}

function metadataValue(metadata: unknown, key: string) {
 const entries = record(metadata);
 const value = record(entries?.[key]);
 return stringValue(value?.value) ?? stringValue(entries?.[key]);
}

function findTracker(response: unknown) {
 const root = record(response);
 const data = record(root?.data);
 const nestedData = record(data?.data);
 return [
  record(data?.tracker),
  record(nestedData?.tracker),
  record(root?.tracker),
  data,
  nestedData,
  root,
 ].find((candidate) => stringValue(candidate?.state) !== null) ?? null;
}

export function parseSafepayTracker(response: unknown): SafepayTracker {
 const details = findTracker(response);
 const token =
  stringValue(details?.token) ?? stringValue(details?.tracker_token);
 const state = stringValue(details?.state);
 if (!token || !state) {
  throw new Error("Safepay did not return a complete tracker.");
 }

 const charge = record(details?.charge);
 const capture = record(charge?.capture);
 const captureTotals = record(capture?.totals);
 const chargeAmount = record(charge?.amount);
 const purchaseTotals = record(details?.purchase_totals);
 const quoteAmount = record(purchaseTotals?.quote_amount);

 return {
  token,
  state: state.toUpperCase(),
  captured: Boolean(capture),
  amount:
   numberValue(captureTotals?.amount) ??
   numberValue(chargeAmount?.amount) ??
   numberValue(quoteAmount?.amount),
  currency:
   stringValue(captureTotals?.currency) ??
   stringValue(chargeAmount?.currency) ??
   stringValue(quoteAmount?.currency)?.toUpperCase() ??
   null,
  orderId: metadataValue(details?.metadata, "order_id"),
 };
}

export function isSafepayPaymentCaptured(
 tracker: SafepayTracker,
 expected: { trackerToken: string; bookingUid: string; amountPaisa: number; currency: string },
) {
 return (
  tracker.token === expected.trackerToken &&
  tracker.state === "TRACKER_ENDED" &&
  tracker.captured &&
  tracker.amount === expected.amountPaisa &&
  tracker.currency === expected.currency.toUpperCase() &&
  tracker.orderId === expected.bookingUid
 );
}
