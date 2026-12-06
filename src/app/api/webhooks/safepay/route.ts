import { after } from "next/server";
import type { ConsultationPayment } from "@/lib/server/consultation-payment-email";
import {
 isValidSafepaySignature,
 parseSafepayPaymentEvent,
 safepayEventMatchesPayment,
} from "@/lib/server/safepay-webhook-utils";
import {
 isManualConsultationStatus,
 requireConsultationPaymentReview,
} from "@/lib/server/consultation-payment-reconciliation";
import { recordVerifiedConsultationPayment } from "@/lib/server/consultation-payment-verification";
import { getInquiryWriteClient } from "@/sanity/lib/server-client";

export const runtime = "nodejs";

export async function POST(request: Request) {
 const contentLength = Number(request.headers.get("content-length") || 0);
 if (contentLength > 64 * 1024) {
  return Response.json({ received: false }, { status: 413 });
 }

 const rawBody = await request.text();
 if (
  rawBody.length > 64 * 1024 ||
  !isValidSafepaySignature(
   rawBody,
   request.headers.get("x-sfpy-signature"),
   process.env.SAFEPAY_WEBHOOK_SECRET,
  )
 ) {
  return Response.json({ received: false, message: "Invalid signature or payload." }, { status: 401 });
 }

 let payload: unknown;
 try {
  payload = JSON.parse(rawBody);
 } catch {
  return Response.json({ received: false, message: "Invalid JSON." }, { status: 400 });
 }

 const event = parseSafepayPaymentEvent(payload);
 if (event.type !== "payment.succeeded") {
  return Response.json({ received: true });
 }

 if (
  !process.env.SAFEPAY_API_KEY ||
  event.merchantApiKey !== process.env.SAFEPAY_API_KEY ||
  !event.tracker ||
  !event.orderId ||
  !Number.isSafeInteger(event.amount) ||
  !event.currency
 ) {
  return Response.json({ received: false, message: "Payment event is incomplete or unexpected." }, { status: 400 });
 }

 let client: ReturnType<typeof getInquiryWriteClient>;
 try {
  client = getInquiryWriteClient();
 } catch (error) {
  console.error("Safepay webhook cannot access private inquiry storage.", error);
  return Response.json({ received: false }, { status: 503 });
 }

 let payment: ConsultationPayment | null;
 try {
  payment = await client.fetch<ConsultationPayment | null>(
   `*[_type == "consultationPayment" && trackerToken == $tracker][0]{
    _id, _rev, clientName, clientEmail, clientPhone, bookingUid, startTime,
    durationMinutes, trackerToken, amountPaisa, currency, status,
    processingStartedAt, meetingUrl, statusEmailSent, requiresManualReview,
    notificationSent, clientConfirmationSent
   }`,
   { tracker: event.tracker },
  );
 } catch (error) {
  console.error("Safepay payment record lookup failed.", error);
  return Response.json({ received: false }, { status: 503 });
 }

 if (!payment) {
  console.error("Safepay payment details did not match the stored consultation.");
  return Response.json({ received: false, message: "Payment details did not match." }, { status: 400 });
 }
 if (!safepayEventMatchesPayment(event, payment)) {
  const status = await requireConsultationPaymentReview(client, payment);
  console.error("Safepay payment details require manual review.", {
   bookingUid: payment.bookingUid,
   status,
  });
  return Response.json({ received: false, message: "Payment details did not match." }, { status: 400 });
 }

 if (isManualConsultationStatus(payment.status)) {
  return Response.json({ received: true });
 }

 if (payment.status === "failed") {
  await client
   .patch(payment._id)
   .set({
    status: "needs_attention",
    requiresManualReview: true,
    processingStartedAt: null,
   })
   .commit();
  console.error(
   "A payment succeeded after its checkout had already ended; manual review is required.",
   { bookingUid: payment.bookingUid },
  );
  return Response.json({ received: true });
 }

 after(async () => {
  try {
   const result = await recordVerifiedConsultationPayment(client, payment);
   if (result.status !== "paid" || !result.notificationsSent) {
    console.error("Safepay payment needs follow-up after webhook acceptance.", {
     bookingUid: payment.bookingUid,
     status: result.status,
     notificationsSent: result.notificationsSent,
    });
   }
  } catch (error) {
   console.error("Safepay payment recording failed after webhook acceptance.", error);
  }
 });

 return Response.json({ received: true });
}
