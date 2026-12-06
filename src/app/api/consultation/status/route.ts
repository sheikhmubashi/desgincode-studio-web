import {
 sendPaymentStatusEmail,
 type ConsultationPayment,
} from "@/lib/server/consultation-payment-email";
import {
 isManualConsultationStatus,
 requireConsultationPaymentReview,
 recordEndedConsultationPayment,
 toPublicPaymentStatus,
} from "@/lib/server/consultation-payment-reconciliation";
import { recordVerifiedConsultationPayment } from "@/lib/server/consultation-payment-verification";
import {
 getSafepayTracker,
 isSafepayPaymentCaptured,
} from "@/lib/server/safepay-tracker";
import { getInquiryWriteClient } from "@/sanity/lib/server-client";

export const runtime = "nodejs";

function jsonResponse(status: ReturnType<typeof toPublicPaymentStatus>, httpStatus = 200) {
 return Response.json(
  { status },
  { status: httpStatus, headers: { "Cache-Control": "no-store" } },
 );
}

export async function GET(request: Request) {
 const searchParams = new URL(request.url).searchParams;
 const orderId = searchParams.get("order_id");
 const tracker = searchParams.get("tracker");
 const validOrderId =
  orderId !== null && /^[A-Za-z0-9_-]{8,128}$/.test(orderId);
 const validTracker =
  tracker !== null && /^track_[A-Za-z0-9-]+$/.test(tracker);
 if ((!validOrderId && !validTracker) || (orderId !== null && !validOrderId)) {
  return Response.json(
   { message: "A valid booking or payment reference is required." },
   { status: 400, headers: { "Cache-Control": "no-store" } },
  );
 }

 let client: ReturnType<typeof getInquiryWriteClient>;
 try {
  client = getInquiryWriteClient();
 } catch (error) {
  console.error("Consultation status could not access private payment records.", error);
  return Response.json(
   { message: "Payment status is temporarily unavailable." },
   { status: 503, headers: { "Cache-Control": "no-store" } },
  );
 }

 let payment: ConsultationPayment | null;
 try {
  const query = `*[_type == "consultationPayment" && ${
   validOrderId ? "bookingUid == $reference" : "trackerToken == $reference"
  }][0]{
   _id, _rev, clientName, clientEmail, clientPhone, bookingUid, startTime,
   durationMinutes, trackerToken, amountPaisa, currency, status,
   processingStartedAt, meetingUrl, statusEmailSent, requiresManualReview,
   notificationSent, clientConfirmationSent, lastReconciledAt
  }`;
  payment = await client.fetch<ConsultationPayment | null>(query, {
   reference: validOrderId ? orderId : tracker,
  });
 } catch (error) {
  console.error("Consultation payment status lookup failed.", error);
  return Response.json(
   { message: "Payment status is temporarily unavailable." },
   { status: 503, headers: { "Cache-Control": "no-store" } },
  );
 }

 if (!payment) {
  return Response.json(
   { message: "Payment reference was not found." },
   { status: 404, headers: { "Cache-Control": "no-store" } },
  );
 }

 // Staff manage confirmation, cancellation, and refunds by hand, so these
 // states are final and need no Safepay lookup.
 if (isManualConsultationStatus(payment.status)) {
  return jsonResponse(toPublicPaymentStatus(payment.status));
 }

 if (payment.status === "paid") {
  const result = await recordVerifiedConsultationPayment(client, payment);
  return jsonResponse(result.status);
 }
 if (payment.status === "awaiting_payment" && !payment.statusEmailSent) {
  await sendPaymentStatusEmail(client, payment);
 }

 let trackerState;
 try {
  const safepay = await getSafepayTracker(payment.trackerToken);
  trackerState = safepay.state;
  if (
   isSafepayPaymentCaptured(safepay, {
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
    return jsonResponse(await requireConsultationPaymentReview(client, payment));
   }
   const result = await recordVerifiedConsultationPayment(client, payment);
   if (result.status !== "paid") {
    console.error("Verified Safepay capture could not record the consultation payment.", {
     bookingUid: payment.bookingUid,
     status: result.status,
    });
   }
   return jsonResponse(result.status);
  }

  if (payment.status === "failed") return jsonResponse("failed");

  if (
   payment.status === "awaiting_payment" &&
   (trackerState === "TRACKER_CANCELLED" || trackerState === "TRACKER_EXPIRED")
  ) {
   return jsonResponse(await recordEndedConsultationPayment(client, payment));
  }
  if (trackerState === "TRACKER_ENDED") {
   if (payment.status === "failed" && !safepay.captured) {
    return jsonResponse("failed");
   }
   console.error("Safepay ended without a verifiable captured payment.", {
    bookingUid: payment.bookingUid,
    captured: safepay.captured,
   });
   return jsonResponse(await requireConsultationPaymentReview(client, payment));
  }
 } catch (error) {
  console.error("Safepay payment status could not be verified.", error);
  return Response.json(
   { message: "Payment status is still being verified." },
   { status: 503, headers: { "Cache-Control": "no-store" } },
  );
 }

 return jsonResponse(toPublicPaymentStatus(payment.status));
}
