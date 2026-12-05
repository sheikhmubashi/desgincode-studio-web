"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type PaymentStatus =
 | "awaiting_payment"
 | "processing"
 | "paid"
 | "failed"
 | "needs_attention";

function isPaymentStatus(value: unknown): value is PaymentStatus {
 return (
  value === "awaiting_payment" ||
  value === "processing" ||
  value === "paid" ||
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
    if (
     nextStatus === "paid" ||
     nextStatus === "failed" ||
     nextStatus === "needs_attention"
    ) {
     return;
    }
   } catch {
    if (disposed) return;
    setStatus((current) => current === "checking" ? "unknown" : current);
   }

   if (!disposed) {
    if (attempts < 24) {
     timeout = setTimeout(checkStatus, 5000);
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
    description="Safepay did not return a payment reference, so we cannot safely confirm or release the appointment. Please contact the studio before making another payment."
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
    title="PAYMENT CONFIRMED"
    description="Your payment has been verified and your consultation booking is confirmed. The calendar invitation will be sent to your booking email."
    tone="success"
   />
  );
 }

 if (status === "failed") {
  return (
   <StatusMessage
    title="CHECKOUT ENDED"
    description="Safepay confirms that this checkout was cancelled or expired. The reserved appointment has been released. Return to Contact Us to choose another time."
    tone="neutral"
   />
  );
 }

 if (status === "needs_attention") {
  return (
   <StatusMessage
    title="PLEASE CONTACT THE STUDIO"
    description="We could not safely complete the booking automatically. Do not make another payment; contact the studio and include your consultation booking details."
    tone="warning"
   />
  );
 }

 const description =
  status === "processing"
   ? "Safepay has reported a completed payment. We are waiting for the booking confirmation to finish. Please do not pay again."
   : "Safepay has not returned a final payment outcome yet. The payment attempt may still be open or retryable. Please do not pay again while we check.";

 return (
  <StatusMessage
   title={status === "processing" ? "FINALIZING YOUR BOOKING" : "PAYMENT BEING VERIFIED"}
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
