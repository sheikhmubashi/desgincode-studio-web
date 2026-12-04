"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { ContactPageContent } from "@/actions/getContactPage";
import ContactField from "@/components/contact/ContactField";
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
 tone: "info" | "error";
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

export default function ContactForms({ content }: ContactFormsProps) {
 const [activeTab, setActiveTab] = useState<"project" | "vendor">("project");
 const [projectFeedback, setProjectFeedback] = useState<Feedback | null>(null);
 const [vendorFeedback, setVendorFeedback] = useState<Feedback | null>(null);

 const projectForm = useForm<ProjectInquiryValues>({
  resolver: zodResolver(
   createProjectInquirySchema(content.projectForm.serviceOptions),
  ),
  defaultValues: {
   fullName: "",
   phone: "",
   service: "",
   location: "",
   brief: "",
  },
  mode: "onBlur",
 });

 const vendorForm = useForm<VendorInquiryValues>({
  resolver: zodResolver(
   createVendorInquirySchema(content.vendorForm.categoryOptions),
  ),
  defaultValues: {
   companyName: "",
   contactPerson: "",
   phone: "",
   email: "",
   category: "",
   completedProjects: "",
  },
  mode: "onBlur",
 });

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
    <aside className="rounded border border-[#2E2E2E]/25 p-4 sm:p-5">
     <h2 className="text-center text-lg font-semibold tracking-wide text-[#2E2E2E]">
      {content.consultation.heading}
     </h2>
     <p className="mt-2 text-center text-base text-[#2E2E2E]">
      {content.consultation.description}
     </p>
     <button
      type="button"
      disabled
      title="Booking setup will be added later"
      className="mt-3 flex min-h-11 w-full items-center justify-center bg-black px-4 py-2 text-center text-base font-medium tracking-wide text-white opacity-70"
     >
      {content.consultation.ctaLabel}
     </button>
     <p className="mt-2 text-center text-sm text-[#666]">
      Booking and payment setup will be added later.
     </p>
    </aside>

    <form
     noValidate
     onSubmit={projectForm.handleSubmit(
      () =>
       setProjectFeedback({
        message: "Fields are valid. Submissions are not enabled yet.",
        tone: "info",
       }),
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
      placeholder="e.g., 500 sq. yd., DHA"
     />
     <ContactField
      control={projectForm.control}
      trigger={projectForm.trigger}
      name="brief"
      kind="textarea"
      label={content.projectForm.briefLabel}
      description="Include your spatial brief, budget, or early ideas."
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
    <form
     noValidate
     onSubmit={vendorForm.handleSubmit(
      () =>
       setVendorFeedback({
        message: "Fields are valid. Submissions are not enabled yet.",
        tone: "info",
       }),
      () =>
       setVendorFeedback({
        message: content.messages.validationError,
        tone: "error",
       }),
     )}
     className="space-y-4"
     aria-labelledby={`${vendorTabId} vendor-inquiry-heading`}
    >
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
