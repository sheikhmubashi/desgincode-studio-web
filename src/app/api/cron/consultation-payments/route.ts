import { timingSafeEqual } from "node:crypto";
import {
 releaseEndedConsultationPayment,
 type ConsultationPaymentRecord,
} from "@/lib/server/consultation-payment-reconciliation";
import { getSafepayTrackerState } from "@/lib/server/safepay-tracker";
import { getInquiryWriteClient } from "@/sanity/lib/server-client";

export const runtime = "nodejs";

function isAuthorized(request: Request) {
 const secret = process.env.CRON_SECRET;
 const authorization = request.headers.get("authorization");
 if (!secret || !authorization?.startsWith("Bearer ")) return false;
 const supplied = Buffer.from(authorization.slice("Bearer ".length));
 const expected = Buffer.from(secret);
 return (
  supplied.length === expected.length &&
  timingSafeEqual(supplied, expected)
 );
}

export async function GET(request: Request) {
 if (!isAuthorized(request)) {
  return Response.json({ message: "Unauthorized." }, { status: 401 });
 }

 let client: ReturnType<typeof getInquiryWriteClient>;
 try {
  client = getInquiryWriteClient();
 } catch (error) {
  console.error("Consultation payment reconciliation is not configured.", error);
  return Response.json({ message: "Reconciliation is unavailable." }, { status: 503 });
 }

 const cutoff = new Date(Date.now() - 70 * 60 * 1000).toISOString();
 const leaseCutoff = new Date(Date.now() - 5 * 60 * 1000).toISOString();
 let payments: ConsultationPaymentRecord[];
 try {
  payments = await client.fetch<ConsultationPaymentRecord[]>(
   `*[_type == "consultationPayment" &&
     (
      (status == "awaiting_payment" && _createdAt < $cutoff) ||
      (status == "cancelling" && processingStartedAt < $leaseCutoff)
     )] |
     order(coalesce(lastReconciledAt, _createdAt) asc)[0...20]{
     _id, _rev, bookingUid, trackerToken, status, lastReconciledAt,
     processingStartedAt
   }`,
   { cutoff, leaseCutoff },
  );
 } catch (error) {
  console.error("Stale consultation payments could not be loaded.", error);
  return Response.json({ message: "Reconciliation is unavailable." }, { status: 503 });
 }

 let released = 0;
 let needsAttention = 0;
 let checkErrors = 0;
 for (let index = 0; index < payments.length; index += 5) {
  const batch = payments.slice(index, index + 5);
  const outcomes = await Promise.all(
   batch.map(async (payment) => {
    try {
     if (payment.status === "cancelling") {
      return await releaseEndedConsultationPayment(client, payment);
     }
     const state = await getSafepayTrackerState(payment.trackerToken);
     if (state !== "TRACKER_CANCELLED" && state !== "TRACKER_EXPIRED") {
      await client
       .patch(payment._id)
       .set({ lastReconciledAt: new Date().toISOString() })
       .commit();
      return "unchanged";
     }
     return await releaseEndedConsultationPayment(client, payment);
    } catch (error) {
     console.error("A stale Safepay consultation could not be reconciled.", error);
     return "error";
    }
   }),
  );

  for (const outcome of outcomes) {
   if (outcome === "failed") released += 1;
   if (outcome === "needs_attention") needsAttention += 1;
   if (outcome === "error") checkErrors += 1;
  }
 }

 return Response.json({
  checked: payments.length,
  released,
  needsAttention,
  checkErrors,
 });
}
