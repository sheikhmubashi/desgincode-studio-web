import "server-only";
import { cancelCalBooking } from "@/lib/server/calcom";
import { getInquiryWriteClient } from "@/sanity/lib/server-client";

export type ConsultationPaymentRecord = {
 _id: string;
 _rev: string;
 bookingUid: string;
 trackerToken: string;
 status: string;
 lastReconciledAt?: string;
 processingStartedAt?: string;
};

type PaymentStatus =
 | "awaiting_payment"
 | "processing"
 | "paid"
 | "failed"
 | "needs_attention";

function isConflict(error: unknown) {
 return (
  typeof error === "object" &&
  error !== null &&
  "statusCode" in error &&
  error.statusCode === 409
 );
}

export function toPublicPaymentStatus(status: string): PaymentStatus {
 if (status === "cancelling") return "processing";
 if (
  status === "awaiting_payment" ||
  status === "processing" ||
  status === "paid" ||
  status === "failed" ||
  status === "needs_attention"
 ) {
  return status;
 }
 return "needs_attention";
}

export async function releaseEndedConsultationPayment(
 client: ReturnType<typeof getInquiryWriteClient>,
 payment: ConsultationPaymentRecord,
): Promise<PaymentStatus> {
 const now = new Date().toISOString();
 let revision = payment._rev;
 if (payment.status === "cancelling") {
  const leaseAge = payment.processingStartedAt
   ? Date.now() - Date.parse(payment.processingStartedAt)
   : Number.POSITIVE_INFINITY;
  if (leaseAge < 5 * 60 * 1000) return "processing";
 }

 try {
  await client
   .patch(payment._id)
   .ifRevisionId(revision)
   .set({ status: "cancelling", processingStartedAt: now })
   .commit();
 } catch (error) {
  if (!isConflict(error)) throw error;

  const latest = await client.fetch<ConsultationPaymentRecord | null>(
   `*[_id == $id][0]{
     _id, _rev, bookingUid, trackerToken, status, processingStartedAt
   }`,
   { id: payment._id },
  );
  if (!latest || latest.status !== "cancelling") {
   return latest ? toPublicPaymentStatus(latest.status) : "needs_attention";
  }
  const latestLeaseAge = latest.processingStartedAt
   ? Date.now() - Date.parse(latest.processingStartedAt)
   : Number.POSITIVE_INFINITY;
  if (latestLeaseAge < 5 * 60 * 1000) return "processing";
  revision = latest._rev;
  try {
   await client
    .patch(latest._id)
    .ifRevisionId(revision)
    .set({ status: "cancelling", processingStartedAt: now })
    .commit();
  } catch (leaseError) {
   if (isConflict(leaseError)) return "processing";
   throw leaseError;
  }
 }

 try {
  await cancelCalBooking(payment.bookingUid);
 } catch (error) {
  console.error(
   "Safepay ended, but its pending Cal.com booking could not be cancelled.",
   error,
  );
  try {
   await client
    .patch(payment._id)
    .set({ status: "needs_attention", processingStartedAt: null })
    .commit();
  } catch (patchError) {
   console.error("The consultation cancellation issue could not be recorded.", patchError);
  }
  return "needs_attention";
 }

 try {
  await client
   .patch(payment._id)
   .set({ status: "failed", processingStartedAt: null })
   .commit();
 } catch (error) {
  console.error("Cal.com was cancelled, but the final payment status could not be saved.", error);
  return "processing";
 }

 return "failed";
}
