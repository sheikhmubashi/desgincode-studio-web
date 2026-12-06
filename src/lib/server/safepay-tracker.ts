import "server-only";
import Safepay from "@sfpy/node-core";
import {
 parseSafepayTracker,
 type SafepayTracker,
} from "@/lib/server/safepay-tracker-utils";

export async function getSafepayTracker(trackerToken: string): Promise<SafepayTracker> {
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
 const response: unknown = await safepay.reporter.payments.fetch(trackerToken);
 const tracker = parseSafepayTracker(response);
 if (tracker.token !== trackerToken) {
  throw new Error("Safepay returned a mismatched tracker.");
 }
 return tracker;
}

export { isSafepayPaymentCaptured } from "@/lib/server/safepay-tracker-utils";
