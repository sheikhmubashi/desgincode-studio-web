import { defineField, defineType } from "sanity";
import { Image as ImageIcon } from "lucide-react";
import {
 getFirstPreviewImageUrl,
 getPreviewImageUrl,
 type SanityPreviewImage,
} from "@/sanity/lib/preview-image";

// Architecture Page with projects directly inside
export const architecturePage = defineType({
 name: "architecturePage",
 title: "Architecture Page",
 type: "document",
 fields: [
  defineField({
   name: "pageTitle",
   title: "Page Title",
   type: "string",
   initialValue: "Architecture",
  }),
  defineField({
   name: "projects",
   title: "Projects",
   type: "array",
   of: [
    {
     type: "object",
     name: "project",
     title: "Project",
     fields: [
      defineField({
       name: "title",
       title: "Category Heading",
       type: "string",
       description: "Displayed as the Architecture category and page heading.",
       validation: (Rule) => Rule.required(),
      }),
      defineField({
       name: "slug",
       title: "Page URL",
       type: "slug",
       description: "Keep this stable after publishing to preserve the page URL.",
       options: {
        source: "title",
        maxLength: 96,
       },
       validation: (Rule) => Rule.required(),
      }),
      defineField({
       name: "description",
       title: "Short Intro (optional)",
       type: "text",
       rows: 3,
       description: "Optional short copy shown before the rich-text introduction.",
      }),
      defineField({
       name: "mainImage",
       title: "Architecture Card Image",
       type: "image",
       description: "Shown for this category on the main Architecture page.",
       options: { hotspot: true },
       fields: [
        defineField({
         name: "alt",
         title: "Alternative Text",
         type: "string",
        }),
       ],
       validation: (Rule) => Rule.required(),
      }),
      defineField({
       name: "images",
       title: "Legacy Overview Images",
       type: "array",
       hidden: true,
       description:
        "Retained in stored documents; current project galleries are managed in Projects & Galleries.",
       of: [
        {
         type: "image",
         options: { hotspot: true },
         fields: [
          defineField({
           name: "alt",
           title: "Alternative Text",
           type: "string",
          }),
         ],
        },
       ],
      }),
      defineField({
       name: "sections",
       title: "Projects & Galleries",
       description:
        "Add each named project here, including its optional category, location, and gallery.",
       type: "array",
       of: [
        {
         type: "object",
         name: "section",
         title: "Sub-section",
         fields: [
          defineField({
           name: "title",
           title: "Project / Gallery Heading",
           type: "string",
           validation: (Rule) => Rule.required(),
          }),
          defineField({
           name: "category",
           title: "Category",
           type: "string",
          }),
          defineField({
           name: "location",
           title: "Location",
           type: "string",
          }),
          defineField({
           name: "description",
           title: "Description",
           type: "text",
           rows: 3,
          }),
          defineField({
           name: "images",
           title: "Images",
           type: "array",
           of: [
            {
             type: "image",
             options: { hotspot: true },
             fields: [
              defineField({
               name: "alt",
               title: "Alternative Text",
               type: "string",
              }),
             ],
            },
           ],
          }),
         ],
         preview: {
          select: {
           title: "title",
           category: "category",
           location: "location",
            images: "images",
          },
           prepare({
            title,
            category,
            location,
            images,
           }: {
            title?: string;
            category?: string;
            location?: string;
            images?: SanityPreviewImage[] | null;
           }) {
            const metadata = [category, location].filter(Boolean).join(" / ");
            const imageUrl = getFirstPreviewImageUrl(images);
           return {
            title: title || "Untitled project",
             subtitle: imageUrl
              ? metadata || "Architecture project"
              : metadata
               ? `${metadata} / Add project photos`
               : "Add project photos to show a preview",
             imageUrl,
             media: imageUrl ? undefined : ImageIcon,
           };
          },
         },
        },
       ],
      }),
      defineField({
       name: "content",
       title: "Rich-text Introduction",
       type: "array",
       description:
        "Main introductory copy shown below the category heading. Use Short Intro only for an additional short line.",
       of: [{ type: "block" }],
      }),
     ],
     preview: {
      select: {
       title: "title",
       mainImage: "mainImage",
      },
      prepare({
       title,
       mainImage,
      }: {
       title?: string;
       mainImage?: SanityPreviewImage;
      }) {
       const imageUrl = getPreviewImageUrl(mainImage);
       return {
        title: title || "Untitled category",
        subtitle: "Architecture collection",
        imageUrl,
        media: imageUrl ? undefined : ImageIcon,
       };
      },
     },
    },
   ],
  }),
 ],
 preview: {
  prepare: () => ({ title: "Architecture Page" }),
 },
});
