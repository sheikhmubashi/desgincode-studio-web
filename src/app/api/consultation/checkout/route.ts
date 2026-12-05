import Safepay from "@sfpy/node-core";
import { consultationBookingSchema } from "@/components/contact/consultation-booking-schema";
import { getContactPage } from "@/actions/getContactPage";
import { cancelCalBooking, getCalBookingDetails } from "@/lib/server/calcom";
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

function getSafeSiteOrigin() {
 const value =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
   ? `https://${process.env.VERCEL_URL}`
   : process.env.NEXT_PUBLIC_SITE_URL;
 if (!value) throw new Error("NEXT_PUBLIC_SITE_URL is required.");
 const siteUrl = new URL(value);
 if (process.env.NODE_ENV === "production" && siteUrl.protocol !== "https:") {
  throw new Error("NEXT_PUBLIC_SITE_URL must use HTTPS in production.");
 }
 return siteUrl.origin;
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
  siteOrigin = getSafeSiteOrigin();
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
  try {
   await cancelCalBooking(validation.data.bookingUid);
  } catch (cancelError) {
   console.error(
    "Unverified Cal.com booking could not be cancelled.",
    cancelError,
   );
  }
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
  if (booking.status === "accepted") {
   try {
    await cancelCalBooking(booking.uid);
   } catch (error) {
    console.error("An unpaid Cal.com booking could not be cancelled.", error);
   }
  }
  return Response.json(
   {
    success: false,
    message:
     "Cal.com must be configured to require confirmation so payment can be verified before the invite is sent.",
   },
   { status: 503 },
  );
 }

 const amountPaisa = Math.round(content.consultation.feeAmount * 100);
 if (!Number.isSafeInteger(amountPaisa) || amountPaisa < 1) {
  try {
   await cancelCalBooking(booking.uid);
  } catch (error) {
   console.error("Invalid consultation pricing left a pending Cal.com booking.", error);
  }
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

  await writeClient.create({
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
   creditApplied: false,
  });

  return Response.json({
   success: true,
   checkoutUrl,
   bookingStartTime: booking.startTime,
   feeAmount: content.consultation.feeAmount,
   durationMinutes: content.consultation.durationMinutes,
   consultationDescription: content.consultation.description,
   creditTerms: content.consultation.creditTerms,
  });
 } catch (error) {
  try {
   await cancelCalBooking(booking.uid);
  } catch (cancelError) {
   console.error("Pending Cal.com booking could not be cancelled after checkout setup failed.", cancelError);
  }
  console.error("Safepay checkout could not be initialized.", error);
  return Response.json(
   {
    success: false,
    message: "Secure checkout could not be started. Your slot reservation was cancelled.",
   },
   { status: 502 },
  );
 }
}
