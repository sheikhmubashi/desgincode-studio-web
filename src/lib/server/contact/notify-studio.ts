import "server-only";
import { renderContactInquiryEmail } from "@/lib/server/email/templates/contact-inquiry";
import { sendEmail } from "@/lib/server/email/send-email";

export async function notifyStudioOfInquiry(
 formType: "project" | "vendor",
 values: Record<string, string>,
 attachment: string | null,
 replyTo: string,
) {
 const { TO_EMAIL } = process.env;
 if (!TO_EMAIL) {
  console.error("Contact email recipient is not configured.");
  return false;
 }

 const content = renderContactInquiryEmail(formType, values, attachment);
 await sendEmail({
  to: TO_EMAIL,
  replyTo,
  subject: content.subject,
  text: content.text,
  html: content.html,
 });
 return true;
}
