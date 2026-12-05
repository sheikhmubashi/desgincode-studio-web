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
      feeAmount,
      durationMinutes,
      creditTerms,
      ctaLabel,
      bookingUrl
    },
    projectForm {
      heading,
      fullNameLabel,
      phoneLabel,
      emailLabel,
      serviceLabel,
      locationLabel,
      timelineLabel,
      budgetLabel,
      briefLabel,
      uploadLabel,
      submitLabel,
      serviceOptions,
      timelineOptions,
      budgetOptions
    },
    vendorForm {
      heading,
      description,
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
      projectSuccess,
      vendorSuccess,
      validationError,
      submissionError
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
  feeAmount?: number | null;
  durationMinutes?: number | null;
  creditTerms?: string | null;
  ctaLabel?: string | null;
  bookingUrl?: string | null;
 } | null;
 projectForm?: {
  heading?: string | null;
  fullNameLabel?: string | null;
  phoneLabel?: string | null;
  emailLabel?: string | null;
  serviceLabel?: string | null;
  locationLabel?: string | null;
  timelineLabel?: string | null;
  budgetLabel?: string | null;
  briefLabel?: string | null;
  uploadLabel?: string | null;
  submitLabel?: string | null;
  serviceOptions?: string[] | null;
  timelineOptions?: string[] | null;
  budgetOptions?: string[] | null;
 } | null;
 vendorForm?: {
  heading?: string | null;
  description?: string | null;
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
  projectSuccess?: string | null;
  vendorSuccess?: string | null;
  validationError?: string | null;
  submissionError?: string | null;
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
  feeAmount: number;
  durationMinutes: number;
  creditTerms: string;
  ctaLabel: string;
  bookingUrl: string | null;
 };
 projectForm: {
  heading: string;
  fullNameLabel: string;
  phoneLabel: string;
  emailLabel: string;
  serviceLabel: string;
  locationLabel: string;
  timelineLabel: string;
  budgetLabel: string;
  briefLabel: string;
  uploadLabel: string;
  submitLabel: string;
  serviceOptions: string[];
  timelineOptions: string[];
  budgetOptions: string[];
 };
 vendorForm: {
  heading: string;
  description: string;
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
  projectSuccess: string;
  vendorSuccess: string;
  validationError: string;
  submissionError: string;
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
  description:
   "A focused 45-minute session, in person at our DHA Phase 8 studio or online, to review your site, spatial brief, budget range, and project feasibility.",
  feeAmount: 15000,
  durationMinutes: 45,
  creditTerms:
   "The consultation fee will be credited toward your design fee if you proceed with a full commission.",
  ctaLabel: "BOOK CONSULTATION",
  bookingUrl:
   "https://cal.com/hammad-shaikh-9xkzaa/initial-design-consultation",
 },
 projectForm: {
  heading: "Project Inquiry",
  fullNameLabel: "Full Name",
  phoneLabel: "WhatsApp / Phone Number",
  emailLabel: "Email Address",
  serviceLabel: "Service",
  locationLabel: "Plot Size / Location",
  timelineLabel: "Estimated Timeline (optional)",
  budgetLabel: "Budget Range (optional)",
  briefLabel: "Brief Description",
  uploadLabel: "Upload File (PDF or JPEG, max 10MB)",
  submitLabel: "SUBMIT INQUIRY",
  serviceOptions: [
   "Architecture",
   "Interior Design",
   "Design Consultancy",
   "Project Management",
   "Turnkey Construction",
  ],
  timelineOptions: [
   "Within 1–3 months",
   "3–6 months",
   "6–12 months",
   "More than 12 months",
   "Not sure yet",
  ],
  budgetOptions: [
   "Under PKR 5 million",
   "PKR 5–10 million",
   "PKR 10–25 million",
   "Over PKR 25 million",
   "Prefer to discuss",
  ],
 },
 vendorForm: {
  heading: "Collaborate With Design Code Studio",
  description:
   "We welcome material suppliers, MEP consultants, and specialist contractors to share their profiles for upcoming projects.",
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
  projectSuccess: "Your inquiry has been received. We will be in touch soon.",
  vendorSuccess: "Your vendor profile has been received. Thank you.",
  validationError: "Please review the highlighted fields and try again.",
  submissionError:
   "We could not submit your form. Please try again or contact the studio directly.",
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
   feeAmount:
    typeof consultation?.feeAmount === "number" &&
    Number.isFinite(consultation.feeAmount) &&
    consultation.feeAmount > 0
     ? consultation.feeAmount
     : DEFAULT_CONTENT.consultation.feeAmount,
   durationMinutes:
    typeof consultation?.durationMinutes === "number" &&
    Number.isInteger(consultation.durationMinutes) &&
    consultation.durationMinutes > 0
     ? consultation.durationMinutes
     : DEFAULT_CONTENT.consultation.durationMinutes,
   creditTerms: text(
    consultation?.creditTerms,
    DEFAULT_CONTENT.consultation.creditTerms,
   ),
   ctaLabel: text(consultation?.ctaLabel, DEFAULT_CONTENT.consultation.ctaLabel),
   bookingUrl:
    consultation?.bookingUrl?.trim() ||
    DEFAULT_CONTENT.consultation.bookingUrl,
  },
  projectForm: {
   heading: text(projectForm?.heading, DEFAULT_CONTENT.projectForm.heading),
   fullNameLabel: text(
    projectForm?.fullNameLabel,
    DEFAULT_CONTENT.projectForm.fullNameLabel,
   ),
   phoneLabel: text(projectForm?.phoneLabel, DEFAULT_CONTENT.projectForm.phoneLabel),
   emailLabel: text(projectForm?.emailLabel, DEFAULT_CONTENT.projectForm.emailLabel),
   serviceLabel: text(
    projectForm?.serviceLabel,
    DEFAULT_CONTENT.projectForm.serviceLabel,
   ),
   locationLabel: text(
    projectForm?.locationLabel,
    DEFAULT_CONTENT.projectForm.locationLabel,
   ),
   timelineLabel: text(
    projectForm?.timelineLabel,
    DEFAULT_CONTENT.projectForm.timelineLabel,
   ),
   budgetLabel: text(
    projectForm?.budgetLabel,
    DEFAULT_CONTENT.projectForm.budgetLabel,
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
   timelineOptions: options(
    projectForm?.timelineOptions,
    DEFAULT_CONTENT.projectForm.timelineOptions,
   ),
   budgetOptions: options(
    projectForm?.budgetOptions,
    DEFAULT_CONTENT.projectForm.budgetOptions,
   ),
  },
  vendorForm: {
   heading: text(vendorForm?.heading, DEFAULT_CONTENT.vendorForm.heading),
   description: text(
    vendorForm?.description,
    DEFAULT_CONTENT.vendorForm.description,
   ),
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
   projectSuccess: text(
    messages?.projectSuccess,
    DEFAULT_CONTENT.messages.projectSuccess,
   ),
   vendorSuccess: text(
    messages?.vendorSuccess,
    DEFAULT_CONTENT.messages.vendorSuccess,
   ),
   validationError: text(
    messages?.validationError,
    DEFAULT_CONTENT.messages.validationError,
   ),
   submissionError: text(
    messages?.submissionError,
    DEFAULT_CONTENT.messages.submissionError,
   ),
  },
 };
}
