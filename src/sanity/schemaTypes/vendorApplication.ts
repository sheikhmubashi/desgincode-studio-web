import { defineField, defineType } from "sanity";
import { Building2 } from "lucide-react";

export const vendorApplication = defineType({
 name: "vendorApplication",
 title: "Vendor Application",
 type: "document",
 icon: Building2,
 fields: [
  defineField({ name: "companyName", title: "Company Name", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "contactPerson", title: "Contact Person", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "phone", title: "Phone / WhatsApp", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "email", title: "Email", type: "string", validation: (rule) => rule.required().email() }),
  defineField({ name: "category", title: "Category", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "completedProjects", title: "Notable Completed Projects", type: "text", rows: 4, validation: (rule) => rule.required() }),
  defineField({ name: "attachment", title: "Company Profile / Catalog", type: "file" }),
  defineField({
   name: "status",
   title: "Status",
   type: "string",
   options: {
    list: [
     { title: "New", value: "new" },
     { title: "Reviewed", value: "reviewed" },
     { title: "Approved", value: "approved" },
     { title: "Declined", value: "declined" },
    ],
   },
   initialValue: "new",
   validation: (rule) => rule.required(),
  }),
 ],
 preview: {
  select: { title: "companyName", contactPerson: "contactPerson", category: "category" },
  prepare({ title, contactPerson, category }) {
   return {
    title: title || "Vendor application",
    subtitle: [contactPerson, category].filter(Boolean).join(" · "),
   };
  },
 },
});
