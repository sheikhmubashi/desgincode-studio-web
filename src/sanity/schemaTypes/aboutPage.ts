import { defineField, defineType } from "sanity";

export const aboutPage = defineType({
 name: "aboutPage",
 title: "About Us Page",
 type: "document",
 groups: [
  { name: "about", title: "About Us", default: true },
  { name: "services", title: "Our Services" },
  { name: "approach", title: "Design Approach" },
 ],
 fields: [
  defineField({
   name: "heroImage",
   title: "Hero Banner Image",
   type: "image",
   group: "about",
   options: { hotspot: true },
   fields: [
    defineField({
     name: "alt",
     title: "Alternative Text",
     type: "string",
     description: "Describe the banner image for accessibility.",
    }),
   ],
  }),
  defineField({
   name: "aboutTitle",
   title: "About Us – Title",
   type: "string",
   group: "about",
   initialValue: "About Us",
  }),
  defineField({
   name: "aboutBody",
   title: "About Us – Body",
   type: "text",
   group: "about",
   rows: 4,
  }),
  defineField({
   name: "servicesTitle",
   title: "Our Services – Title",
   type: "string",
   group: "services",
   initialValue: "Our Services",
  }),
  defineField({
   name: "servicesBody",
   title: "Our Services – Body",
   type: "text",
   group: "services",
   rows: 4,
  }),
  defineField({
   name: "approachTitle",
   title: "Our Design Approach – Title",
   type: "string",
   group: "approach",
   initialValue: "Our Design Approach",
  }),
  defineField({
   name: "approachParagraphs",
   title: "Our Design Approach – Paragraphs",
   type: "array",
   group: "approach",
   of: [{ type: "text" }],
   description: "Add each paragraph as a separate item",
  }),
 ],
 preview: {
  prepare: () => ({ title: "About Us" }),
 },
});
