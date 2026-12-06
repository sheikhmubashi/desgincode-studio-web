import { createHmac, timingSafeEqual } from "node:crypto";

type JsonRecord = Record<string, unknown>;

export type SafepayPaymentEvent = {
 type: string | null;
 merchantApiKey: string | null;
 tracker: string | null;
 state: string | null;
 amount: number;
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

export function isValidSafepaySignature(
 body: string,
 signature: string | null,
 secret: string | undefined,
) {
 if (!secret || !signature) return false;
 const value = signature.replace(/^sha512=/i, "").trim().toLowerCase();
 if (!/^[a-f0-9]{128}$/.test(value)) return false;

 const expected = createHmac("sha512", secret).update(body).digest();
 const supplied = Buffer.from(value, "hex");
 return supplied.length === expected.length && timingSafeEqual(expected, supplied);
}

export function parseSafepayPaymentEvent(payload: unknown): SafepayPaymentEvent {
 const root = record(payload);
 const data = record(root?.data);
 const metadata = record(data?.metadata);
 return {
  type: stringValue(root?.type)?.toLowerCase() ?? null,
  merchantApiKey: stringValue(root?.merchant_api_key),
  tracker: stringValue(data?.tracker),
  state: stringValue(data?.state)?.toUpperCase() ?? null,
  amount: typeof data?.amount === "number" ? data.amount : Number(data?.amount),
  currency: stringValue(data?.currency)?.toUpperCase() ?? null,
  orderId: stringValue(metadata?.order_id),
 };
}

export function safepayEventMatchesPayment(
 event: SafepayPaymentEvent,
 payment: {
  trackerToken: string;
  bookingUid: string;
  amountPaisa: number;
  currency: string;
 },
) {
 return (
  event.type === "payment.succeeded" &&
  event.state === "TRACKER_ENDED" &&
  event.tracker === payment.trackerToken &&
  event.orderId === payment.bookingUid &&
  event.amount === payment.amountPaisa &&
  event.currency === payment.currency.toUpperCase()
 );
}
