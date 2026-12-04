import { defineField, defineType } from "sanity";

export const contactPage = defineType({
 name: "contactPage",
 title: "Contact Us Page",
 type: "document",
 groups: [
  { name: "page", title: "Page Content", default: true },
  { name: "details", title: "Contact Details" },
  { name: "map", title: "Map" },
 ],
 fields: [
  defineField({
   name: "pageTitle",
   title: "Page Title",
   type: "string",
   group: "page",
   initialValue: "Contact Us",
  }),
  defineField({
   name: "intro",
   title: "Intro / Tagline",
   type: "text",
   group: "page",
   rows: 2,
  }),
  defineField({
   name: "bannerImage",
   title: "Banner Image",
   type: "image",
   group: "page",
   options: {
    hotspot: true,
   },
   fields: [
    {
     name: "alt",
     title: "Alt Text",
     type: "string",
    },
   ],
   description: "Upload the banner image for the contact page",
  }),
  defineField({
   name: "address",
   title: "Office Address",
   type: "text",
   group: "details",
   rows: 4,
   description: "Format your address with proper line breaks",
  }),
  defineField({
   name: "email",
   title: "Email Address",
   type: "string",
   group: "details",
  }),
  defineField({
   name: "phone",
   title: "Phone Number",
   type: "string",
   group: "details",
  }),
  defineField({
   name: "mapEmbedUrl",
   title: "Google Maps Embed URL",
   type: "url",
   group: "map",
   description: "Paste the Google Maps embed URL here",
  }),
 ],
 preview: {
  prepare: () => ({
   title: "Contact Us Page",
  }),
 },
});
