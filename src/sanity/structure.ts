import type { StructureResolver } from "sanity/structure";
import {
 Armchair,
 Building2,
 ClipboardList,
 CreditCard,
 Info,
 LayoutDashboard,
 Mail,
 PanelBottom,
 Settings,
 Users,
} from "lucide-react";

import { InquiriesShortcut } from "./InquiriesShortcut";

// Singleton document types (only one document allowed)
const SINGLETONS = [
 "navigation",
 "footer",
 "aboutPage",
 "architecturePage",
 "interiorsPage",
 "peoplePage",
 "contactPage",
];

// Document types stored in the separate inquiries dataset.
export const INQUIRY_DOCUMENT_TYPES = [
 "projectInquiry",
 "vendorApplication",
 "consultationPayment",
] as const;

export const structure: StructureResolver = (S) =>
 S.list()
  .title("Content")
  .items([
   S.listItem()
    .title("Pages")
    .icon(LayoutDashboard)
    .id("pages")
    .child(
     S.list()
      .title("Pages")
      .items([
       S.listItem()
        .title("About Us")
        .icon(Info)
        .id("aboutPage")
        .child(S.document().schemaType("aboutPage").documentId("aboutPage")),

       S.listItem()
        .title("Architecture")
        .icon(Building2)
        .id("architecturePage")
        .child(
         S.document()
          .schemaType("architecturePage")
          .documentId("architecturePage"),
        ),

       S.listItem()
        .title("Interiors")
        .icon(Armchair)
        .id("interiorsPage")
        .child(
         S.document().schemaType("interiorsPage").documentId("interiorsPage"),
        ),

       S.listItem()
        .title("People")
        .icon(Users)
        .id("peoplePage")
        .child(S.document().schemaType("peoplePage").documentId("peoplePage")),

       S.listItem()
        .title("Contact Us")
        .icon(Mail)
        .id("contactPage")
        .child(S.document().schemaType("contactPage").documentId("contactPage")),
      ]),
    ),

   S.listItem()
    .title("Site Settings")
    .icon(Settings)
    .id("siteSettings")
    .child(
     S.list()
      .title("Site Settings")
      .items([
       S.listItem()
        .title("Footer")
        .icon(PanelBottom)
        .id("footer")
        .child(S.document().schemaType("footer").documentId("footer")),
      ]),
    ),

   // Navigation remains in the schema and dataset but is hidden until the site uses it.
   ...S.documentTypeListItems().filter(
    (item) => item.getId() && !SINGLETONS.includes(item.getId()!),
   ),

   // Cross-workspace shortcut: inquiries live in a different dataset.
   S.divider(),
   S.listItem()
    .title("Inquiries & Consultations")
    .icon(ClipboardList)
    .id("inquiriesWorkspace")
    .child(
     S.component({
      id: "inquiriesWorkspace",
      title: "Inquiries & Consultations",
      component: InquiriesShortcut,
     }),
    ),
  ]);

export const inquiryStructure: StructureResolver = (S) =>
 S.list()
  .title("Inquiries & Consultations")
  .items([
   S.listItem()
    .title("Project Inquiries")
    .icon(ClipboardList)
    .child(S.documentTypeList("projectInquiry").title("Project Inquiries")),
   S.listItem()
    .title("Vendor Applications")
    .icon(Building2)
    .child(
     S.documentTypeList("vendorApplication").title("Vendor Applications"),
    ),
   S.listItem()
    .title("Consultation Bookings")
    .icon(CreditCard)
    .child(
     S.documentTypeList("consultationPayment").title(
      "Consultation Bookings",
     ),
    ),
  ]);
