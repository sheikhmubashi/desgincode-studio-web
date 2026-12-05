import { createHmac, timingSafeEqual } from "node:crypto";
import { Resend } from "resend";
import {
 confirmCalBooking,
} from "@/lib/server/calcom";
import { getInquiryWriteClient } from "@/sanity/lib/server-client";

export const runtime = "nodejs";

type JsonRecord = Record<string, unknown>;

type ConsultationPayment = {
 _id: string;
 _rev: string;
 clientName: string;
 clientEmail: string;
 clientPhone: string;
 bookingUid: string;
 startTime: string;
 durationMinutes?: number;
 trackerToken: string;
 amountPaisa: number;
 currency: string;
 status: string;
 processingStartedAt?: string;
 notificationSent?: boolean;
 clientConfirmationSent?: boolean;
};

function record(value: unknown): JsonRecord | null {
 return typeof value === "object" && value !== null
  ? (value as JsonRecord)
  : null;
}

function stringValue(value: unknown) {
 return typeof value === "string" ? value : null;
}

function getSignatureIsValid(rawBody: string, signature: string | null) {
 const secret = process.env.SAFEPAY_WEBHOOK_SECRET;
 if (!secret || !signature) return false;
 const supplied = signature.replace(/^sha512=/i, "").trim().toLowerCase();
 if (!/^[a-f0-9]{128}$/.test(supplied)) return false;
 const expected = createHmac("sha512", secret).update(rawBody).digest();
 const actual = Buffer.from(supplied, "hex");
 return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function extractWebhookData(payload: unknown) {
 const root = record(payload);
 const data = record(root?.data) ?? root;
 const transaction = record(data?.transaction) ?? record(data?.payment);
 const trackerValue = data?.tracker ?? data?.tracker_token;
 const tracker =
  stringValue(trackerValue) ??
  stringValue(record(trackerValue)?.token) ??
  stringValue(record(trackerValue)?.tracker);
 const metadata = record(data?.metadata) ?? record(transaction?.metadata);
 const amount = data?.amount ?? transaction?.amount;
 const currency = data?.currency ?? transaction?.currency;
 const eventType = stringValue(root?.type) ?? stringValue(root?.event);

 return {
  eventType: eventType?.toLowerCase() ?? "",
  tracker,
  amount: typeof amount === "number" || typeof amount === "string"
   ? Number(amount)
   : null,
  currency: stringValue(currency)?.toUpperCase() ?? null,
  bookingUid:
   stringValue(metadata?.cal_booking_uid) ??
   stringValue(metadata?.order_id) ??
   stringValue(data?.order_id),
 };
}

function isConflict(error: unknown) {
 return record(error)?.statusCode === 409;
}

async function sendStudioNotification(payment: ConsultationPayment) {
 const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL } = process.env;
 if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_TO_EMAIL) {
  console.error("Consultation was confirmed, but Resend email is not configured.");
  return false;
 }
 const resend = new Resend(RESEND_API_KEY);
 const result = await resend.emails.send({
  from: CONTACT_FROM_EMAIL,
  to: CONTACT_TO_EMAIL,
  replyTo: payment.clientEmail,
  subject: `Paid design consultation booked: ${payment.clientName}`,
  text: [
   "A consultation payment has been verified and the Cal.com booking confirmed.",
   "",
   `Client: ${payment.clientName}`,
   `Email: ${payment.clientEmail}`,
   `Phone: ${payment.clientPhone}`,
   `Start: ${new Date(payment.startTime).toLocaleString("en-PK", {
    timeZone: "Asia/Karachi",
    dateStyle: "long",
    timeStyle: "short",
   })} (Karachi time)`,
   `Fee: PKR ${(payment.amountPaisa / 100).toLocaleString("en-PK")}`,
   `Cal.com booking: ${payment.bookingUid}`,
  ].join("\n"),
 });
 if (result.error) {
  console.error("Paid consultation notification email could not be sent.", result.error);
  return false;
 }
 return true;
}

async function sendClientConfirmation(payment: ConsultationPayment) {
 const { RESEND_API_KEY, CONTACT_FROM_EMAIL, NEXT_PUBLIC_SITE_URL } = process.env;
 if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !NEXT_PUBLIC_SITE_URL) {
  console.error("Consultation was confirmed, but client email is not configured.");
  return false;
 }

 let statusUrl: URL;
 try {
  statusUrl = new URL("/consultation/processing", NEXT_PUBLIC_SITE_URL);
 } catch (error) {
  console.error("Client payment status link could not be created.", error);
  return false;
 }
 statusUrl.searchParams.set("order_id", payment.bookingUid);

 const resend = new Resend(RESEND_API_KEY);
 const result = await resend.emails.send({
  from: CONTACT_FROM_EMAIL,
  to: payment.clientEmail,
  subject: "Payment confirmed — your design consultation",
  text: [
   `Hello ${payment.clientName},`,
   "",
   "Your consultation payment has been verified and your booking is confirmed.",
   "",
   `Appointment: ${new Date(payment.startTime).toLocaleString("en-PK", {
    timeZone: "Asia/Karachi",
    dateStyle: "long",
    timeStyle: "short",
   })} (Karachi time)`,
   ...(payment.durationMinutes
    ? [`Duration: ${payment.durationMinutes} minutes`]
    : []),
   `Amount paid: PKR ${(payment.amountPaisa / 100).toLocaleString("en-PK")}`,
   "",
   "Your calendar invitation will arrive separately from Cal.com.",
   `Check your payment and booking status: ${statusUrl.toString()}`,
  ].join("\n"),
 });
 if (result.error) {
  console.error("Client consultation confirmation email could not be sent.", result.error);
  return false;
 }
 return true;
}

