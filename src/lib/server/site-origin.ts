import "server-only";

export function getSiteOrigin() {
 const value =
  process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL
   ? `https://${process.env.VERCEL_URL}`
   : process.env.NEXT_PUBLIC_SITE_URL;
 if (!value) throw new Error("NEXT_PUBLIC_SITE_URL is required.");

 const url = new URL(value);
 if (url.protocol !== "https:" && process.env.NODE_ENV === "production") {
  throw new Error("The site URL must use HTTPS in production.");
 }
 return url.origin;
}
