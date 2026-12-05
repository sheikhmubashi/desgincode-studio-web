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
  defineField({
   name: "status",
   title: "Payment Status",
   type: "string",
   options: {
    list: [
     { title: "Awaiting payment", value: "awaiting_payment" },
     { title: "Processing", value: "processing" },
     { title: "Releasing cancelled booking", value: "cancelling" },
     { title: "Paid / booking confirmed", value: "paid" },
     { title: "Payment failed", value: "failed" },
     { title: "Booking confirmation needs attention", value: "needs_attention" },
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
   name: "notificationSent",
   title: "Studio Notification Sent",
   type: "boolean",
   initialValue: false,
  }),
  defineField({
   name: "clientConfirmationSent",
   title: "Client Confirmation Sent",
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
