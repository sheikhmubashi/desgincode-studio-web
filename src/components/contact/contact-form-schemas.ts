import { z } from "zod";

const phoneSchema = z
 .string()
 .trim()
 .min(1, "Enter a phone or WhatsApp number.")
 .max(24, "Phone number is too long.")
 .regex(/^\+?[\d\s().-]+$/, "Use a valid phone number.")
 .refine(
  (value) => value.replace(/\D/g, "").length >= 7,
  "Enter at least 7 digits.",
 );

const projectInquiryFields = {
  fullName: z.string().trim().min(2, "Enter your full name.").max(120),
  phone: phoneSchema,
  email: z.string().trim().email("Enter a valid email address.").max(254),
  service: z
   .string()
   .min(1, "Choose a service.")
   .max(100),
  location: z.string().trim().min(2, "Enter a plot size or location.").max(180),
  timeline: z.string().max(100),
  budget: z.string().max(100),
  brief: z
   .string()
   .trim()
   .min(20, "Please add a little more detail (at least 20 characters).")
   .max(3000, "Keep the brief under 3,000 characters."),
};

const vendorInquiryFields = {
  companyName: z.string().trim().min(2, "Enter your company name.").max(160),
  contactPerson: z
   .string()
   .trim()
   .min(2, "Enter a contact person's name.")
   .max(120),
  phone: phoneSchema,
  email: z.string().trim().email("Enter a valid email address.").max(254),
  category: z.string().min(1, "Choose a vendor category.").max(120),
  completedProjects: z
   .string()
   .trim()
   .min(10, "Please list at least one completed project.")
   .max(3000, "Keep the project list under 3,000 characters."),
};

export type ProjectInquiryOptions = {
 serviceOptions: readonly string[];
 timelineOptions: readonly string[];
 budgetOptions: readonly string[];
};

function optionalListedValue(options: readonly string[], label: string) {
 return z.string().max(100).refine(
  (value) => value.length === 0 || options.includes(value),
  `Choose a listed ${label}.`,
 );
}

export function createProjectInquiryPayloadSchema(
 options: ProjectInquiryOptions,
) {
  return z.object({
   ...projectInquiryFields,
   service: projectInquiryFields.service.refine(
    (value) => options.serviceOptions.includes(value),
    "Choose a listed service.",
   ),
   timeline: optionalListedValue(options.timelineOptions, "timeline"),
   budget: optionalListedValue(options.budgetOptions, "budget range"),
  });
}

export function createVendorInquiryPayloadSchema(
  categoryOptions: readonly string[],
) {
  return z.object({
   ...vendorInquiryFields,
   category: vendorInquiryFields.category.refine(
    (value) => categoryOptions.includes(value),
    "Choose a listed category.",
   ),
  });
}

function uploadSchema(allowedExtensions: readonly string[]) {
 return z
  .custom<FileList>(
   (value): value is FileList =>
    typeof FileList !== "undefined" && value instanceof FileList,
   "Choose a valid file.",
  )
  .optional()
  .superRefine((files, context) => {
   if (!files || files.length === 0) return;
   if (files.length > 1) {
    context.addIssue({
     code: "custom",
     message: "Upload one file at a time.",
    });
    return;
   }

   const file = files.item(0);
   if (!file) return;

   if (file.size > 10 * 1024 * 1024) {
    context.addIssue({
     code: "custom",
     message: "File must be 10MB or smaller.",
    });
   }

   const extension = file.name.split(".").pop()?.toLowerCase();
   if (!extension || !allowedExtensions.includes(extension)) {
    context.addIssue({
     code: "custom",
     message: `Choose a ${allowedExtensions.join(" or ").toUpperCase()} file.`,
    });
    return;
   }

   const expectedMime = extension === "pdf" ? "application/pdf" : "image/jpeg";
   if (file.type && file.type !== expectedMime) {
    context.addIssue({
     code: "custom",
     message: "The selected file type does not match its extension.",
    });
   }
  });
}

export function createProjectInquirySchema(options: ProjectInquiryOptions) {
 return createProjectInquiryPayloadSchema(options).extend({
  website: z.string().max(0, "Invalid form submission.").optional(),
  upload: uploadSchema(["pdf", "jpg", "jpeg"]),
 });
}

export function createVendorInquirySchema(categoryOptions: readonly string[]) {
 return createVendorInquiryPayloadSchema(categoryOptions).extend({
  website: z.string().max(0, "Invalid form submission.").optional(),
  upload: uploadSchema(["pdf"]),
 });
}

export type ProjectInquiryValues = z.infer<
 ReturnType<typeof createProjectInquirySchema>
>;
export type VendorInquiryValues = z.infer<
 ReturnType<typeof createVendorInquirySchema>
>;
