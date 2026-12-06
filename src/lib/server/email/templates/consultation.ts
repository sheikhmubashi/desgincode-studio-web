import { emailButton, emailLayout, escapeHtml } from "./base";

export type ConsultationEmailDetails = {
 clientName: string;
 clientEmail: string;
 clientPhone: string;
 bookingUid: string;
 startTime: string;
 durationMinutes: number;
 amountPaisa: number;
 statusUrl: string;
 meetingUrl?: string | null;
};

function appointmentTime(startTime: string) {
 return new Date(startTime).toLocaleString("en-PK", {
  timeZone: "Asia/Karachi",
  dateStyle: "long",
  timeStyle: "short",
 });
}

function detailsTable(payment: ConsultationEmailDetails) {
 return `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin:20px 0;">
  <tr><td style="padding:9px 0;color:#666;">Appointment</td><td align="right" style="padding:9px 0;font-weight:bold;">${escapeHtml(appointmentTime(payment.startTime))} PKT</td></tr>
  <tr><td style="padding:9px 0;color:#666;">Duration</td><td align="right" style="padding:9px 0;font-weight:bold;">${payment.durationMinutes} minutes</td></tr>
  <tr><td style="padding:9px 0;border-top:1px solid #e6e8e8;color:#666;">Consultation fee</td><td align="right" style="padding:9px 0;border-top:1px solid #e6e8e8;font-weight:bold;">PKR ${(payment.amountPaisa / 100).toLocaleString("en-PK")}</td></tr>
 </table>`;
}

export function renderPaymentPendingEmail(payment: ConsultationEmailDetails) {
 const title = "Your consultation is waiting for payment";
 return {
  subject: title,
  text: [
   `Hello ${payment.clientName},`,
   "",
   "Your appointment is reserved while you complete checkout. If you have already paid, Safepay may need a short time to confirm it. Do not submit another payment while a payment is pending.",
   `Appointment: ${appointmentTime(payment.startTime)} (Karachi time)`,
   `Duration: ${payment.durationMinutes} minutes`,
   `Fee: PKR ${(payment.amountPaisa / 100).toLocaleString("en-PK")}`,
   "",
   `Check your booking status: ${payment.statusUrl}`,
   "",
   "Once the payment is verified, the studio confirms the booking and emails your meeting details.",
  ].join("\n"),
  html: emailLayout(
   title,
   `<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;">Your appointment is reserved</h1>
    <p style="margin:0;line-height:1.6;">Hello ${escapeHtml(payment.clientName)}, your appointment is reserved while you complete checkout. If you have already paid, Safepay may need a short time to confirm it. Please do not submit another payment while one is pending.</p>
    ${detailsTable(payment)}
    ${emailButton("CHECK BOOKING STATUS", payment.statusUrl)}
    <p style="margin:0;color:#666;font-size:13px;line-height:1.6;">Once the payment is verified, the studio confirms the booking and emails your meeting details.</p>`,
  ),
 };
}

/**
 * Internal notification. Payment is recorded automatically, but the Cal.com
 * booking is left pending for staff to confirm by hand.
 */
export function renderConsultationStudioEmail(payment: ConsultationEmailDetails) {
 const title = `Payment received - confirm ${payment.clientName} in Cal.com`;
 return {
  subject: title,
  text: [
   "A consultation payment has been received in Safepay.",
   "The Cal.com booking is still pending. Check the payment in Safepay, then confirm or cancel the booking in Cal.com yourself.",
   "",
   `Client: ${payment.clientName}`,
   `Email: ${payment.clientEmail}`,
   `Phone: ${payment.clientPhone}`,
   `Appointment: ${appointmentTime(payment.startTime)} (Karachi time)`,
   `Duration: ${payment.durationMinutes} minutes`,
   `Amount received: PKR ${(payment.amountPaisa / 100).toLocaleString("en-PK")}`,
   `Cal.com booking: ${payment.bookingUid}`,
   `Client status page: ${payment.statusUrl}`,
  ].join("\n"),
  html: emailLayout(
   title,
   `<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;">Payment received - confirm in Cal.com</h1>
    <p style="margin:0;line-height:1.6;">A consultation payment has been received in Safepay. The Cal.com booking is still pending: check the payment in Safepay, then confirm or cancel the booking in Cal.com yourself.</p>
    ${detailsTable(payment)}
    <p style="margin:8px 0;font-size:13px;line-height:1.6;"><strong>Client:</strong> ${escapeHtml(payment.clientName)}<br>
    <strong>Email:</strong> ${escapeHtml(payment.clientEmail)}<br>
    <strong>Phone:</strong> ${escapeHtml(payment.clientPhone)}<br>
    <strong>Booking reference:</strong> ${escapeHtml(payment.bookingUid)}</p>
    ${emailButton("OPEN STATUS PAGE", payment.statusUrl)}`,
  ),
 };
}

/**
 * Client acknowledgement. It deliberately does not claim the booking is
 * confirmed: staff confirm it manually in Cal.com after checking the payment.
 */
export function renderConsultationClientEmail(payment: ConsultationEmailDetails) {
 const title = "Payment received - your design consultation";
 return {
  subject: title,
  text: [
   `Hello ${payment.clientName},`,
   "",
   "We have received your consultation payment. The studio now checks it and confirms your appointment manually.",
   `Appointment: ${appointmentTime(payment.startTime)} (Karachi time)`,
   `Duration: ${payment.durationMinutes} minutes`,
   `Amount received: PKR ${(payment.amountPaisa / 100).toLocaleString("en-PK")}`,
   "",
   "This email confirms your payment only. You will receive a separate confirmation from Cal.com with the calendar invitation and meeting details once the studio confirms your booking.",
   `Check your booking status: ${payment.statusUrl}`,
  ].join("\n"),
  html: emailLayout(
   title,
   `<h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;">Payment received</h1>
    <p style="margin:0;line-height:1.6;">Hello ${escapeHtml(payment.clientName)}, we have received your consultation payment. The studio now checks it and confirms your appointment manually.</p>
    ${detailsTable(payment)}
    ${emailButton("CHECK BOOKING STATUS", payment.statusUrl)}
    <p style="margin:0;color:#666;font-size:13px;line-height:1.6;">This email confirms your payment only. Cal.com will send a separate confirmation with the calendar invitation and meeting details once the studio confirms your booking.</p>`,
  ),
 };
}
