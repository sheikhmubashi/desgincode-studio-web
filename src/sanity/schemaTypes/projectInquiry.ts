import { defineField, defineType } from "sanity";
import { ClipboardList } from "lucide-react";

export const projectInquiry = defineType({
 name: "projectInquiry",
 title: "Project Inquiry",
 type: "document",
 icon: ClipboardList,
 fields: [
  defineField({ name: "fullName", title: "Full Name", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "phone", title: "Phone / WhatsApp", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "email", title: "Email", type: "string", validation: (rule) => rule.required().email() }),
  defineField({ name: "service", title: "Service", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "location", title: "Project Location & Scale", type: "string", validation: (rule) => rule.required() }),
  defineField({ name: "timeline", title: "Estimated Timeline", type: "string" }),
  defineField({ name: "budget", title: "Budget Range", type: "string" }),
  defineField({ name: "brief", title: "Project Brief", type: "text", rows: 5, validation: (rule) => rule.required() }),
  defineField({ name: "attachment", title: "Plan / Reference File", type: "file" }),
  defineField({
   name: "status",
   title: "Status",
   type: "string",
   options: {
    list: [
     { title: "New", value: "new" },
     { title: "Contacted", value: "contacted" },
     { title: "Qualified", value: "qualified" },
     { title: "Closed", value: "closed" },
    ],
   },
   initialValue: "new",
   validation: (rule) => rule.required(),
  }),
 ],
 preview: {
  select: { title: "fullName", service: "service", status: "status" },
  prepare({ title, service, status }) {
   return {
    title: title || "Project inquiry",
    subtitle: [service, status].filter(Boolean).join(" · "),
   };
  },
 },
});
