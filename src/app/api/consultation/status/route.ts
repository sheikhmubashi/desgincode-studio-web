import {
 releaseEndedConsultationPayment,
 toPublicPaymentStatus,
 type ConsultationPaymentRecord,
} from "@/lib/server/consultation-payment-reconciliation";
import { getSafepayTrackerState } from "@/lib/server/safepay-tracker";
import { getInquiryWriteClient } from "@/sanity/lib/server-client";

export const runtime = "nodejs";

function jsonResponse(
 status: ReturnType<typeof toPublicPaymentStatus>,
 httpStatus = 200,
) {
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

 let payment: ConsultationPaymentRecord | null;
 try {
  payment = validOrderId
   ? await client.fetch<ConsultationPaymentRecord | null>(
    `*[_type == "consultationPayment" && bookingUid == $orderId][0]{
     _id, _rev, bookingUid, trackerToken, status
   }`,
    { orderId },
   )
   : await client.fetch<ConsultationPaymentRecord | null>(
    `*[_type == "consultationPayment" && trackerToken == $tracker][0]{
     _id, _rev, bookingUid, trackerToken, status
    }`,
    { tracker },
   );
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
 if (payment.status === "cancelling") {
  try {
   return jsonResponse(await releaseEndedConsultationPayment(client, payment));
  } catch (error) {
   console.error("Consultation booking release could not be completed.", error);
   return Response.json(
    { message: "Payment status is still being verified." },
    { status: 503, headers: { "Cache-Control": "no-store" } },
   );
  }
 }
 if (payment.status !== "awaiting_payment") {
  return jsonResponse(toPublicPaymentStatus(payment.status));
 }

 let trackerState: string;
 try {
  trackerState = await getSafepayTrackerState(payment.trackerToken);
 } catch (error) {
  console.error("Safepay payment status could not be verified.", error);
  return Response.json(
   { message: "Payment status is still being verified." },
   { status: 503, headers: { "Cache-Control": "no-store" } },
  );
 }

 if (trackerState === "TRACKER_ENDED") {
  return jsonResponse("processing");
 }
 if (
  trackerState !== "TRACKER_CANCELLED" &&
  trackerState !== "TRACKER_EXPIRED"
 ) {
  return jsonResponse("awaiting_payment");
 }

 try {
  return jsonResponse(await releaseEndedConsultationPayment(client, payment));
 } catch (error) {
  console.error("Safepay cancellation could not be recorded.", error);
  return Response.json(
   { message: "Payment status is still being verified." },
   { status: 503, headers: { "Cache-Control": "no-store" } },
  );
 }
}
