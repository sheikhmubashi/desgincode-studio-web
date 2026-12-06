import "server-only";
import { getCalBookingDetails } from "@/lib/server/calcom";
import {
 sendConsultationPaymentReceivedEmails,
 type ConsultationPayment,
} from "@/lib/server/consultation-payment-email";
import {
 isManualConsultationStatus,
 toPublicPaymentStatus,
 type ConsultationPaymentRecord,
} from "@/lib/server/consultation-payment-reconciliation";
import type { getInquiryWriteClient } from "@/sanity/lib/server-client";

type VerificationResult = {
 status: ReturnType<typeof toPublicPaymentStatus>;
 notificationsSent: boolean;
};

const PROCESSING_LEASE_MS = 60 * 1000;

function isConflict(error: unknown) {
 return (
  typeof error === "object" &&
  error !== null &&
  "statusCode" in error &&
  error.statusCode === 409
 );
}

function processingIsFresh(payment: ConsultationPaymentRecord) {
 const age = payment.processingStartedAt
  ? Date.now() - Date.parse(payment.processingStartedAt)
  : Number.POSITIVE_INFINITY;
 return age >= 0 && age < PROCESSING_LEASE_MS;
}

async function notifyPaymentReceived(
 client: ReturnType<typeof getInquiryWriteClient>,
 payment: ConsultationPayment,
): Promise<VerificationResult> {
 if (payment.status !== "paid") {
  return { status: toPublicPaymentStatus(payment.status), notificationsSent: true };
 }
 return {
  status: "paid",
  notificationsSent: await sendConsultationPaymentReceivedEmails(client, payment),
 };
}

/**
 * Records a verified Safepay capture.
 *
 * This only marks the payment as received and notifies the client and studio.
 * The Cal.com booking itself is never confirmed, cancelled, or refunded here:
 * staff check the payment in Safepay and then manage the booking in Cal.com.
 */
export async function recordVerifiedConsultationPayment(
 client: ReturnType<typeof getInquiryWriteClient>,
 payment: ConsultationPayment,
): Promise<VerificationResult> {
 if (isManualConsultationStatus(payment.status)) {
  return { status: toPublicPaymentStatus(payment.status), notificationsSent: true };
 }
 if (payment.status === "paid") return notifyPaymentReceived(client, payment);
 if (payment.status === "failed") {
  return { status: "failed", notificationsSent: true };
 }
 if (payment.requiresManualReview) {
  return { status: "needs_attention", notificationsSent: true };
 }
 if (payment.status === "processing" && processingIsFresh(payment)) {
  return { status: "processing", notificationsSent: true };
 }
 if (
  !["awaiting_payment", "processing", "needs_attention"].includes(payment.status)
 ) {
  return { status: toPublicPaymentStatus(payment.status), notificationsSent: true };
 }

 try {
  await client
   .patch(payment._id)
   .ifRevisionId(payment._rev)
   .set({
    status: "processing",
    processingStartedAt: new Date().toISOString(),
   })
   .commit();
 } catch (error) {
  if (!isConflict(error)) throw error;
  const latest = await client.fetch<ConsultationPayment | null>(
   `*[_id == $id][0]{
    _id, _rev, clientName, clientEmail, clientPhone, bookingUid, startTime,
    durationMinutes, trackerToken, amountPaisa, currency, status,
    processingStartedAt, meetingUrl, statusEmailSent, requiresManualReview,
    notificationSent, clientConfirmationSent
   }`,
   { id: payment._id },
  );
  if (!latest) return { status: "needs_attention", notificationsSent: false };
  if (latest.status === "processing" && processingIsFresh(latest)) {
   return { status: "processing", notificationsSent: true };
  }
  return recordVerifiedConsultationPayment(client, latest);
 }

 // Read-only lookup so the client email can include the meeting link when
 // Cal.com already provides one. A failure here must not block the payment.
 let meetingUrl = payment.meetingUrl ?? null;
 try {
  const booking = await getCalBookingDetails(payment.bookingUid);
  meetingUrl = booking.meetingUrl ?? meetingUrl;
 } catch (error) {
  console.error(
   "Cal.com booking details could not be read; the payment is still recorded.",
   error,
  );
 }

 await client
  .patch(payment._id)
  .set({
   status: "paid",
   processingStartedAt: null,
   meetingUrl,
   requiresManualReview: false,
   lastReconciledAt: new Date().toISOString(),
  })
  .commit();

 return notifyPaymentReceived(client, {
  ...payment,
  status: "paid",
  processingStartedAt: null,
  meetingUrl,
 });
}
