import { Resend } from "resend";
import {
 createProjectInquiryPayloadSchema,
 createVendorInquiryPayloadSchema,
} from "@/components/contact/contact-form-schemas";
import { getContactPage } from "@/actions/getContactPage";
import { getInquiryWriteClient } from "@/sanity/lib/server-client";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 256 * 1024;

type FormType = "project" | "vendor";

type UploadedAttachment = {
 file: File;
 contentType: "application/pdf" | "image/jpeg";
};

function jsonResponse(
 body: { success: boolean; message: string; notificationSent?: boolean },
 status: number,
) {
 return Response.json(body, { status });
}

function hasValidOrigin(request: Request) {
 const origin = request.headers.get("origin");
 if (!origin) return true;

 const forwardedHost = request.headers.get("x-forwarded-host");
 const requestHost =
  forwardedHost?.split(",")[0]?.trim() || request.headers.get("host");
 try {
  return Boolean(requestHost) && new URL(origin).host === requestHost;
 } catch {
  return false;
 }
}

function getString(formData: FormData, key: string) {
 const value = formData.get(key);
 return typeof value === "string" ? value : "";
}

function escapeHtml(value: string) {
 return value.replace(/[&<>"']/g, (character) => {
  const entities: Record<string, string> = {
   "&": "&amp;",
   "<": "&lt;",
   ">": "&gt;",
   '"': "&quot;",
   "'": "&#39;",
  };
  return entities[character] || character;
 });
}

async function validateUpload(
 entry: FormDataEntryValue | null,
 formType: FormType,
): Promise<{ attachment: UploadedAttachment | null; error: string | null }> {
 if (entry === null) return { attachment: null, error: null };
 if (typeof entry === "string") {
  return { attachment: null, error: "The uploaded file is invalid." };
 }
 if (entry.size === 0) {
  return { attachment: null, error: "The selected file is empty." };
 }
 if (entry.size > MAX_FILE_SIZE) {
  return { attachment: null, error: "Files must be 10MB or smaller." };
 }

 const extension = entry.name.split(".").pop()?.toLowerCase();
 const allowedExtensions =
  formType === "project" ? ["pdf", "jpg", "jpeg"] : ["pdf"];
 if (!extension || !allowedExtensions.includes(extension)) {
  return {
   attachment: null,
   error:
    formType === "project"
     ? "Project files must be PDF or JPEG."
     : "Vendor profiles must be PDF files.",
  };
 }

 const contentType = extension === "pdf" ? "application/pdf" : "image/jpeg";
 if (entry.type && entry.type !== contentType) {
  return {
   attachment: null,
   error: "The selected file type does not match its extension.",
  };
 }

 const bytes = new Uint8Array(await entry.arrayBuffer());
 const isPdf = new TextDecoder().decode(bytes.subarray(0, 5)) === "%PDF-";
 const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
 if ((extension === "pdf" && !isPdf) || (extension !== "pdf" && !isJpeg)) {
  return {
   attachment: null,
   error: "The uploaded file contents are not a valid PDF or JPEG.",
  };
 }

 return { attachment: { file: entry, contentType }, error: null };
}

function createEmailContent(
 formType: FormType,
 values: Record<string, string>,
 attachment: File | null,
) {
 const title =
  formType === "project"
   ? `New project inquiry: ${values.fullName}`
   : `New vendor profile: ${values.companyName}`;
 const lines = Object.entries(values).map(([key, value]) => `${key}: ${value || "Not provided"}`);
 if (attachment) lines.push(`Attachment: ${attachment.name}`);
 return {
  subject: title.replace(/[\r\n]/g, " ").slice(0, 180),
  text: [title, "", ...lines].join("\n"),
  html: `<h1>${escapeHtml(title)}</h1><table>${Object.entries(values)
   .map(
    ([key, value]) =>
     `<tr><th align="left">${escapeHtml(key)}</th><td>${escapeHtml(value || "Not provided")}</td></tr>`,
   )
   .join("")}</table>${attachment ? `<p>Attachment saved in Sanity: ${escapeHtml(attachment.name)}</p>` : ""}`,
 };
}

async function sendNotification(
 formType: FormType,
 values: Record<string, string>,
 attachment: File | null,
 replyTo: string,
) {
 const { RESEND_API_KEY, CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL } = process.env;
 if (!RESEND_API_KEY || !CONTACT_FROM_EMAIL || !CONTACT_TO_EMAIL) {
  return false;
 }

 const resend = new Resend(RESEND_API_KEY);
 const content = createEmailContent(formType, values, attachment);
 const result = await resend.emails.send({
  from: CONTACT_FROM_EMAIL,
  to: CONTACT_TO_EMAIL,
  replyTo,
  subject: content.subject,
  text: content.text,
  html: content.html,
 });
 if (result.error) {
  console.error("Contact notification email could not be sent.", result.error);
  return false;
 }
 return true;
}

