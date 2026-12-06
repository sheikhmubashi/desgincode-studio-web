import "server-only";

export const MAX_FILE_SIZE = 10 * 1024 * 1024;
export const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 256 * 1024;

export type InquiryResponse = {
 success: boolean;
 message: string;
 notificationSent?: boolean;
};

export type UploadedAttachment = {
 file: File;
 contentType: "application/pdf" | "image/jpeg";
};

export type UploadRules = {
 allowedExtensions: readonly string[];
 invalidTypeMessage: string;
};

export function jsonResponse(body: InquiryResponse, status: number) {
 return Response.json(body, { status });
}

export function hasValidOrigin(request: Request) {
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

export function getString(formData: FormData, key: string) {
 const value = formData.get(key);
 return typeof value === "string" ? value : "";
}

export function isBotSubmission(formData: FormData) {
 return Boolean(getString(formData, "website"));
}

export async function readInquiryFormData(
 request: Request,
): Promise<FormData | Response> {
 const contentLength = Number(request.headers.get("content-length") || 0);
 if (contentLength > MAX_REQUEST_SIZE) {
  return jsonResponse(
   {
    success: false,
    message: "The upload is too large. Maximum file size is 10MB.",
   },
   413,
  );
 }

 try {
  return await request.formData();
 } catch {
  return jsonResponse(
   { success: false, message: "The form data could not be read." },
   400,
  );
 }
}

export async function validateUpload(
 entry: FormDataEntryValue | null,
 rules: UploadRules,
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
 if (!extension || !rules.allowedExtensions.includes(extension)) {
  return { attachment: null, error: rules.invalidTypeMessage };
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
