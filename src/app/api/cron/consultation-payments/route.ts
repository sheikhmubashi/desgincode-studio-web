import { timingSafeEqual } from "node:crypto";
import {
 sendPaymentStatusEmail,
 type ConsultationPayment,
} from "@/lib/server/consultation-payment-email";
import {
 requireConsultationPaymentReview,
 recordEndedConsultationPayment,
} from "@/lib/server/consultation-payment-reconciliation";
import { recordVerifiedConsultationPayment } from "@/lib/server/consultation-payment-verification";
import {
 getSafepayTracker,
 isSafepayPaymentCaptured,
} from "@/lib/server/safepay-tracker";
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
 let payments: ConsultationPayment[];
 try {
  payments = await client.fetch<ConsultationPayment[]>(
   `*[_type == "consultationPayment" &&
     (
      (status == "awaiting_payment" && _createdAt < $cutoff) ||
      (status == "processing" &&
       (processingStartedAt == null || processingStartedAt < $leaseCutoff)) ||
      (status == "failed" && !coalesce(requiresManualReview, false) &&
       coalesce(lastReconciledAt, _updatedAt) < $cutoff) ||
      (status == "needs_attention" && coalesce(lastReconciledAt, _updatedAt) < $cutoff)
     )] |
     order(coalesce(lastReconciledAt, _createdAt) asc)[0...20]{
      _id, _rev, clientName, clientEmail, clientPhone, bookingUid, startTime,
      durationMinutes, trackerToken, amountPaisa, currency, status,
      processingStartedAt, meetingUrl, statusEmailSent, requiresManualReview,
      notificationSent, clientConfirmationSent, lastReconciledAt
     }`,
   { cutoff, leaseCutoff },
  );
 } catch (error) {
  console.error("Stale consultation payments could not be loaded.", error);
  return Response.json({ message: "Reconciliation is unavailable." }, { status: 503 });
 }

 let finalized = 0;
 let ended = 0;
 let needsAttention = 0;
 let checkErrors = 0;
 for (let index = 0; index < payments.length; index += 5) {
  const outcomes = await Promise.all(
   payments.slice(index, index + 5).map(async (payment) => {
    try {
     if (payment.status === "awaiting_payment" && !payment.statusEmailSent) {
      await sendPaymentStatusEmail(client, payment);
     }

     const tracker = await getSafepayTracker(payment.trackerToken);
     if (
      isSafepayPaymentCaptured(tracker, {
       trackerToken: payment.trackerToken,
       bookingUid: payment.bookingUid,
       amountPaisa: payment.amountPaisa,
       currency: payment.currency,
      })
     ) {
      if (payment.status === "failed") {
       console.error("A failed consultation has a captured Safepay payment.", {
        bookingUid: payment.bookingUid,
       });
       return await requireConsultationPaymentReview(client, payment);
      }
      const result = await recordVerifiedConsultationPayment(client, payment);
      if (result.status === "paid") return "finalized";
      if (result.status === "needs_attention") return "needs_attention";
      return "unchanged";
     }

     if (
      payment.status === "awaiting_payment" &&
      (tracker.state === "TRACKER_CANCELLED" || tracker.state === "TRACKER_EXPIRED")
     ) {
      return await recordEndedConsultationPayment(client, payment);
     }
     if (tracker.state === "TRACKER_ENDED") {
      console.error("Safepay ended without a verifiable captured payment.", {
       bookingUid: payment.bookingUid,
       captured: tracker.captured,
      });
      return await requireConsultationPaymentReview(client, payment);
     }

     await client
      .patch(payment._id)
      .set({ lastReconciledAt: new Date().toISOString() })
      .commit();
     return "unchanged";
    } catch (error) {
     console.error("A consultation payment could not be reconciled.", error);
     return "error";
    }
   }),
  );

  for (const outcome of outcomes) {
   if (outcome === "finalized") finalized += 1;
   if (outcome === "failed") ended += 1;
   if (outcome === "needs_attention") needsAttention += 1;
   if (outcome === "error") checkErrors += 1;
  }
 }

 return Response.json({ checked: payments.length, finalized, ended, needsAttention, checkErrors });
}
