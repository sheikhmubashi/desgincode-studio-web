"use client";

import Cal, { getCalApi, type EmbedEvent } from "@calcom/embed-react";
import { useEffect, useRef, useState } from "react";
import type { ContactPageContent } from "@/actions/getContactPage";
import {
 Dialog,
 DialogContent,
 DialogDescription,
 DialogHeader,
 DialogTitle,
} from "@/components/ui/dialog";

type ConsultationContent = ContactPageContent["consultation"];
type CheckoutResult = {
 success: true;
 checkoutUrl: string;
 statusEmailSent: boolean;
 bookingStartTime: string;
 feeAmount: number;
 durationMinutes: number;
 consultationDescription: string;
 creditTerms: string;
};

const CAL_NAMESPACE = "design-code-consultation";
const DEFAULT_CAL_LINK = "hammad-shaikh-9xkzaa/initial-design-consultation";

function getCalLink(bookingUrl: string | null) {
 if (!bookingUrl) return DEFAULT_CAL_LINK;

 try {
  const parsedUrl = new URL(bookingUrl);
  if (!["cal.com", "www.cal.com", "app.cal.com"].includes(parsedUrl.hostname)) {
   return null;
  }
  return parsedUrl.pathname.replace(/^\/+|\/+$/g, "");
 } catch {
  return null;
 }
}

function isCheckoutResult(value: unknown): value is CheckoutResult {
 return (
  typeof value === "object" &&
  value !== null &&
  "success" in value &&
  value.success === true &&
  "checkoutUrl" in value &&
  typeof value.checkoutUrl === "string" &&
  "statusEmailSent" in value &&
  typeof value.statusEmailSent === "boolean" &&
  "bookingStartTime" in value &&
  typeof value.bookingStartTime === "string" &&
  "feeAmount" in value &&
  typeof value.feeAmount === "number" &&
  "durationMinutes" in value &&
  typeof value.durationMinutes === "number" &&
  "consultationDescription" in value &&
  typeof value.consultationDescription === "string" &&
  "creditTerms" in value &&
  typeof value.creditTerms === "string"
 );
}

function getErrorMessage(value: unknown) {
 if (
  typeof value === "object" &&
  value !== null &&
  "message" in value &&
  typeof value.message === "string"
 ) {
  return value.message;
 }
 return "Secure checkout could not be started. Please contact the studio.";
}