export async function POST(request: Request) {
 if (!hasValidOrigin(request)) {
  return jsonResponse(
   { success: false, message: "Invalid form submission." },
   403,
  );
 }

 const contentLength = Number(request.headers.get("content-length") || 0);
 if (contentLength > MAX_REQUEST_SIZE) {
  return jsonResponse(
   { success: false, message: "The upload is too large. Maximum file size is 10MB." },
   413,
  );
 }

 let formData: FormData;
 try {
  formData = await request.formData();
 } catch {
  return jsonResponse(
   { success: false, message: "The form data could not be read." },
   400,
  );
 }

 const formType = getString(formData, "formType");
 if (formType !== "project" && formType !== "vendor") {
  return jsonResponse(
   { success: false, message: "Choose a valid inquiry form." },
   400,
  );
 }
 if (getString(formData, "website")) {
  return jsonResponse(
   { success: false, message: "Invalid form submission." },
   400,
  );
 }

 const content = await getContactPage();
 const rawValues: Record<string, string> = {};
 if (formType === "project") {
  Object.assign(rawValues, {
   fullName: getString(formData, "fullName"),
   phone: getString(formData, "phone"),
   email: getString(formData, "email"),
   service: getString(formData, "service"),
   location: getString(formData, "location"),
   timeline: getString(formData, "timeline"),
   budget: getString(formData, "budget"),
   brief: getString(formData, "brief"),
  });
 } else {
  Object.assign(rawValues, {
   companyName: getString(formData, "companyName"),
   contactPerson: getString(formData, "contactPerson"),
   phone: getString(formData, "phone"),
   email: getString(formData, "email"),
   category: getString(formData, "category"),
   completedProjects: getString(formData, "completedProjects"),
  });
 }

 const validation =
  formType === "project"
   ? createProjectInquiryPayloadSchema({
      serviceOptions: content.projectForm.serviceOptions,
      timelineOptions: content.projectForm.timelineOptions,
      budgetOptions: content.projectForm.budgetOptions,
     }).safeParse(rawValues)
   : createVendorInquiryPayloadSchema(
      content.vendorForm.categoryOptions,
     ).safeParse(rawValues);

 if (!validation.success) {
  return jsonResponse(
   {
    success: false,
    message:
     validation.error.issues[0]?.message || content.messages.validationError,
   },
   400,
  );
 }

 const { attachment, error: uploadError } = await validateUpload(
  formData.get("upload"),
  formType,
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
    message: "Inquiry storage is not configured. Please contact the studio directly.",
   },
   503,
  );
 }

 try {
  const asset = attachment
   ? await writeClient.assets.upload(
      "file",
      Buffer.from(await attachment.file.arrayBuffer()),
      {
       filename: attachment.file.name.replace(/[\r\n"]/g, "").slice(-120),
       contentType: attachment.contentType,
      },
     )
   : null;

  if (formType === "project" && "fullName" in validation.data) {
   await writeClient.create({
    _type: "projectInquiry" as const,
    fullName: validation.data.fullName,
    phone: validation.data.phone,
    email: validation.data.email,
    service: validation.data.service,
    location: validation.data.location,
    timeline: validation.data.timeline || "",
    budget: validation.data.budget || "",
    brief: validation.data.brief,
    status: "new",
    ...(asset
     ? {
        attachment: {
         _type: "file",
         asset: { _type: "reference", _ref: asset._id },
        },
       }
     : {}),
   });
  } else if (formType === "vendor" && "companyName" in validation.data) {
   await writeClient.create({
    _type: "vendorApplication" as const,
    companyName: validation.data.companyName,
    contactPerson: validation.data.contactPerson,
    phone: validation.data.phone,
    email: validation.data.email,
    category: validation.data.category,
    completedProjects: validation.data.completedProjects,
    status: "new",
    ...(asset
     ? {
        attachment: {
         _type: "file",
         asset: { _type: "reference", _ref: asset._id },
        },
       }
     : {}),
   });
  } else {
   return jsonResponse(
    { success: false, message: "The submitted form type does not match its fields." },
    400,
   );
  }
 } catch (error) {
  console.error("Contact inquiry could not be saved to private Sanity.", error);
  return jsonResponse(
   {
    success: false,
    message: "Your inquiry could not be saved. Please try again or contact the studio.",
   },
   503,
  );
 }

 const emailSent = await sendNotification(
  formType,
  rawValues,
  attachment?.file ?? null,
  rawValues.email,
 ).catch((error: unknown) => {
  console.error("Contact notification email delivery failed.", error);
  return false;
 });

 const successMessage =
  formType === "project"
   ? content.messages.projectSuccess
   : content.messages.vendorSuccess;
 const message = emailSent
  ? successMessage
  : `${successMessage} The inquiry was saved, but the studio email notification is not configured or could not be sent.`;

 return jsonResponse(
  { success: true, message, notificationSent: emailSent },
  201,
 );
}
