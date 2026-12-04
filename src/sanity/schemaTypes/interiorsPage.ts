import { defineField, defineType } from "sanity";
import { Image as ImageIcon } from "lucide-react";
import {
 getFirstPreviewImageUrl,
 type SanityPreviewImage,
} from "@/sanity/lib/preview-image";

export const interiorsPage = defineType({
 name: "interiorsPage",
 title: "Interiors Page",
 type: "document",
 fields: [
  defineField({
   name: "pageTitle",
   title: "Page Title",
   type: "string",
   initialValue: "Interiors",
   hidden: true,
  }),
  defineField({
   name: "projects",
   title: "Projects",
   type: "array",
   description: "Add each interior project with its category, location, and photos.",
   of: [
    {
     type: "object",
     name: "project",
     title: "Project",
     fields: [
      defineField({
       name: "title",
       title: "Project Title",
       type: "string",
       validation: (Rule) => Rule.required(),
      }),
      defineField({
       name: "category",
       title: "Category",
       type: "string",
       description: "Project type or section, such as Hospitality or Pavilions.",
      }),
      defineField({
       name: "description",
       title: "Category Label (fallback)",
       type: "text",
       rows: 1,
       description:
        "Used as the Category label when Location does not include category metadata. Do not enter project prose here.",
      }),
      defineField({
       name: "location",
       title: "Location",
       type: "text",
       rows: 2,
       description: "Add the project location; do not combine it with the category.",
      }),
      defineField({
       name: "images",
       title: "Project Photos",
       type: "array",
       description: "Images are shown in this order; the first photo is used in the preview.",
       of: [
        {
         type: "image",
         options: { hotspot: true },
         fields: [
          defineField({
           name: "alt",
           title: "Alternative Text",
           type: "string",
           description: "Describe the image for accessibility.",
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
         ? metadata || "Interior project"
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
 ],
 preview: {
  prepare: () => ({ title: "Interiors" }),
 },
});
