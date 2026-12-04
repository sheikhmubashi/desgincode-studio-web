import { defineField, defineType } from "sanity";
import { ContactRound } from "lucide-react";

const serviceOptions = [
 "Architecture",
 "Interiors",
 "Design Consultancy",
 "Project Management",
 "Turnkey Construction",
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
     title: "Fee and Session Details",
     type: "string",
     initialValue: "PKR 15,000 • 45 MIN STUDIO / ONLINE SESSION",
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
     description: "Optional booking link; falls back to the studio email.",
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
    defineField({ name: "serviceLabel", title: "Service Label", type: "string", initialValue: "Service" }),
    defineField({ name: "locationLabel", title: "Plot Size / Location Label", type: "string", initialValue: "Plot Size / Location" }),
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
   ],
  }),
  defineField({
   name: "vendorForm",
   title: "Vendors & Suppliers Form",
   type: "object",
   group: "forms",
   fields: [
    defineField({ name: "heading", title: "Form Heading", type: "string", initialValue: "Vendor Pre-Qualification" }),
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
     name: "validationError",
     title: "Validation Error",
     type: "string",
     initialValue: "Please review the highlighted fields and try again.",
    }),
   ],
  }),
 ],
 preview: {
  prepare: () => ({ title: "Contact Us" }),
 },
});
