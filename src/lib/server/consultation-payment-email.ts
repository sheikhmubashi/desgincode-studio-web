import "server-only";
import type { getInquiryWriteClient } from "@/sanity/lib/server-client";
import { sendEmail } from "@/lib/server/email/send-email";
import {
 renderConsultationClientEmail,
 renderConsultationStudioEmail,
 renderPaymentPendingEmail,
 type ConsultationEmailDetails,
} from "@/lib/server/email/templates/consultation";
import { getSiteOrigin } from "@/lib/server/site-origin";

export type ConsultationPayment = {
 _id: string;
 _rev: string;
 clientName: string;
 clientEmail: string;
 clientPhone: string;
 bookingUid: string;
 startTime: string;
 durationMinutes: number;
 trackerToken: string;
 amountPaisa: number;
 currency: string;
 status: string;
 requiresManualReview?: boolean;
 processingStartedAt?: string | null;
 meetingUrl?: string | null;
 statusEmailSent?: boolean;
 lastReconciledAt?: string | null;
 notificationSent?: boolean;
 clientConfirmationSent?: boolean;
};

type DeliveryFlag = "statusEmailSent" | "notificationSent" | "clientConfirmationSent";

type DeliveryState = {
 _rev: string;
 statusEmailSent?: boolean;
 notificationSent?: boolean;
 clientConfirmationSent?: boolean;
};

function isConflict(error: unknown) {
 return (
  typeof error === "object" &&
  error !== null &&
  "statusCode" in error &&
  error.statusCode === 409
 );
}

/**
 * The webhook, the status page, and the cron job can all try to send the same
 * email at the same time. The flag is claimed with a revision check *before*
 * sending, so only one of them can win and the client never gets duplicates.
 */
async function claimDeliveryFlag(
 client: ReturnType<typeof getInquiryWriteClient>,
 id: string,
 field: DeliveryFlag,
) {
 for (let attempt = 0; attempt < 3; attempt += 1) {
  let document: DeliveryState;
  try {
   const result = await client.fetch<DeliveryState | null>(
    `*[_id == $id][0]{
      _rev, statusEmailSent, notificationSent, clientConfirmationSent
     }`,
    { id },
   );
   if (!result) return false;
   document = result;
  } catch (error) {
   console.error("Consultation email delivery state could not be read.", error);
   return false;
  }

  if (document[field]) return false;

  try {
   await client
    .patch(id)
    .ifRevisionId(document._rev)
    .set({ [field]: true })
    .commit();
   return true;
  } catch (error) {
   if (!isConflict(error)) {
    console.error("Consultation email delivery state could not be claimed.", error);
    return false;
   }
  }
 }
 return false;
}

async function releaseDeliveryFlag(
 client: ReturnType<typeof getInquiryWriteClient>,
 id: string,
 field: DeliveryFlag,
) {
 try {
  await client.patch(id).set({ [field]: false }).commit();
 } catch (error) {
  console.error("Consultation email delivery state could not be released.", error);
 }
}

function emailDetails(payment: ConsultationPayment): ConsultationEmailDetails {
 const statusUrl = new URL(
  "/consultation/processing",
  getSiteOrigin(),
 );
 statusUrl.searchParams.set("order_id", payment.bookingUid);

 return {
  clientName: payment.clientName,
  clientEmail: payment.clientEmail,
  clientPhone: payment.clientPhone,
  bookingUid: payment.bookingUid,
  startTime: payment.startTime,
  durationMinutes: payment.durationMinutes,
  amountPaisa: payment.amountPaisa,
  statusUrl: statusUrl.toString(),
  meetingUrl: payment.meetingUrl,
 };
}

export async function sendPaymentStatusEmail(
 client: ReturnType<typeof getInquiryWriteClient>,
 payment: ConsultationPayment,
) {
 if (payment.statusEmailSent) return true;
 if (!(await claimDeliveryFlag(client, payment._id, "statusEmailSent"))) {
  return false;
 }

 try {
  const content = renderPaymentPendingEmail(emailDetails(payment));
  await sendEmail({
   to: payment.clientEmail,
   subject: content.subject,
   text: content.text,
   html: content.html,
  });
  return true;
 } catch (error) {
  console.error("Consultation status email could not be completed.", error);
  await releaseDeliveryFlag(client, payment._id, "statusEmailSent");
  return false;
 }
}

export async function sendConsultationPaymentReceivedEmails(
 client: ReturnType<typeof getInquiryWriteClient>,
 payment: ConsultationPayment,
) {
 let details: ConsultationEmailDetails;
 try {
  details = emailDetails(payment);
 } catch (error) {
  console.error("Consultation status link could not be created.", error);
  return false;
 }

 let allSent = true;

 if (!payment.notificationSent) {
  const claimed = await claimDeliveryFlag(
   client,
   payment._id,
   "notificationSent",
  );
  if (claimed) {
   try {
    const content = renderConsultationStudioEmail(details);
    const { TO_EMAIL } = process.env;
    if (!TO_EMAIL) throw new Error("TO_EMAIL is not configured.");
    await sendEmail({
     to: TO_EMAIL,
     replyTo: payment.clientEmail,
     subject: content.subject,
     text: content.text,
     html: content.html,
    });
   } catch (error) {
    console.error("Consultation payment studio notification failed.", error);
    await releaseDeliveryFlag(client, payment._id, "notificationSent");
    allSent = false;
   }
  }
 }

 if (!payment.clientConfirmationSent) {
  const claimed = await claimDeliveryFlag(
   client,
   payment._id,
   "clientConfirmationSent",
  );
  if (claimed) {
   try {
    const content = renderConsultationClientEmail(details);
    await sendEmail({
     to: payment.clientEmail,
     subject: content.subject,
     text: content.text,
     html: content.html,
    });
   } catch (error) {
    console.error("Consultation payment received email failed.", error);
    await releaseDeliveryFlag(client, payment._id, "clientConfirmationSent");
    allSent = false;
   }
  }
 }

 return allSent;
}
