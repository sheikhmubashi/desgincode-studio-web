import { emailLayout, escapeHtml } from "./base";

export function renderContactInquiryEmail(
 formType: "project" | "vendor",
 values: Record<string, string>,
 attachment: string | null,
) {
 const title =
  formType === "project"
   ? `New project inquiry: ${values.fullName}`
   : `New vendor profile: ${values.companyName}`;
 const rows = Object.entries(values)
  .map(
   ([key, value]) =>
    `<tr>
      <th align="left" style="padding:10px 8px;border-bottom:1px solid #e6e8e8;font-size:13px;">${escapeHtml(key)}</th>
      <td style="padding:10px 8px;border-bottom:1px solid #e6e8e8;font-size:13px;white-space:pre-wrap;">${escapeHtml(value || "Not provided")}</td>
     </tr>`,
  )
  .join("");
 const attachmentRow = attachment
  ? `<p style="margin:20px 0 0;font-size:13px;">Attachment saved in Sanity: <strong>${escapeHtml(attachment)}</strong></p>`
  : "";

 return {
  subject: title.replace(/[\r\n]/g, " ").slice(0, 180),
  text: [
   title,
   "",
   ...Object.entries(values).map(([key, value]) => `${key}: ${value || "Not provided"}`),
   ...(attachment ? [`Attachment saved in Sanity: ${attachment}`] : []),
  ].join("\n"),
  html: emailLayout(
   title,
   `<h1 style="margin:0 0 20px;font-size:22px;line-height:1.3;">${escapeHtml(title)}</h1>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
     ${rows}
    </table>${attachmentRow}`,
  ),
 };
}