async function sendMissingNotifications(
 client: ReturnType<typeof getInquiryWriteClient>,
 payment: ConsultationPayment,
) {
 const updates: {
  notificationSent?: boolean;
  clientConfirmationSent?: boolean;
 } = {};
 let allSent = true;

 if (!payment.notificationSent) {
  const sent = await sendStudioNotification(payment).catch((error: unknown) => {
   console.error("Paid consultation studio notification failed.", error);
   return false;
  });
  if (sent) updates.notificationSent = true;
  else allSent = false;
 }

 if (!payment.clientConfirmationSent) {
  const sent = await sendClientConfirmation(payment).catch((error: unknown) => {
   console.error("Paid consultation client confirmation failed.", error);
   return false;
  });
  if (sent) updates.clientConfirmationSent = true;
  else allSent = false;
 }

 if (Object.keys(updates).length > 0) {
  await client.patch(payment._id).set(updates).commit();
 }
 return allSent;
}

function ok() {
 return Response.json({ received: true });
}

export async function POST(request: Request) {
 const rawBody = await request.text();
 if (!getSignatureIsValid(rawBody, request.headers.get("x-sfpy-signature"))) {
  return Response.json({ received: false, message: "Invalid signature." }, { status: 401 });
 }

 let payload: unknown;
 try {
  payload = JSON.parse(rawBody);
 } catch {
  return Response.json({ received: false, message: "Invalid JSON." }, { status: 400 });
 }

 const webhook = extractWebhookData(payload);
 if (webhook.eventType !== "payment.succeeded" || !webhook.tracker) return ok();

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
     _id, _rev, clientName, clientEmail, clientPhone, bookingUid,
     startTime, durationMinutes, trackerToken, amountPaisa, currency, status,
     processingStartedAt, notificationSent, clientConfirmationSent
   }`,
   { tracker: webhook.tracker },
  );
 } catch (error) {
  console.error("Safepay payment record lookup failed.", error);
  return Response.json({ received: false }, { status: 503 });
 }

 if (!payment) {
  console.error("Safepay sent a webhook for an unknown tracker.");
  return Response.json({ received: false }, { status: 404 });
 }

 if (
  webhook.amount !== payment.amountPaisa ||
  webhook.currency !== payment.currency ||
  webhook.bookingUid !== payment.bookingUid
 ) {
  console.error("Safepay payment details did not match the stored consultation.");
  return Response.json({ received: false }, { status: 400 });
 }

 if (payment.status === "paid") {
  const allSent = await sendMissingNotifications(client, payment);
  if (!allSent) {
   return Response.json({ received: false }, { status: 503 });
  }
  return ok();
 }
 const processingAge = payment.processingStartedAt
  ? Date.now() - Date.parse(payment.processingStartedAt)
  : Number.POSITIVE_INFINITY;
 if (payment.status === "processing" && processingAge < 5 * 60 * 1000) {
  return ok();
 }

 if (payment.status === "failed") {
  await client.patch(payment._id).set({ status: "needs_attention" }).commit();
  console.error("A payment succeeded after its Cal.com booking was cancelled.");
  return ok();
 }
 if (
  payment.status !== "awaiting_payment" &&
  payment.status !== "needs_attention" &&
  payment.status !== "processing"
 ) {
  return ok();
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
  if (isConflict(error)) return ok();
  console.error("Paid Safepay webhook could not claim its payment record.", error);
  return Response.json({ received: false }, { status: 503 });
 }

 try {
  await confirmCalBooking(payment.bookingUid);
 } catch (error) {
  console.error("Paid consultation could not be confirmed in Cal.com.", error);
  await client.patch(payment._id).set({ status: "needs_attention" }).commit();
  return Response.json({ received: false }, { status: 503 });
 }

 await client
  .patch(payment._id)
  .set({ status: "paid", processingStartedAt: null })
  .commit();
 const allSent = await sendMissingNotifications(client, {
  ...payment,
  status: "paid",
  notificationSent: false,
  clientConfirmationSent: false,
 });
 if (!allSent) {
  return Response.json({ received: false }, { status: 503 });
 }
 return ok();
}
