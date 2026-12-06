import Safepay from "@sfpy/node-core";
import { consultationBookingSchema } from "@/components/contact/consultation-booking-schema";
import { getContactPage } from "@/actions/getContactPage";
import { getCalBookingDetails } from "@/lib/server/calcom";
import {
 sendPaymentStatusEmail,
 type ConsultationPayment,
} from "@/lib/server/consultation-payment-email";
import { getSiteOrigin } from "@/lib/server/site-origin";
import { getInquiryWriteClient } from "@/sanity/lib/server-client";

export const runtime = "nodejs";

type JsonRecord = Record<string, unknown>;

function record(value: unknown): JsonRecord | null {
 return typeof value === "object" && value !== null
  ? (value as JsonRecord)
  : null;
}

function stringValue(value: unknown) {
 return typeof value === "string" ? value : null;
}

function getSafepayResponseValue(
 response: unknown,
 field: "tracker" | "passport",
) {
 const root = record(response);
 const data = record(root?.data);
 if (field === "passport") {
  return (
   stringValue(root?.data) ??
   stringValue(data?.token) ??
   stringValue(data?.tbt) ??
   stringValue(data?.passport)
  );
 }
 const trackerValue = data?.tracker;
 return (
  stringValue(trackerValue) ??
  stringValue(record(trackerValue)?.token) ??
  stringValue(data?.tracker_token)
 );
}

function hasValidOrigin(request: Request) {
 const origin = request.headers.get("origin");
 if (!origin) return true;
 const host =
  request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
  request.headers.get("host");
 try {
  return Boolean(host) && new URL(origin).host === host;
 } catch {
  return false;
 }
}

