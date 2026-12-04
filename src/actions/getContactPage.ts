import { sanityFetch } from "@/sanity/lib/live";
import { defineQuery } from "next-sanity";

const CONTACT_PAGE_QUERY = defineQuery(`
  *[_type == "contactPage" && _id == "contactPage"][0] {
    pageTitle,
    intro,
    address,
    email,
    phone,
    mapEmbedUrl,
    mapLinkUrl,
    mapPinLabel,
    projectTabLabel,
    vendorTabLabel,
    consultation {
      heading,
      description,
      ctaLabel,
      bookingUrl
    },
    projectForm {
      heading,
      fullNameLabel,
      phoneLabel,
      serviceLabel,
      locationLabel,
      briefLabel,
      uploadLabel,
      submitLabel,
      serviceOptions
    },
    vendorForm {
      heading,
      companyNameLabel,
      contactPersonLabel,
      phoneLabel,
      emailLabel,
      categoryLabel,
      uploadLabel,
      projectsLabel,
      submitLabel,
      categoryOptions
    },
    messages {
      validationError,
    }
  }
`);

type ContactPageRecord = {
 pageTitle?: string | null;
 intro?: string | null;
 address?: string | null;
 email?: string | null;
 phone?: string | null;
 mapEmbedUrl?: string | null;
 mapLinkUrl?: string | null;
 mapPinLabel?: string | null;
 projectTabLabel?: string | null;
 vendorTabLabel?: string | null;
 consultation?: {
  heading?: string | null;
  description?: string | null;
  ctaLabel?: string | null;
  bookingUrl?: string | null;
 } | null;
 projectForm?: {
  heading?: string | null;
  fullNameLabel?: string | null;
  phoneLabel?: string | null;
  serviceLabel?: string | null;
  locationLabel?: string | null;
  briefLabel?: string | null;
  uploadLabel?: string | null;
  submitLabel?: string | null;
  serviceOptions?: string[] | null;
 } | null;
 vendorForm?: {
  heading?: string | null;
  companyNameLabel?: string | null;
  contactPersonLabel?: string | null;
  phoneLabel?: string | null;
  emailLabel?: string | null;
  categoryLabel?: string | null;
  uploadLabel?: string | null;
  projectsLabel?: string | null;
  submitLabel?: string | null;
  categoryOptions?: string[] | null;
 } | null;
 messages?: {
  validationError?: string | null;
 } | null;
} | null;

export type ContactPageContent = {
 pageTitle: string;
 intro: string;
 address: string;
 email: string;
 phone: string;
 mapEmbedUrl: string;
 mapLinkUrl: string;
 mapPinLabel: string;
 projectTabLabel: string;
 vendorTabLabel: string;
 consultation: {
  heading: string;
  description: string;
  ctaLabel: string;
  bookingUrl: string | null;
 };
 projectForm: {
  heading: string;
  fullNameLabel: string;
  phoneLabel: string;
  serviceLabel: string;
  locationLabel: string;
  briefLabel: string;
  uploadLabel: string;
  submitLabel: string;
  serviceOptions: string[];
 };
 vendorForm: {
  heading: string;
  companyNameLabel: string;
  contactPersonLabel: string;
  phoneLabel: string;
  emailLabel: string;
  categoryLabel: string;
  uploadLabel: string;
  projectsLabel: string;
  submitLabel: string;
  categoryOptions: string[];
 };
 messages: {
  validationError: string;
 };
};

const DEFAULT_CONTENT: ContactPageContent = {
 pageTitle: "Contact Us",
 intro: "Tell us about your project or vendor partnership.",
 address:
  "Suite No. 10, 2nd Floor, Mansoor Tower, G5/5, Main Clifton Road, Block 8, Clifton, Karachi 75600",
 email: "info@desgincodestudio.com",
 phone: "+92 21 3585 1234",
 mapEmbedUrl:
  "https://maps.google.com/maps?q=Suite%20No.%2010%2C%202nd%20Floor%2C%20Mansoor%20Tower%2C%20Clifton%2C%20Karachi%2075600&t=&z=16&ie=UTF8&iwloc=&output=embed",
 mapLinkUrl:
  "https://maps.google.com/?q=Suite+No.+10,+2nd+Floor,+Mansoor+Tower,+Clifton,+Karachi+75600",
 mapPinLabel: "DC Studio",
 projectTabLabel: "START A PROJECT",
 vendorTabLabel: "VENDORS & SUPPLIERS",
 consultation: {
  heading: "INITIAL DESIGN CONSULTATION",
  description: "PKR 15,000 • 45 MIN STUDIO / ONLINE SESSION",
  ctaLabel: "BOOK CONSULTATION",
  bookingUrl: null,
 },
 projectForm: {
  heading: "Project Inquiry",
  fullNameLabel: "Full Name",
  phoneLabel: "WhatsApp / Phone Number",
  serviceLabel: "Service",
  locationLabel: "Plot Size / Location",
  briefLabel: "Brief Description",
  uploadLabel: "Upload File (PDF or JPEG, max 10MB)",
  submitLabel: "SUBMIT INQUIRY",
  serviceOptions: [
   "Architecture",
   "Interiors",
   "Design Consultancy",
   "Project Management",
   "Turnkey Construction",
  ],
 },
 vendorForm: {
  heading: "Vendor Pre-Qualification",
  companyNameLabel: "Company Name",
  contactPersonLabel: "Contact Person",
  phoneLabel: "Phone / WhatsApp",
  emailLabel: "Email Address",
  categoryLabel: "Vendor Category",
  uploadLabel: "Company Profile / Catalog (PDF, max 10MB)",
  projectsLabel: "Notable Completed Projects",
  submitLabel: "SUBMIT VENDOR PROFILE",
  categoryOptions: [
   "Civil & Structure",
   "MEP / HVAC",
   "Woodwork & Joinery",
   "Stone, Tiles & Finishes",
   "Lighting & Automation",
   "Furniture & Soft Furnishings",
  ],
 },
 messages: {
  validationError: "Please review the highlighted fields and try again.",
 },
};

