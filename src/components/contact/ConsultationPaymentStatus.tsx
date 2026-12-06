"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const STATUS_POLL_INTERVAL_MS = 10_000;
const MAX_STATUS_POLL_ATTEMPTS = 12;

type PaymentStatus =
 | "awaiting_payment"
 | "processing"
 | "paid"
 | "confirmed"
 | "cancelled"
 | "refunded"
 | "failed"
 | "needs_attention";

const FINAL_STATUSES: PaymentStatus[] = [
 "confirmed",
 "cancelled",
 "refunded",
 "failed",
 "needs_attention",
];

function isPaymentStatus(value: unknown): value is PaymentStatus {
 return (
  value === "awaiting_payment" ||
  value === "processing" ||
  value === "paid" ||
  value === "confirmed" ||
  value === "cancelled" ||
  value === "refunded" ||
  value === "failed" ||
  value === "needs_attention"
 );
}

export default function ConsultationPaymentStatus({
 orderId,
 tracker,
}: {
 orderId: string | null;
 tracker: string | null;
}) {
 const [status, setStatus] = useState<PaymentStatus | "checking" | "unknown">(
  orderId || tracker ? "checking" : "unknown",
 );
 const [timedOut, setTimedOut] = useState(false);
 const [checkNumber, setCheckNumber] = useState(0);

 useEffect(() => {
  if (!orderId && !tracker) return;

  let disposed = false;
  let attempts = 0;
  let timeout: ReturnType<typeof setTimeout> | undefined;

  const checkStatus = async () => {
   attempts += 1;
   try {
    const referenceQuery = orderId
     ? `order_id=${encodeURIComponent(orderId)}`
     : `tracker=${encodeURIComponent(tracker ?? "")}`;
    const response = await fetch(
     `/api/consultation/status?${referenceQuery}`,
     { cache: "no-store" },
    );
    if (!response.ok) throw new Error("Payment status is not available yet.");
    const result: unknown = await response.json();
    const nextStatus =
     typeof result === "object" && result !== null && "status" in result
      ? result.status
      : null;
    if (!isPaymentStatus(nextStatus)) {
     throw new Error("Payment status response was invalid.");
    }

    if (disposed) return;
    setStatus(nextStatus);
    if (FINAL_STATUSES.includes(nextStatus)) {
     return;
    }
   } catch {
    if (disposed) return;
    setStatus((current) => current === "checking" ? "unknown" : current);
   }

   if (!disposed) {
    if (attempts < MAX_STATUS_POLL_ATTEMPTS) {
     timeout = setTimeout(checkStatus, STATUS_POLL_INTERVAL_MS);
    } else {
     setTimedOut(true);
    }
   }
  };

  void checkStatus();
  const handleOnline = () => {
   if (timeout) clearTimeout(timeout);
   attempts = 0;
   setTimedOut(false);
   void checkStatus();
  };
  window.addEventListener("online", handleOnline);

  return () => {
   disposed = true;
   if (timeout) clearTimeout(timeout);
   window.removeEventListener("online", handleOnline);
  };
 }, [orderId, tracker, checkNumber]);

 if (!orderId && !tracker) {
  return (
   <StatusMessage
    title="PAYMENT STATUS NOT AVAILABLE"
    description="Safepay did not return a payment reference, so we cannot look up this payment. Please contact the studio before making another payment."
    tone="warning"
   />
  );
 }

 if (status === "checking") {
  return (
   <StatusMessage
    title="CHECKING YOUR PAYMENT"
    description="We are checking Safepay directly. Please do not submit another payment while this check is in progress."
    tone="neutral"
   />
  );
 }

 if (status === "paid") {
  return (
   <StatusMessage
    title="PAYMENT RECEIVED"
    description="We have received your payment. The studio now verifies it in Safepay and confirms your appointment in Cal.com manually. You will get a separate confirmation email with the meeting details once it is confirmed. Please do not pay again."
    tone="success"
   />
  );
 }

 if (status === "confirmed") {
  return (
   <StatusMessage
    title="CONSULTATION CONFIRMED"
    description="Your consultation is confirmed. Cal.com will email your calendar invitation and meeting details. Contact the studio if you need to reschedule or cancel."
    tone="success"
   />
  );
 }

 if (status === "cancelled") {
  return (
   <StatusMessage
    title="BOOKING CANCELLED"
    description="The studio cancelled this consultation booking. Contact the studio if you have questions before choosing another time."
    tone="neutral"
   />
  );
 }

 if (status === "refunded") {
  return (
   <StatusMessage
    title="PAYMENT REFUNDED"
    description="The studio refunded this consultation payment. Refunds can take several business days to appear on your statement. Contact the studio with any questions."
    tone="neutral"
   />
  );
 }

 if (status === "failed") {
  return (
   <StatusMessage
    title="CHECKOUT ENDED"
    description="Safepay confirms that this checkout was cancelled or expired, so no payment was taken. Return to Contact Us to choose another time. If you believe you were charged, contact the studio instead of paying again."
    tone="neutral"
   />
  );
 }

 if (status === "needs_attention") {
  return (
   <StatusMessage
    title="PLEASE CONTACT THE STUDIO"
    description="We could not verify this payment automatically. Do not make another payment; contact the studio and include your consultation booking details so they can check it."
    tone="warning"
   />
  );
 }

 const description =
  status === "processing"
   ? "Your payment is being verified and the studio will confirm your appointment manually. Please do not pay again. Check your email for updates; your confirmation may arrive a little later."
   : "Your payment has not reached a final status yet. Please do not pay again. Check your email for updates, or use the button below to check again later.";

 return (
  <StatusMessage
   title={status === "processing" ? "VERIFYING YOUR PAYMENT" : "PAYMENT STATUS PENDING"}
   description={
    timedOut
     ? `${description} This is taking longer than usual. You can check again or contact the studio.`
     : description
   }
   tone="neutral"
   onCheckAgain={() => {
    setStatus("checking");
    setTimedOut(false);
    setCheckNumber((current) => current + 1);
   }}
  />
 );
}

function StatusMessage({
 title,
 description,
 tone,
 onCheckAgain,
}: {
 title: string;
 description: string;
 tone: "neutral" | "success" | "warning";
 onCheckAgain?: () => void;
}) {
 const toneClass =
  tone === "success"
   ? "border-[#2E2E2E]/20 bg-[#C3D6D4]/30"
   : tone === "warning"
    ? "border-amber-700/30 bg-amber-50"
    : "border-[#2E2E2E]/20 bg-[#2E2E2E]/[0.03]";

 return (
  <section className={`mt-8 border p-6 text-center sm:p-8 ${toneClass}`}>
   <h2 className="text-lg font-semibold tracking-wide text-[#2E2E2E]">
    {title}
   </h2>
   <p role="status" aria-live="polite" className="body-text mt-4">
    {description}
   </p>
   <div className="mt-6 flex flex-wrap items-center justify-center gap-5">
    {onCheckAgain && (
     <button
      type="button"
      onClick={onCheckAgain}
      className="text-base font-medium underline underline-offset-4"
     >
      Check status again
     </button>
    )}
    <Link
     href="/contact-us"
     className="text-base font-medium underline underline-offset-4"
    >
     Contact Us
    </Link>
   </div>
  </section>
 );
}
