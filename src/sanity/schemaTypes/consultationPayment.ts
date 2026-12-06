import { defineField, defineType } from "sanity";
import { CreditCard } from "lucide-react";

export const consultationPayment = defineType({
 name: "consultationPayment",
 title: "Consultation Booking",
 type: "document",
 icon: CreditCard,
 fields: [
  defineField({ name: "clientName", title: "Client Name", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "clientEmail", title: "Client Email", type: "string", validation: (rule) => rule.required().email() }),
  defineField({ name: "clientPhone", title: "Client Phone", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "bookingUid", title: "Cal.com Booking UID", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "startTime", title: "Consultation Time", type: "datetime", validation: (rule) => rule.required() }),
  defineField({ name: "durationMinutes", title: "Duration (minutes)", type: "number", validation: (rule) => rule.required().integer().min(1) }),
  defineField({ name: "trackerToken", title: "Safepay Tracker", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "amountPaisa", title: "Amount (paisa)", type: "number", validation: (rule) => rule.required().integer().min(1) }),
  defineField({ name: "currency", title: "Currency", type: "string", initialValue: "PKR", validation: (rule) => rule.required() }),
  defineField({ name: "meetingUrl", title: "Meeting Link", type: "url" }),
  defineField({
   name: "requiresManualReview",
   title: "Requires Manual Review",
   type: "boolean",
   initialValue: false,
  }),
  defineField({
   name: "status",
   title: "Payment Status",
   type: "string",
   description:
    "Safepay payments are recorded automatically. Confirm, cancel, or refund the booking in Cal.com yourself, then set the matching status here. These manual statuses are never overwritten by the website.",
   options: {
    list: [
     { title: "Awaiting payment", value: "awaiting_payment" },
     { title: "Verifying payment", value: "processing" },
     { title: "Payment received - confirm in Cal.com", value: "paid" },
     { title: "Confirmed (manual)", value: "confirmed" },
     { title: "Cancelled (manual)", value: "cancelled" },
     { title: "Refunded (manual)", value: "refunded" },
     { title: "Payment failed / checkout ended", value: "failed" },
     { title: "Needs attention", value: "needs_attention" },
    ],
   },
   initialValue: "awaiting_payment",
   validation: (rule) => rule.required(),
  }),
  defineField({ name: "processingStartedAt", title: "Processing Started At", type: "datetime" }),
  defineField({
   name: "lastReconciledAt",
   title: "Last Reconciled At",
   type: "datetime",
   hidden: true,
  }),
  defineField({
   name: "statusEmailSent",
   title: "Status Email Sent",
   type: "boolean",
   initialValue: false,
  }),
  defineField({
   name: "notificationSent",
   title: "Studio Notification Sent",
   type: "boolean",
   initialValue: false,
  }),
  defineField({
   name: "clientConfirmationSent",
   title: "Client Payment Received Email Sent",
   type: "boolean",
   initialValue: false,
  }),
  defineField({
   name: "creditApplied",
   title: "Consultation Credit Applied",
   type: "boolean",
   initialValue: false,
  }),
 ],
 preview: {
  select: { title: "clientName", startTime: "startTime", status: "status" },
  prepare({ title, startTime, status }) {
   const date = startTime
    ? new Date(startTime).toLocaleString("en-PK", { dateStyle: "medium", timeStyle: "short" })
    : "Time not set";
   return {
    title: title || "Consultation booking",
    subtitle: [date, status].filter(Boolean).join(" · "),
   };
  },
 },
});