function text(value: string | null | undefined, fallback: string) {
 return value?.trim() || fallback;
}

function options(value: string[] | null | undefined, fallback: string[]) {
 const usableOptions = value?.map((option) => option.trim()).filter(Boolean);
 return usableOptions?.length ? usableOptions : fallback;
}

export async function getContactPage(): Promise<ContactPageContent> {
 const { data } = await sanityFetch({ query: CONTACT_PAGE_QUERY });
 const record = data as ContactPageRecord;
 const consultation = record?.consultation;
 const projectForm = record?.projectForm;
 const vendorForm = record?.vendorForm;
 const messages = record?.messages;
 const hasLegacyAddress = record?.address?.includes("Annexe 198") ?? false;
 const hasLegacyMap = record?.mapEmbedUrl?.includes("Annexe%20198") ?? false;
 const hasLegacyMapLink = record?.mapLinkUrl?.includes("Annexe+198") ?? false;

 return {
  pageTitle: text(record?.pageTitle, DEFAULT_CONTENT.pageTitle),
  intro: text(record?.intro, DEFAULT_CONTENT.intro),
  address: hasLegacyAddress
   ? DEFAULT_CONTENT.address
   : text(record?.address, DEFAULT_CONTENT.address),
  email: text(record?.email, DEFAULT_CONTENT.email),
  phone: text(record?.phone, DEFAULT_CONTENT.phone),
  mapEmbedUrl: hasLegacyMap
   ? DEFAULT_CONTENT.mapEmbedUrl
   : text(record?.mapEmbedUrl, DEFAULT_CONTENT.mapEmbedUrl),
  mapLinkUrl: hasLegacyMapLink
   ? DEFAULT_CONTENT.mapLinkUrl
   : text(record?.mapLinkUrl, DEFAULT_CONTENT.mapLinkUrl),
  mapPinLabel: text(record?.mapPinLabel, DEFAULT_CONTENT.mapPinLabel),
  projectTabLabel: text(record?.projectTabLabel, DEFAULT_CONTENT.projectTabLabel),
  vendorTabLabel: text(record?.vendorTabLabel, DEFAULT_CONTENT.vendorTabLabel),
  consultation: {
   heading: text(consultation?.heading, DEFAULT_CONTENT.consultation.heading),
   description: text(
    consultation?.description,
    DEFAULT_CONTENT.consultation.description,
   ),
   ctaLabel: text(consultation?.ctaLabel, DEFAULT_CONTENT.consultation.ctaLabel),
   bookingUrl: consultation?.bookingUrl?.trim() || null,
  },
  projectForm: {
   heading: text(projectForm?.heading, DEFAULT_CONTENT.projectForm.heading),
   fullNameLabel: text(
    projectForm?.fullNameLabel,
    DEFAULT_CONTENT.projectForm.fullNameLabel,
   ),
   phoneLabel: text(projectForm?.phoneLabel, DEFAULT_CONTENT.projectForm.phoneLabel),
   serviceLabel: text(
    projectForm?.serviceLabel,
    DEFAULT_CONTENT.projectForm.serviceLabel,
   ),
   locationLabel: text(
    projectForm?.locationLabel,
    DEFAULT_CONTENT.projectForm.locationLabel,
   ),
   briefLabel: text(projectForm?.briefLabel, DEFAULT_CONTENT.projectForm.briefLabel),
   uploadLabel: text(
    projectForm?.uploadLabel,
    DEFAULT_CONTENT.projectForm.uploadLabel,
   ),
   submitLabel: text(
    projectForm?.submitLabel,
    DEFAULT_CONTENT.projectForm.submitLabel,
   ),
   serviceOptions: options(
    projectForm?.serviceOptions,
    DEFAULT_CONTENT.projectForm.serviceOptions,
   ),
  },
  vendorForm: {
   heading: text(vendorForm?.heading, DEFAULT_CONTENT.vendorForm.heading),
   companyNameLabel: text(
    vendorForm?.companyNameLabel,
    DEFAULT_CONTENT.vendorForm.companyNameLabel,
   ),
   contactPersonLabel: text(
    vendorForm?.contactPersonLabel,
    DEFAULT_CONTENT.vendorForm.contactPersonLabel,
   ),
   phoneLabel: text(vendorForm?.phoneLabel, DEFAULT_CONTENT.vendorForm.phoneLabel),
   emailLabel: text(vendorForm?.emailLabel, DEFAULT_CONTENT.vendorForm.emailLabel),
   categoryLabel: text(
    vendorForm?.categoryLabel,
    DEFAULT_CONTENT.vendorForm.categoryLabel,
   ),
   uploadLabel: text(
    vendorForm?.uploadLabel,
    DEFAULT_CONTENT.vendorForm.uploadLabel,
   ),
   projectsLabel: text(
    vendorForm?.projectsLabel,
    DEFAULT_CONTENT.vendorForm.projectsLabel,
   ),
   submitLabel: text(
    vendorForm?.submitLabel,
    DEFAULT_CONTENT.vendorForm.submitLabel,
   ),
   categoryOptions: options(
    vendorForm?.categoryOptions,
    DEFAULT_CONTENT.vendorForm.categoryOptions,
   ),
  },
  messages: {
   validationError: text(
    messages?.validationError,
    DEFAULT_CONTENT.messages.validationError,
   ),
  },
 };
}
