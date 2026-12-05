import "server-only";
import Safepay from "@sfpy/node-core";

type JsonRecord = Record<string, unknown>;

function record(value: unknown): JsonRecord | null {
 return typeof value === "object" && value !== null
  ? (value as JsonRecord)
  : null;
}

function stringValue(value: unknown) {
 return typeof value === "string" ? value : null;
}

export async function getSafepayTrackerState(trackerToken: string) {
 const { SAFEPAY_SECRET_KEY, SAFEPAY_ENVIRONMENT } = process.env;
 if (
  !SAFEPAY_SECRET_KEY ||
  (SAFEPAY_ENVIRONMENT !== "sandbox" && SAFEPAY_ENVIRONMENT !== "production")
 ) {
  throw new Error("Safepay tracker status is not configured.");
 }

 const host =
  SAFEPAY_ENVIRONMENT === "sandbox"
   ? "https://sandbox.api.getsafepay.com"
   : "https://api.getsafepay.com";
 const safepay = new Safepay(SAFEPAY_SECRET_KEY, {
  authType: "secret",
  host,
 });
 const response: unknown =
  await safepay.reporter.payments.fetch(trackerToken);
 const root = record(response);
 const data = record(root?.data);
 const nestedData = record(data?.data);
 const details = [
  record(data?.tracker),
  record(nestedData?.tracker),
  record(root?.tracker),
  data,
  nestedData,
  root,
 ].find((candidate) => stringValue(candidate?.state) !== null);
 if (!details) {
  throw new Error("Safepay did not return a tracker state.");
 }

 const returnedToken =
  stringValue(details.token) ?? stringValue(details.tracker_token);
 if (returnedToken && returnedToken !== trackerToken) {
  throw new Error("Safepay returned a mismatched tracker.");
 }

 const state = stringValue(details.state);
 if (!state) throw new Error("Safepay did not return a tracker state.");
 return state.toUpperCase();
}
