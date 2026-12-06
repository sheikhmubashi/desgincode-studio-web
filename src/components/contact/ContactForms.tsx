"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { ContactPageContent } from "@/actions/getContactPage";
import ContactField from "@/components/contact/ContactField";
import ConsultationBooking from "@/components/contact/ConsultationBooking";
import {
 createProjectInquirySchema,
 createVendorInquirySchema,
 type ProjectInquiryValues,
 type VendorInquiryValues,
} from "@/components/contact/contact-form-schemas";

type ContactFormsProps = {
 content: ContactPageContent;
};

type Feedback = {
 message: string;
 tone: "success" | "error";
};

function FeedbackMessage({ feedback }: { feedback: Feedback | null }) {
 if (!feedback) return null;

 return (
  <p
   role="status"
   aria-live="polite"
   className={
    feedback.tone === "error"
     ? "text-base text-red-700"
     : "border border-[#2E2E2E]/20 bg-[#2E2E2E]/5 p-3 text-base text-[#2E2E2E]"
   }
  >
   {feedback.message}
  </p>
 );
}

type SubmissionResult = {
 success: boolean;
 message: string;
};

const PROJECT_INQUIRY_ENDPOINT = "/api/contact/project-inquiry";
const VENDOR_APPLICATION_ENDPOINT = "/api/contact/vendor-application";

async function postInquiry(
 endpoint: string,
 formData: FormData,
): Promise<SubmissionResult> {
 const response = await fetch(endpoint, {
  method: "POST",
  body: formData,
 });
 const body: unknown = await response.json();

 if (
  typeof body !== "object" ||
  body === null ||
  !("success" in body) ||
  typeof body.success !== "boolean" ||
  !("message" in body) ||
  typeof body.message !== "string"
 ) {
  throw new Error("The server returned an invalid response. Please try again.");
 }

 return { success: response.ok && body.success, message: body.message };
}

