import { getContactPage } from "@/actions/getContactPage";
import { createVendorInquiryPayloadSchema } from "@/components/contact/contact-form-schemas";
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
 allowedExtensions: ["pdf"],
 invalidTypeMessage: "Vendor profiles must be PDF files.",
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
  console.error(
   "Vendor application form configuration could not be loaded.",
   error,
  );
  return jsonResponse(
   { success: false, message: "The inquiry form is temporarily unavailable." },
   503,
  );
 }

 const rawValues: Record<string, string> = {
  companyName: getString(formData, "companyName"),
  contactPerson: getString(formData, "contactPerson"),
  phone: getString(formData, "phone"),
  email: getString(formData, "email"),
  category: getString(formData, "category"),
  completedProjects: getString(formData, "completedProjects"),
 };

 const validation = createVendorInquiryPayloadSchema(
  content.vendorForm.categoryOptions,
 ).safeParse(rawValues);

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
   _type: "vendorApplication",
   companyName: validation.data.companyName,
   contactPerson: validation.data.contactPerson,
   phone: validation.data.phone,
   email: validation.data.email,
   category: validation.data.category,
   completedProjects: validation.data.completedProjects,
   status: "new",
   ...attachmentField,
  });
 } catch (error) {
  console.error(
   "Vendor application could not be saved to private Sanity.",
   error,
  );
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
  "vendor",
  rawValues,
  attachment?.file.name ?? null,
  rawValues.email,
 ).catch((error: unknown) => {
  console.error(
   "Vendor application notification email delivery failed.",
   error,
  );
  return false;
 });

 const successMessage = content.messages.vendorSuccess;
 const message = emailSent
  ? successMessage
  : `${successMessage} The inquiry was saved, but the studio email notification is not configured or could not be sent.`;

 return jsonResponse(
  { success: true, message, notificationSent: emailSent },
  201,
 );
}
