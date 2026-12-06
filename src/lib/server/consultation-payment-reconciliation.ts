import "server-only";
import { getInquiryWriteClient } from "@/sanity/lib/server-client";

export type ConsultationPaymentRecord = {
 _id: string;
 _rev: string;
 bookingUid: string;
 trackerToken: string;
 status: string;
 lastReconciledAt?: string | null;
 processingStartedAt?: string | null;
};

type PaymentStatus =
 | "awaiting_payment"
 | "processing"
 | "paid"
 | "confirmed"
 | "cancelled"
 | "refunded"
 | "failed"
 | "needs_attention";

/**
 * Statuses that studio staff set by hand after checking Safepay and acting in
 * Cal.com. They are final: automated reconciliation must never overwrite them.
 */
const MANUAL_STATUSES = new Set(["confirmed", "cancelled", "refunded"]);

function isConflict(error: unknown) {
 return (
  typeof error === "object" &&
  error !== null &&
  "statusCode" in error &&
  error.statusCode === 409
 );
}

export function isManualConsultationStatus(status: string) {
 return MANUAL_STATUSES.has(status);
}

export function toPublicPaymentStatus(status: string): PaymentStatus {
 if (
  status === "awaiting_payment" ||
  status === "processing" ||
  status === "paid" ||
  status === "confirmed" ||
  status === "cancelled" ||
  status === "refunded" ||
  status === "failed" ||
  status === "needs_attention"
 ) {
  return status;
 }
 return "needs_attention";
}

/**
 * Records that Safepay ended the checkout without a captured payment.
 *
 * The Cal.com booking is intentionally left untouched: unconfirmed Cal.com
 * bookings expire on their own, and staff decide whether the slot needs to be
 * cancelled from Cal.com.
 */
export async function recordEndedConsultationPayment(
 client: ReturnType<typeof getInquiryWriteClient>,
 payment: ConsultationPaymentRecord,
): Promise<PaymentStatus> {
 if (!["awaiting_payment", "processing", "needs_attention"].includes(payment.status)) {
  return toPublicPaymentStatus(payment.status);
 }

 const now = new Date().toISOString();
 try {
  await client
   .patch(payment._id)
   .ifRevisionId(payment._rev)
   .set({
    status: "failed",
    requiresManualReview: true,
    processingStartedAt: null,
    lastReconciledAt: now,
   })
   .commit();
  return "failed";
 } catch (error) {
  if (!isConflict(error)) throw error;

  const latest = await client.fetch<{ status: string } | null>(
   `*[_id == $id][0]{ status }`,
   { id: payment._id },
  );
  return latest ? toPublicPaymentStatus(latest.status) : "needs_attention";
 }
}

export async function requireConsultationPaymentReview(
 client: ReturnType<typeof getInquiryWriteClient>,
 payment: ConsultationPaymentRecord & { requiresManualReview?: boolean },
): Promise<PaymentStatus> {
 if (isManualConsultationStatus(payment.status)) {
  return toPublicPaymentStatus(payment.status);
 }
 if (payment.status === "paid") return "paid";
 if (payment.requiresManualReview) return "needs_attention";

 try {
  await client
   .patch(payment._id)
   .ifRevisionId(payment._rev)
   .set({
    status: "needs_attention",
    requiresManualReview: true,
    processingStartedAt: null,
    lastReconciledAt: new Date().toISOString(),
   })
   .commit();
  return "needs_attention";
 } catch (error) {
  if (!isConflict(error)) throw error;

  const latest = await client.fetch<{ status: string } | null>(
   `*[_id == $id][0]{ status }`,
   { id: payment._id },
  );
  if (!latest) return "needs_attention";
  return latest.status === "paid"
   ? "paid"
   : latest.status === "processing"
    ? "processing"
    : toPublicPaymentStatus(latest.status);
 }
}
