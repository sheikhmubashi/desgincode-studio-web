"use client";

/**
 * This configuration is used to for the Sanity Studio that’s mounted on the `\src\app\admin\[[...tool]]\page.tsx` route
 */

import { visionTool } from "@sanity/vision";
import { ClipboardList, LayoutDashboard } from "lucide-react";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";

// Go to https://www.sanity.io/docs/api-versioning to learn how API versioning works
import {
 apiVersion,
 dataset,
 inquiriesDataset,
 projectId,
} from "./src/sanity/env";
import { schema } from "./src/sanity/schemaTypes";
import {
 INQUIRY_DOCUMENT_TYPES,
 inquiryStructure,
 structure,
} from "./src/sanity/structure";

const inquiryTypeNames = new Set<string>(INQUIRY_DOCUMENT_TYPES);

const contentSchema = {
 types: schema.types.filter((type) => !inquiryTypeNames.has(type.name)),
};

const inquirySchema = {
 types: schema.types.filter((type) => inquiryTypeNames.has(type.name)),
};

// Website content lives in the main dataset. Inquiry and payment records live in a
// separate dataset, so they need their own workspace to be visible in the Studio.
const contentWorkspace = {
 name: "content",
 title: "Website Content",
 subtitle: "Pages, navigation, and site settings",
 basePath: "/admin/content",
 icon: LayoutDashboard,
 projectId,
 dataset,
 schema: contentSchema,
 plugins: [
  structureTool({ structure }),
  // Vision is for querying with GROQ from inside the Studio
  // https://www.sanity.io/docs/the-vision-plugin
  visionTool({ defaultApiVersion: apiVersion }),
 ],
};

const inquiryWorkspace = {
 name: "inquiries",
 title: "Inquiries & Consultations",
 subtitle: "Project inquiries, vendor applications, and bookings",
 basePath: "/admin/inquiries",
 icon: ClipboardList,
 projectId,
 dataset: inquiriesDataset,
 schema: inquirySchema,
 plugins: [
  structureTool({ structure: inquiryStructure }),
  visionTool({ defaultApiVersion: apiVersion }),
 ],
};

export default defineConfig(
 inquiriesDataset ? [contentWorkspace, inquiryWorkspace] : [contentWorkspace],
);
