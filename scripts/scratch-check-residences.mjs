import { createRequire } from "node:module";
import { createClient } from "next-sanity";

const require = createRequire(import.meta.url);
const { loadEnvConfig } = require("@next/env");
loadEnvConfig(process.cwd());

const client = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  apiVersion: "2026-02-19",
  token: process.env.SANITY_API_TOKEN,
  useCdn: false,
});

const doc = await client.fetch(
  `*[_id == "architecturePage"][0]{
    _id,
    projects[]{
      title,
      "slug": slug.current,
      "hasMainImage": defined(mainImage.asset),
      "mainImgCount": count(images),
      "sectionCount": count(sections),
      "sections": sections[]{
        title,
        description,
        "imageCount": count(images)
      }
    }
  }`
);

console.log(JSON.stringify(doc, null, 2));
