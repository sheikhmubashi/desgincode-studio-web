export function escapeHtml(value: string) {
 return value.replace(/[&<>"']/g, (character) => {
  const entities: Record<string, string> = {
   "&": "&amp;",
   "<": "&lt;",
   ">": "&gt;",
   '"': "&quot;",
   "'": "&#39;",
  };
  return entities[character] || character;
 });
}

export function emailLayout(title: string, content: string) {
 return `<!doctype html>
<html lang="en">
 <head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)}</title>
 </head>
 <body style="margin:0;background:#f3f4f4;color:#2e2e2e;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f4f4;padding:28px 12px;">
   <tr><td align="center">
    <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #e1e4e4;">
     <tr><td style="background:#2e2e2e;padding:22px 28px;color:#ffffff;">
      <p style="margin:0;font-size:12px;letter-spacing:2px;text-transform:uppercase;">Design Code Studio</p>
     </td></tr>
     <tr><td style="padding:28px;">${content}</td></tr>
     <tr><td style="padding:18px 28px;background:#f7f8f8;color:#666;font-size:12px;line-height:1.6;">
      Design Code Studio · DHA Phase 8, Karachi
     </td></tr>
    </table>
   </td></tr>
  </table>
 </body>
</html>`;
}

export function emailButton(label: string, href: string) {
 return `<table role="presentation" cellspacing="0" cellpadding="0" style="margin:24px 0;">
  <tr><td bgcolor="#2e2e2e" style="padding:13px 20px;">
   <a href="${escapeHtml(href)}" style="color:#ffffff;text-decoration:none;font-size:14px;font-weight:bold;">${escapeHtml(label)}</a>
  </td></tr>
 </table>`;
}
