import { getContactPage } from "@/actions/getContactPage";
import { createProjectInquiryPayloadSchema } from "@/components/contact/contact-form-schemas";
import {
 getString,
 hasValidOrigin,
 isBotSubmission,
 jsonResponse,
 readInquiryFormData,
 validateUpload,
} from "@/lib/server/contact/form-request";
import { storeAttachment } from "@/lib/server/contact/inquiry-storage";
import { notifyStudioOfInquiry } from "@/lib/server/contact/notify-studio";
import { getInquiryWriteClient } from "@/sanity/lib/server-client";

export const runtime = "nodejs";

const UPLOAD_RULES = {
 allowedExtensions: ["pdf", "jpg", "jpeg"],
 invalidTypeMessage: "Project files must be PDF or JPEG.",
} as const;

export async function POST(request: Request) {
 if (!hasValidOrigin(request)) {
  return jsonResponse(
   { success: false, message: "Invalid form submission." },
   403,
  );
 }

 const formData = await readInquiryFormData(request);
 if (formData instanceof Response) return formData;

 if (isBotSubmission(formData)) {
  return jsonResponse(
   { success: false, message: "Invalid form submission." },
   400,
  );
 }

 let content;
 try {
  content = await getContactPage();
 } catch (error) {
  console.error("Project inquiry form configuration could not be loaded.", error);
  return jsonResponse(
   { success: false, message: "The inquiry form is temporarily unavailable." },
   503,
  );
 }

 const rawValues: Record<string, string> = {
  fullName: getString(formData, "fullName"),
  phone: getString(formData, "phone"),
  email: getString(formData, "email"),
  service: getString(formData, "service"),
  location: getString(formData, "location"),
  timeline: getString(formData, "timeline"),
  budget: getString(formData, "budget"),
  brief: getString(formData, "brief"),
 };

 const validation = createProjectInquiryPayloadSchema({
  serviceOptions: content.projectForm.serviceOptions,
  timelineOptions: content.projectForm.timelineOptions,
  budgetOptions: content.projectForm.budgetOptions,
 }).safeParse(rawValues);

 if (!validation.success) {
  return jsonResponse(
   {
    success: false,
    message:
     validation.error.issues[0]?.message ||
     content.messages.validationError,
   },
   400,
  );
 }

 const { attachment, error: uploadError } = await validateUpload(
  formData.get("upload"),
  UPLOAD_RULES,
 );
 if (uploadError) {
  return jsonResponse({ success: false, message: uploadError }, 400);
 }

 let writeClient: ReturnType<typeof getInquiryWriteClient>;
 try {
  writeClient = getInquiryWriteClient();
 } catch (error) {
  console.error("Private Sanity inquiry storage is not configured.", error);
  return jsonResponse(
   {
    success: false,
    message:
     "Inquiry storage is not configured. Please contact the studio directly.",
   },
   503,
  );
 }

 try {
  const attachmentField = await storeAttachment(writeClient, attachment);
  await writeClient.create({
   _type: "projectInquiry",
   fullName: validation.data.fullName,
   phone: validation.data.phone,
   email: validation.data.email,
   service: validation.data.service,
   location: validation.data.location,
   timeline: validation.data.timeline || "",
   budget: validation.data.budget || "",
   brief: validation.data.brief,
   status: "new",
   ...attachmentField,
  });
 } catch (error) {
  console.error("Project inquiry could not be saved to private Sanity.", error);
  return jsonResponse(
   {
    success: false,
    message:
     "Your inquiry could not be saved. Please try again or contact the studio.",
   },
   503,
  );
 }

 const emailSent = await notifyStudioOfInquiry(
  "project",
  rawValues,
  attachment?.file.name ?? null,
  rawValues.email,
 ).catch((error: unknown) => {
  console.error("Project inquiry notification email delivery failed.", error);
  return false;
 });

 const successMessage = content.messages.projectSuccess;
 const message = emailSent
  ? successMessage
  : `${successMessage} The inquiry was saved, but the studio email notification is not configured or could not be sent.`;

 return jsonResponse(
  { success: true, message, notificationSent: emailSent },
  201,
 );
}
