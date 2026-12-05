import "server-only";
import { createClient } from "next-sanity";
import { apiVersion, inquiriesDataset, projectId } from "@/sanity/env";

export function getInquiryWriteClient() {
 const token = process.env.SANITY_API_TOKEN;
 if (!token) {
  throw new Error("SANITY_API_TOKEN is required to save inquiries.");
 }
 if (!inquiriesDataset) {
  throw new Error(
   "NEXT_PUBLIC_SANITY_INQUIRIES_DATASET must point to a private Sanity dataset.",
  );
 }

 return createClient({
  projectId,
  dataset: inquiriesDataset,
  apiVersion,
  useCdn: false,
  token,
 });
}
