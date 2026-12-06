import "server-only";
import type { getInquiryWriteClient } from "@/sanity/lib/server-client";
import type { UploadedAttachment } from "@/lib/server/contact/form-request";

type InquiryWriteClient = ReturnType<typeof getInquiryWriteClient>;

export type StoredAttachment = {
 _type: "file";
 asset: { _type: "reference"; _ref: string };
};

export async function storeAttachment(
 client: InquiryWriteClient,
 attachment: UploadedAttachment | null,
): Promise<{ attachment?: StoredAttachment }> {
 if (!attachment) return {};

 const asset = await client.assets.upload(
  "file",
  Buffer.from(await attachment.file.arrayBuffer()),
  {
   filename: attachment.file.name.replace(/[\r\n"]/g, "").slice(-120),
   contentType: attachment.contentType,
  },
 );

 return {
  attachment: {
   _type: "file",
   asset: { _type: "reference", _ref: asset._id },
  },
 };
}