export default function ConsultationBooking({
 content,
}: {
 content: ConsultationContent;
}) {
 const [submitting, setSubmitting] = useState(false);
 const [calReady, setCalReady] = useState(false);
 const [calendarOpen, setCalendarOpen] = useState(false);
 const [checkout, setCheckout] = useState<CheckoutResult | null>(null);
 const [feedback, setFeedback] = useState("");
 const [feedbackIsError, setFeedbackIsError] = useState(false);
 const checkoutStarted = useRef(false);
 const calLink = getCalLink(content.bookingUrl);

 useEffect(() => {
  let disposed = false;
  let calApi: Awaited<ReturnType<typeof getCalApi>> | undefined;

  const startCheckout = async (event: EmbedEvent<"bookingSuccessfulV2">) => {
   const bookingUid = event.detail.data.uid;
   if (!bookingUid || checkoutStarted.current) {
    if (!bookingUid) {
     setFeedback("Cal.com did not provide a booking reference. Please contact the studio.");
     setFeedbackIsError(true);
    }
    return;
   }

   checkoutStarted.current = true;
   setSubmitting(true);
   setCalendarOpen(false);
   setFeedback("");
   setFeedbackIsError(false);

   try {
    const response = await fetch("/api/consultation/checkout", {
     method: "POST",
     headers: { "Content-Type": "application/json" },
     body: JSON.stringify({ bookingUid }),
    });
    const result: unknown = await response.json();
    if (!response.ok || !isCheckoutResult(result)) {
     throw new Error(getErrorMessage(result));
    }
    setCheckout(result);
   } catch (error) {
    checkoutStarted.current = false;
    setFeedback(
     error instanceof Error
      ? error.message
      : "Secure checkout could not be started. Please contact the studio.",
    );
    setFeedbackIsError(true);
   } finally {
    setSubmitting(false);
   }
  };

  void getCalApi({ namespace: CAL_NAMESPACE })
   .then((api) => {
    calApi = api;
    if (disposed) return;
    api("on", {
     action: "bookingSuccessfulV2",
     callback: startCheckout,
    });
    setCalReady(true);
   })
   .catch((error: unknown) => {
    if (disposed) return;
    console.error("Cal.com booking widget could not be initialized.", error);
    setFeedback("The booking calendar could not be loaded. Please refresh and try again.");
    setFeedbackIsError(true);
   });

  return () => {
   disposed = true;
   if (calApi) {
    calApi("off", {
     action: "bookingSuccessfulV2",
     callback: startCheckout,
    });
   }
  };
 }, []);

 return (
  <aside className="rounded border border-[#2E2E2E]/25 p-4 sm:p-5">
   <h2 className="text-center text-lg font-semibold tracking-wide text-[#2E2E2E]">
    {content.heading}
   </h2>
   <p className="mt-2 text-center text-base leading-6 text-[#2E2E2E]">
    {content.description}
   </p>
   <p className="mt-2 text-center text-base font-semibold text-[#2E2E2E]">
    PKR {content.feeAmount.toLocaleString("en-PK")} · {content.durationMinutes}{" "}
    MINUTES
   </p>
   <p className="mt-2 text-center text-base text-[#2E2E2E]">
    {content.creditTerms}
   </p>

   {checkout && (
    <section
     aria-labelledby="consultation-order-title"
     className="mt-6 border border-[#2E2E2E]/20 bg-[#2E2E2E]/[0.03] p-4 sm:p-6"
    >
     <h3
      id="consultation-order-title"
      className="text-center text-lg font-semibold tracking-wide text-[#2E2E2E]"
     >
      REVIEW YOUR CONSULTATION
     </h3>
     <dl className="mt-5 space-y-3 border-y border-[#2E2E2E]/15 py-4 text-base text-[#2E2E2E]">
      <div className="flex justify-between gap-4">
       <dt>Consultation</dt>
       <dd className="text-right font-medium">{content.heading}</dd>
      </div>
      <div className="flex justify-between gap-4">
       <dt>Appointment</dt>
       <dd className="text-right font-medium">
        {new Date(checkout.bookingStartTime).toLocaleString("en-PK", {
         timeZone: "Asia/Karachi",
         dateStyle: "medium",
         timeStyle: "short",
        })}{" "}
        (Karachi time)
       </dd>
      </div>
      <div className="flex justify-between gap-4">
       <dt>Duration</dt>
       <dd className="text-right font-medium">
        {checkout.durationMinutes} minutes
       </dd>
      </div>
      <div className="flex justify-between gap-4 border-t border-[#2E2E2E]/15 pt-3">
       <dt>Amount due now</dt>
       <dd className="text-right font-semibold">
        PKR {checkout.feeAmount.toLocaleString("en-PK")}
       </dd>
      </div>
     </dl>
     <p className="mt-4 text-sm leading-6 text-[#2E2E2E]">
      {checkout.consultationDescription}
     </p>
     <p className="mt-3 text-sm leading-6 text-[#2E2E2E]">
      {checkout.creditTerms}
     </p>
     <button
      type="button"
      onClick={() => window.location.assign(checkout.checkoutUrl)}
      className="mt-5 flex min-h-12 w-full items-center justify-center bg-black px-4 py-3 text-base font-medium tracking-wide text-white transition-colors hover:bg-[#363737] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black sm:text-lg"
     >
      CONTINUE TO SECURE PAYMENT
     </button>
     {!checkout.statusEmailSent && (
      <p role="status" className="mt-3 text-sm leading-5 text-amber-800">
       We could not send your status link by email. Keep this page open until you return from Safepay.
      </p>
     )}
     <p className="mt-3 text-center text-sm leading-5 text-[#666]">
      Safepay will process your payment. The studio checks every payment and
      confirms the booking in Cal.com manually, so your confirmation email may
      follow separately.
     </p>
    </section>
   )}
   {!checkout && calLink && (
    <div className="mt-5">
     <p className="mb-3 text-center text-base text-[#2E2E2E]">
      Choose a time to book your consultation. Secure payment follows booking.
     </p>
      <Dialog open={calendarOpen} onOpenChange={setCalendarOpen}>
       <button
        type="button"
        disabled={!calReady || submitting}
        aria-haspopup="dialog"
        onClick={() => {
         setFeedback("");
         setFeedbackIsError(false);
         setCalendarOpen(true);
        }}
        className="flex min-h-12 w-full items-center justify-center bg-black px-4 py-3 text-base font-medium tracking-wide text-white transition-colors hover:bg-[#363737] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60 sm:text-lg"
       >
        {calReady ? content.ctaLabel : "LOADING BOOKING CALENDAR..."}
       </button>
       <DialogContent className="w-[calc(100vw-2rem)] min-w-0 max-h-[92vh] max-w-[calc(100vw-2rem)] gap-0 overflow-x-hidden overflow-y-auto rounded-none border-0 bg-white p-0 sm:max-w-7xl">
        <DialogHeader className="min-w-0 border-b border-[#2E2E2E]/15 px-5 py-5 pr-14 sm:px-8 sm:py-6 sm:pr-16">
         <DialogTitle className="text-center text-lg font-semibold tracking-wide text-[#2E2E2E]">
          {content.heading}
         </DialogTitle>
         <DialogDescription className="text-center text-sm text-[#2E2E2E]">
          Choose an available time. Secure payment follows booking.
         </DialogDescription>
        </DialogHeader>
        <div className="min-h-[540px] min-w-0 w-full">
         <Cal
          calLink={calLink}
          namespace={CAL_NAMESPACE}
          config={{
           layout: "month_view",
           theme: "light",
          }}
          className="min-h-[540px] min-w-0 w-full"
         />
        </div>
       </DialogContent>
      </Dialog>
    </div>
   )}
   {!checkout && !calLink && (
    <p role="alert" className="mt-5 text-base text-red-700">
     The consultation booking link in Sanity is invalid. Use a Cal.com booking URL.
    </p>
   )}

   {submitting && (
    <p role="status" aria-live="polite" className="mt-4 text-center text-base text-[#2E2E2E]">
     Booking received. Preparing secure checkout…
    </p>
   )}
   {feedback && (
    <p
     role={feedbackIsError ? "alert" : "status"}
     aria-live={feedbackIsError ? "assertive" : "polite"}
     className={
      feedbackIsError
       ? "mt-4 text-base text-red-700"
       : "mt-4 border border-[#2E2E2E]/20 bg-[#2E2E2E]/5 p-3 text-base text-[#2E2E2E]"
     }
    >
     {feedback}
    </p>
   )}

   <p className="mt-3 text-center text-sm text-[#666]">
    Payment is collected first. The studio checks it in Safepay and confirms
    your booking in Cal.com manually, then Cal.com emails your calendar
    invitation and meeting details.
   </p>
  </aside>
 );
}