export async function POST(request: Request) {
 if (!hasValidOrigin(request)) {
  return Response.json({ success: false, message: "Invalid request." }, { status: 403 });
 }

 let body: unknown;
 try {
  body = await request.json();
 } catch {
  return Response.json({ success: false, message: "Invalid booking details." }, { status: 400 });
 }

 const validation = consultationBookingSchema.safeParse(body);
 if (!validation.success) {
  return Response.json(
   {
    success: false,
    message: validation.error.issues[0]?.message || "Review your booking details.",
   },
   { status: 400 },
  );
 }

 const { SAFEPAY_SECRET_KEY, SAFEPAY_API_KEY, SAFEPAY_ENVIRONMENT } =
  process.env;
 if (
  !SAFEPAY_SECRET_KEY ||
  !SAFEPAY_API_KEY ||
  (SAFEPAY_ENVIRONMENT !== "sandbox" && SAFEPAY_ENVIRONMENT !== "production")
 ) {
  return Response.json(
   {
    success: false,
    message: "Secure consultation payments are not configured yet.",
   },
   { status: 503 },
  );
 }

 let writeClient: ReturnType<typeof getInquiryWriteClient>;
 let content;
 let siteOrigin: string;
 try {
  writeClient = getInquiryWriteClient();
  content = await getContactPage();
  siteOrigin = getSiteOrigin();
 } catch (error) {
  console.error("Consultation booking configuration is incomplete.", error);
  return Response.json(
   {
    success: false,
    message: "Consultation booking is temporarily unavailable.",
   },
   { status: 503 },
  );
 }

 let booking: Awaited<ReturnType<typeof getCalBookingDetails>>;
 try {
  booking = await getCalBookingDetails(validation.data.bookingUid);
 } catch (error) {
  console.error("Cal.com could not verify the widget booking.", error);
  return Response.json(
   {
    success: false,
    message:
     error instanceof Error && error.message.includes("missing phone")
      ? "Phone number is optional in the Cal.com booking form. Make it required, save the event, and create a new booking."
      : "Could not verify the booking. Please try again.",
   },
   { status: 503 },
  );
 }

 const expectedEventTypeId = Number(process.env.CALCOM_EVENT_TYPE_ID);
 if (booking.eventTypeId !== expectedEventTypeId) {
  return Response.json(
   { success: false, message: "This Cal.com booking is not for the consultation event." },
   { status: 400 },
  );
 }
 if (booking.status !== "pending") {
  console.error("The Cal.com booking is not pending, so no checkout was created.", {
   bookingUid: booking.uid,
   status: booking.status,
  });
  return Response.json(
   {
    success: false,
    message:
     "This booking is not awaiting payment, so no charge was made. Start a new booking; the Cal.com event must require confirmation so payment can be verified first.",
   },
   { status: 503 },
  );
 }

 const amountPaisa = Math.round(content.consultation.feeAmount * 100);
 if (!Number.isSafeInteger(amountPaisa) || amountPaisa < 1) {
  console.error(
   "Consultation pricing is invalid; the pending Cal.com booking was left for manual cleanup.",
   { bookingUid: booking.uid },
  );
  return Response.json(
   { success: false, message: "Consultation pricing is not configured correctly." },
   { status: 503 },
  );
 }

 const safepayHost =
  SAFEPAY_ENVIRONMENT === "sandbox"
   ? "https://sandbox.api.getsafepay.com"
   : "https://api.getsafepay.com";
 const safepay = new Safepay(SAFEPAY_SECRET_KEY, {
  authType: "secret",
  host: safepayHost,
 });

 try {
  const session: unknown = await safepay.payments.session.setup({
   merchant_api_key: SAFEPAY_API_KEY,
   intent: "CYBERSOURCE",
   mode: "payment",
   currency: "PKR",
   amount: amountPaisa,
   metadata: {
    order_id: booking.uid,
   },
  });
  const tracker = getSafepayResponseValue(session, "tracker");
  if (!tracker) throw new Error("Safepay did not return a payment tracker.");

  const passport: unknown = await safepay.client.passport.create();
  const tbt = getSafepayResponseValue(passport, "passport");
  if (!tbt) throw new Error("Safepay did not return a checkout token.");

  const checkoutUrl = safepay.checkout.createCheckoutUrl({
   env: SAFEPAY_ENVIRONMENT,
   tbt,
   tracker,
   source: "hosted",
   order_id: booking.uid,
   redirect_url: `${siteOrigin}/consultation/processing`,
   cancel_url: `${siteOrigin}/consultation/cancelled`,
  });

  const payment = await writeClient.create({
   _type: "consultationPayment",
   clientName: booking.fullName,
   clientEmail: booking.email,
   clientPhone: booking.phone,
   bookingUid: booking.uid,
   startTime: booking.startTime,
   durationMinutes: content.consultation.durationMinutes,
   trackerToken: tracker,
   amountPaisa,
   currency: "PKR",
   status: "awaiting_payment",
   statusEmailSent: false,
   notificationSent: false,
   clientConfirmationSent: false,
   creditApplied: false,
  });
  const paymentRecord: ConsultationPayment = {
   _id: payment._id,
   _rev: payment._rev,
   clientName: booking.fullName,
   clientEmail: booking.email,
   clientPhone: booking.phone,
   bookingUid: booking.uid,
   startTime: booking.startTime,
   durationMinutes: content.consultation.durationMinutes,
   trackerToken: tracker,
   amountPaisa,
   currency: "PKR",
   status: "awaiting_payment",
   statusEmailSent: false,
   notificationSent: false,
   clientConfirmationSent: false,
  };
  const statusEmailSent = await sendPaymentStatusEmail(writeClient, paymentRecord);

  return Response.json({
   success: true,
   checkoutUrl,
   statusEmailSent,
   bookingStartTime: booking.startTime,
   feeAmount: content.consultation.feeAmount,
   durationMinutes: content.consultation.durationMinutes,
   consultationDescription: content.consultation.description,
   creditTerms: content.consultation.creditTerms,
  });
 } catch (error) {
  console.error("Safepay checkout could not be initialized.", error);
  console.error(
   "The Cal.com booking was left pending for manual review.",
   { bookingUid: booking.uid },
  );
  return Response.json(
   {
    success: false,
    message:
     "Secure checkout could not be started. No payment was taken. Please try again or contact the studio.",
   },
   { status: 502 },
  );
 }
}
