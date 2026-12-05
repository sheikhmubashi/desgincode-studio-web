import { defineField, defineType } from "sanity";
import { ContactRound } from "lucide-react";

const serviceOptions = [
 "Architecture",
 "Interior Design",
 "Design Consultancy",
 "Project Management",
 "Turnkey Construction",
];

const timelineOptions = [
 "Within 1–3 months",
 "3–6 months",
 "6–12 months",
 "More than 12 months",
 "Not sure yet",
];

const budgetOptions = [
 "Under PKR 5 million",
 "PKR 5–10 million",
 "PKR 10–25 million",
 "Over PKR 25 million",
 "Prefer to discuss",
];

const vendorCategoryOptions = [
 "Civil & Structure",
 "MEP / HVAC",
 "Woodwork & Joinery",
 "Stone, Tiles & Finishes",
 "Lighting & Automation",
 "Furniture & Soft Furnishings",
];

export const contactPage = defineType({
 name: "contactPage",
 title: "Contact Us Page",
 type: "document",
 icon: ContactRound,
 groups: [
  { name: "page", title: "Page Content", default: true },
  { name: "studio", title: "Studio Details" },
  { name: "consultation", title: "Consultation" },
  { name: "forms", title: "Form Content" },
  { name: "messages", title: "Form Messages" },
 ],
 fields: [
  defineField({
   name: "pageTitle",
   title: "Page Heading",
   type: "string",
   group: "page",
   initialValue: "Contact Us",
  }),
  defineField({
   name: "intro",
   title: "Intro Copy",
   type: "text",
   group: "page",
   rows: 2,
  }),
  defineField({
   name: "bannerImage",
   title: "Legacy Banner Image",
   type: "image",
   group: "page",
   hidden: true,
   options: { hotspot: true },
   fields: [defineField({ name: "alt", title: "Alt Text", type: "string" })],
   description: "Preserved for existing content; not shown on the contact layout.",
  }),
  defineField({
   name: "address",
   title: "Clifton Studio Address",
   type: "text",
   group: "studio",
   rows: 3,
   initialValue:
    "Suite No. 10, 2nd Floor, Mansoor Tower, G5/5, Main Clifton Road, Block 8, Clifton, Karachi 75600",
  }),
  defineField({
   name: "email",
   title: "Studio Email",
   type: "string",
   group: "studio",
   initialValue: "info@desgincodestudio.com",
  }),
  defineField({
   name: "phone",
   title: "Studio Phone / WhatsApp",
   type: "string",
   group: "studio",
   initialValue: "+92 21 3585 1234",
  }),
  defineField({
   name: "mapEmbedUrl",
   title: "Map Embed URL",
   type: "url",
   group: "studio",
   initialValue:
    "https://maps.google.com/maps?q=Suite%20No.%2010%2C%202nd%20Floor%2C%20Mansoor%20Tower%2C%20Clifton%2C%20Karachi%2075600&t=&z=16&ie=UTF8&iwloc=&output=embed",
   description: "Use a Google Maps embed URL pinned to the studio address.",
  }),
  defineField({
   name: "mapLinkUrl",
   title: "Open Map Link",
   type: "url",
   group: "studio",
   initialValue:
    "https://maps.google.com/?q=Suite+No.+10,+2nd+Floor,+Mansoor+Tower,+Clifton,+Karachi+75600",
  }),
  defineField({
   name: "mapPinLabel",
   title: "Map Pin Label",
   type: "string",
   group: "studio",
   initialValue: "DC Studio",
  }),
  defineField({
   name: "projectTabLabel",
   title: "Project Inquiry Tab Label",
   type: "string",
   group: "forms",
   initialValue: "START A PROJECT",
  }),
  defineField({
   name: "vendorTabLabel",
   title: "Vendor Inquiry Tab Label",
   type: "string",
   group: "forms",
   initialValue: "VENDORS & SUPPLIERS",
  }),
  defineField({
   name: "consultation",
   title: "Initial Design Consultation",
   type: "object",
   group: "consultation",
   fields: [
    defineField({
     name: "heading",
     title: "Heading",
     type: "string",
     initialValue: "INITIAL DESIGN CONSULTATION",
    }),
    defineField({
     name: "description",
     title: "Session Details",
     type: "text",
     rows: 4,
     initialValue:
      "A focused 45-minute session, in person at our DHA Phase 8 studio or online, to review your site, spatial brief, budget range, and project feasibility.",
    }),
    defineField({
     name: "feeAmount",
     title: "Fee (PKR)",
     type: "number",
     initialValue: 15000,
     validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
     name: "durationMinutes",
     title: "Session Duration (minutes)",
     type: "number",
     initialValue: 45,
     validation: (rule) => rule.required().integer().min(1),
    }),
    defineField({
     name: "creditTerms",
     title: "Fee Credit Terms",
     type: "text",
     rows: 2,
     initialValue:
      "The consultation fee will be credited toward your design fee if you proceed with a full commission.",
    }),
    defineField({
     name: "ctaLabel",
     title: "Button Label",
     type: "string",
     initialValue: "BOOK CONSULTATION",
    }),
    defineField({
     name: "bookingUrl",
     title: "Booking URL",
     type: "url",
     initialValue:
      "https://cal.com/hammad-shaikh-9xkzaa/initial-design-consultation",
     description: "Cal.com booking link for the initial design consultation.",
    }),
   ],
  }),
  defineField({
   name: "projectForm",
   title: "Start a Project Form",
   type: "object",
   group: "forms",
   fields: [
    defineField({ name: "heading", title: "Form Heading", type: "string", initialValue: "Project Inquiry" }),
    defineField({ name: "fullNameLabel", title: "Full Name Label", type: "string", initialValue: "Full Name" }),
    defineField({ name: "phoneLabel", title: "Phone Label", type: "string", initialValue: "WhatsApp / Phone Number" }),
    defineField({ name: "emailLabel", title: "Email Label", type: "string", initialValue: "Email Address" }),
    defineField({ name: "serviceLabel", title: "Service Label", type: "string", initialValue: "Service" }),
    defineField({ name: "locationLabel", title: "Plot Size / Location Label", type: "string", initialValue: "Plot Size / Location" }),
    defineField({ name: "timelineLabel", title: "Timeline Label", type: "string", initialValue: "Estimated Timeline (optional)" }),
    defineField({ name: "budgetLabel", title: "Budget Label", type: "string", initialValue: "Budget Range (optional)" }),
    defineField({ name: "briefLabel", title: "Brief Label", type: "string", initialValue: "Brief Description" }),
    defineField({ name: "uploadLabel", title: "File Upload Label", type: "string", initialValue: "Upload File (PDF or JPEG, max 10MB)" }),
    defineField({ name: "submitLabel", title: "Submit Button Label", type: "string", initialValue: "SUBMIT INQUIRY" }),
    defineField({
     name: "serviceOptions",
     title: "Service Options",
     type: "array",
     of: [{ type: "string" }],
     initialValue: serviceOptions,
    }),
    defineField({
     name: "timelineOptions",
     title: "Timeline Options",
     type: "array",
     of: [{ type: "string" }],
     initialValue: timelineOptions,
    }),
    defineField({
     name: "budgetOptions",
     title: "Budget Options",
     type: "array",
     of: [{ type: "string" }],
     initialValue: budgetOptions,
    }),
   ],
  }),
  defineField({
   name: "vendorForm",
   title: "Vendors & Suppliers Form",
   type: "object",
   group: "forms",
   fields: [
    defineField({ name: "heading", title: "Form Heading", type: "string", initialValue: "Collaborate With Design Code Studio" }),
    defineField({
     name: "description",
     title: "Intro Copy",
     type: "text",
     rows: 3,
     initialValue:
      "We welcome material suppliers, MEP consultants, and specialist contractors to share their profiles for upcoming projects.",
    }),
    defineField({ name: "companyNameLabel", title: "Company Name Label", type: "string", initialValue: "Company Name" }),
    defineField({ name: "contactPersonLabel", title: "Contact Person Label", type: "string", initialValue: "Contact Person" }),
    defineField({ name: "phoneLabel", title: "Phone Label", type: "string", initialValue: "Phone / WhatsApp" }),
    defineField({ name: "emailLabel", title: "Email Label", type: "string", initialValue: "Email Address" }),
    defineField({ name: "categoryLabel", title: "Category Label", type: "string", initialValue: "Vendor Category" }),
    defineField({ name: "uploadLabel", title: "File Upload Label", type: "string", initialValue: "Company Profile / Catalog (PDF, max 10MB)" }),
    defineField({ name: "projectsLabel", title: "Completed Projects Label", type: "string", initialValue: "Notable Completed Projects" }),
    defineField({ name: "submitLabel", title: "Submit Button Label", type: "string", initialValue: "SUBMIT VENDOR PROFILE" }),
    defineField({
     name: "categoryOptions",
     title: "Vendor Category Options",
     type: "array",
     of: [{ type: "string" }],
     initialValue: vendorCategoryOptions,
    }),
   ],
  }),
  defineField({
   name: "messages",
   title: "Form Feedback Messages",
   type: "object",
   group: "messages",
   fields: [
    defineField({
     name: "projectSuccess",
     title: "Project Success",
     type: "string",
     initialValue: "Your inquiry has been sent. We will be in touch soon.",
    }),
    defineField({
     name: "vendorSuccess",
     title: "Vendor Success",
     type: "string",
     initialValue: "Your vendor profile has been sent. Thank you.",
    }),
    defineField({
     name: "validationError",
     title: "Validation Error",
     type: "string",
     initialValue: "Please review the highlighted fields and try again.",
    }),
    defineField({
     name: "submissionError",
     title: "Submission Error",
     type: "string",
     initialValue:
      "We could not submit your form. Please try again or contact the studio directly.",
    }),
   ],
  }),
 ],
 preview: {
  prepare: () => ({ title: "Contact Us" }),
 },
});