export default function ContactForms({ content }: ContactFormsProps) {
 const [activeTab, setActiveTab] = useState<"project" | "vendor">("project");
 const [projectFeedback, setProjectFeedback] = useState<Feedback | null>(null);
 const [vendorFeedback, setVendorFeedback] = useState<Feedback | null>(null);

 const projectForm = useForm<ProjectInquiryValues>({
  defaultValues: {
   fullName: "",
   phone: "",
   email: "",
   service: "",
   location: "",
   timeline: "",
   budget: "",
   brief: "",
   website: "",
  },
  resolver: zodResolver(createProjectInquirySchema({
   serviceOptions: content.projectForm.serviceOptions,
   timelineOptions: content.projectForm.timelineOptions,
   budgetOptions: content.projectForm.budgetOptions,
  })),
  mode: "onBlur",
 });

 const vendorForm = useForm<VendorInquiryValues>({
  defaultValues: {
   companyName: "",
   contactPerson: "",
   phone: "",
   email: "",
   category: "",
   completedProjects: "",
   website: "",
  },
  resolver: zodResolver(
   createVendorInquirySchema(content.vendorForm.categoryOptions),
  ),
  mode: "onBlur",
 });

 const submitProjectInquiry = async (values: ProjectInquiryValues) => {
  setProjectFeedback(null);
  const formData = new FormData();
  formData.set("fullName", values.fullName);
  formData.set("phone", values.phone);
  formData.set("email", values.email);
  formData.set("service", values.service);
  formData.set("location", values.location);
  formData.set("timeline", values.timeline);
  formData.set("budget", values.budget);
  formData.set("brief", values.brief);
  formData.set("website", values.website || "");
  const upload = values.upload?.item(0);
  if (upload) formData.set("upload", upload);

  try {
   const result = await postInquiry(PROJECT_INQUIRY_ENDPOINT, formData);
   if (!result.success) {
    setProjectFeedback({ message: result.message, tone: "error" });
    return;
   }
   setProjectFeedback({
    message: result.message || content.messages.projectSuccess,
    tone: "success",
   });
   projectForm.reset();
  } catch (error) {
   setProjectFeedback({
    message:
     error instanceof Error ? error.message : content.messages.submissionError,
    tone: "error",
   });
  }
 };

 const submitVendorInquiry = async (values: VendorInquiryValues) => {
  setVendorFeedback(null);
  const formData = new FormData();
  formData.set("companyName", values.companyName);
  formData.set("contactPerson", values.contactPerson);
  formData.set("phone", values.phone);
  formData.set("email", values.email);
  formData.set("category", values.category);
  formData.set("completedProjects", values.completedProjects);
  formData.set("website", values.website || "");
  const upload = values.upload?.item(0);
  if (upload) formData.set("upload", upload);

  try {
   const result = await postInquiry(VENDOR_APPLICATION_ENDPOINT, formData);
   if (!result.success) {
    setVendorFeedback({ message: result.message, tone: "error" });
    return;
   }
   setVendorFeedback({
    message: result.message || content.messages.vendorSuccess,
    tone: "success",
   });
   vendorForm.reset();
  } catch (error) {
   setVendorFeedback({
    message:
     error instanceof Error ? error.message : content.messages.submissionError,
    tone: "error",
   });
  }
 };

 const projectTabId = "contact-project-tab";
 const vendorTabId = "contact-vendor-tab";
 const projectPanelId = "contact-project-panel";
 const vendorPanelId = "contact-vendor-panel";
 return (
  <section aria-label="Contact forms">
   <div
    role="tablist"
    aria-label="Contact enquiry type"
    className="mb-5 flex border-b border-[#2E2E2E]/20"
   >
    <button
     id={projectTabId}
     type="button"
     role="tab"
     aria-selected={activeTab === "project"}
     aria-controls={projectPanelId}
     onClick={() => setActiveTab("project")}
     className={`-mb-px border-b-2 px-1 pb-3 pr-5 text-left text-base font-semibold tracking-wide transition-colors sm:text-lg ${
      activeTab === "project"
       ? "border-[#2E2E2E] text-[#2E2E2E]"
       : "border-transparent text-[#777] hover:text-[#2E2E2E]"
     }`}
    >
     {content.projectTabLabel}
    </button>
    <button
     id={vendorTabId}
     type="button"
     role="tab"
     aria-selected={activeTab === "vendor"}
     aria-controls={vendorPanelId}
     onClick={() => setActiveTab("vendor")}
     className={`-mb-px border-b-2 px-1 pb-3 pl-5 text-left text-base font-semibold tracking-wide transition-colors sm:text-lg ${
      activeTab === "vendor"
       ? "border-[#2E2E2E] text-[#2E2E2E]"
       : "border-transparent text-[#777] hover:text-[#2E2E2E]"
     }`}
    >
     {content.vendorTabLabel}
    </button>
   </div>

   <div
    id={projectPanelId}
    role="tabpanel"
    aria-labelledby={projectTabId}
    hidden={activeTab !== "project"}
    className="space-y-5"
   >
    <ConsultationBooking content={content.consultation} />

    <form
     noValidate
     onSubmit={projectForm.handleSubmit(
      submitProjectInquiry,
      () =>
       setProjectFeedback({
        message: content.messages.validationError,
        tone: "error",
       }),
     )}
     className="space-y-4"
     aria-labelledby={`${projectTabId} project-inquiry-heading`}
    >
     <h2 id="project-inquiry-heading" className="sr-only">
      {content.projectForm.heading}
     </h2>
     <label aria-hidden="true" className="absolute -left-[10000px] size-px overflow-hidden">
      Leave this field empty
      <input type="text" tabIndex={-1} autoComplete="off" {...projectForm.register("website")} />
     </label>
     <ContactField
      control={projectForm.control}
      trigger={projectForm.trigger}
      name="fullName"
      kind="text"
      label={content.projectForm.fullNameLabel}
      autoComplete="name"
     />
     <ContactField
      control={projectForm.control}
      trigger={projectForm.trigger}
      name="phone"
      kind="tel"
      label={content.projectForm.phoneLabel}
      autoComplete="tel"
     />
     <ContactField
      control={projectForm.control}
      trigger={projectForm.trigger}
      name="email"
      kind="email"
      label={content.projectForm.emailLabel}
      autoComplete="email"
     />
     <ContactField
      control={projectForm.control}
      trigger={projectForm.trigger}
      name="service"
      kind="select"
      label={content.projectForm.serviceLabel}
      options={content.projectForm.serviceOptions}
     />
     <ContactField
      control={projectForm.control}
      trigger={projectForm.trigger}
      name="location"
      kind="text"
      label={content.projectForm.locationLabel}
      placeholder="e.g., DHA Phase 8, 500 sq. yd. residential"
     />
     <ContactField
      control={projectForm.control}
      trigger={projectForm.trigger}
      name="timeline"
      kind="select"
      label={content.projectForm.timelineLabel}
      options={content.projectForm.timelineOptions}
      required={false}
     />
     <ContactField
      control={projectForm.control}
      trigger={projectForm.trigger}
      name="budget"
      kind="select"
      label={content.projectForm.budgetLabel}
      options={content.projectForm.budgetOptions}
      required={false}
     />
     <ContactField
      control={projectForm.control}
      trigger={projectForm.trigger}
      name="brief"
      kind="textarea"
      label={content.projectForm.briefLabel}
      description="Include your project brief, budget context, and key ideas."
     />
     <ContactField
      control={projectForm.control}
      trigger={projectForm.trigger}
      name="upload"
      kind="file"
      label={content.projectForm.uploadLabel}
      accept=".pdf,.jpg,.jpeg,application/pdf,image/jpeg"
      required={false}
     />
     <FeedbackMessage feedback={projectFeedback} />
     <button
      type="submit"
      disabled={projectForm.formState.isSubmitting}
      className="min-h-12 w-full bg-black px-4 py-3 text-base font-medium tracking-wide text-white transition-colors hover:bg-[#363737] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60 sm:text-lg"
     >
      {content.projectForm.submitLabel}
     </button>
    </form>
   </div>

   <div
    id={vendorPanelId}
    role="tabpanel"
    aria-labelledby={vendorTabId}
    hidden={activeTab !== "vendor"}
    className="space-y-4"
   >
    <h2
     id="vendor-inquiry-heading"
     className="text-lg font-medium text-[#2E2E2E]"
    >
     {content.vendorForm.heading}
    </h2>
    <p className="text-base leading-6 text-[#2E2E2E]">
     {content.vendorForm.description}
    </p>
    <form
     noValidate
     onSubmit={vendorForm.handleSubmit(
      submitVendorInquiry,
      () =>
       setVendorFeedback({
        message: content.messages.validationError,
        tone: "error",
       }),
     )}
     className="space-y-4"
     aria-labelledby={`${vendorTabId} vendor-inquiry-heading`}
    >
     <label aria-hidden="true" className="absolute -left-[10000px] size-px overflow-hidden">
      Leave this field empty
      <input type="text" tabIndex={-1} autoComplete="off" {...vendorForm.register("website")} />
     </label>
     <ContactField
      control={vendorForm.control}
      trigger={vendorForm.trigger}
      name="companyName"
      kind="text"
      label={content.vendorForm.companyNameLabel}
      autoComplete="organization"
     />
     <ContactField
      control={vendorForm.control}
      trigger={vendorForm.trigger}
      name="contactPerson"
      kind="text"
      label={content.vendorForm.contactPersonLabel}
      autoComplete="name"
     />
     <ContactField
      control={vendorForm.control}
      trigger={vendorForm.trigger}
      name="phone"
      kind="tel"
      label={content.vendorForm.phoneLabel}
      autoComplete="tel"
     />
     <ContactField
      control={vendorForm.control}
      trigger={vendorForm.trigger}
      name="email"
      kind="email"
      label={content.vendorForm.emailLabel}
      autoComplete="email"
     />
     <ContactField
      control={vendorForm.control}
      trigger={vendorForm.trigger}
      name="category"
      kind="select"
      label={content.vendorForm.categoryLabel}
      options={content.vendorForm.categoryOptions}
     />
     <ContactField
      control={vendorForm.control}
      trigger={vendorForm.trigger}
      name="upload"
      kind="file"
      label={content.vendorForm.uploadLabel}
      accept=".pdf,application/pdf"
      required={false}
     />
     <ContactField
      control={vendorForm.control}
      trigger={vendorForm.trigger}
      name="completedProjects"
      kind="textarea"
      label={content.vendorForm.projectsLabel}
      description="Share a few relevant projects and completion dates."
     />
     <FeedbackMessage feedback={vendorFeedback} />
     <button
      type="submit"
      disabled={vendorForm.formState.isSubmitting}
      className="min-h-12 w-full bg-black px-4 py-3 text-base font-medium tracking-wide text-white transition-colors hover:bg-[#363737] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60 sm:text-lg"
     >
      {content.vendorForm.submitLabel}
     </button>
    </form>
   </div>
  </section>
 );
}
