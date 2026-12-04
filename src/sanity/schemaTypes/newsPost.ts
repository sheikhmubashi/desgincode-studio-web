import { defineField, defineType } from "sanity";
import { Newspaper } from "lucide-react";

export const newsPost = defineType({
 name: "newsPost",
 title: "News & Updates",
 type: "document",
 icon: Newspaper,
 fields: [
  defineField({
   name: "title",
   title: "Title",
   type: "string",
   validation: (r) => r.required(),
  }),
  defineField({
   name: "content",
   title: "Content",
   type: "text",
   rows: 5,
   description: "The main text shown below the news heading.",
  }),
 ],
 preview: {
  select: { title: "title", content: "content" },
  prepare({ title, content }) {
   const excerpt = content?.trim();
   return {
    title: title || "Untitled news post",
    subtitle: excerpt
     ? excerpt.length > 100
       ? `${excerpt.slice(0, 97)}...`
       : excerpt
     : "Add article text",
   };
  },
 },
});
