"use client";

/**
 * Shown in the Website Content structure. Inquiry, vendor, and consultation
 * records live in a separate Sanity dataset, so they can only be listed in the
 * "Inquiries & Consultations" workspace. This page links across to it.
 */
export function InquiriesShortcut() {
 return (
  <div
   style={{
    maxWidth: 620,
    margin: "0 auto",
    padding: "2.5rem 1.5rem 3rem",
    lineHeight: 1.6,
   }}
  >
   <h2 style={{ margin: "0 0 12px", fontSize: 20 }}>Inquiries &amp; Consultations</h2>
   <p style={{ margin: "0 0 12px" }}>
    Project inquiries, vendor applications, and consultation bookings are saved
    to a separate Sanity dataset, so they cannot be listed inside the Website
    Content workspace.
   </p>
   <p style={{ margin: "0 0 24px" }}>
    Each form submission is stored as a document of type{" "}
    <code>projectInquiry</code>, <code>vendorApplication</code>, or{" "}
    <code>consultationPayment</code>. Open the dedicated workspace to review
    them.
   </p>
   <button
    type="button"
    onClick={() => window.location.assign("/admin/inquiries")}
    style={{
     display: "inline-flex",
     alignItems: "center",
     gap: 8,
     padding: "10px 18px",
     border: 0,
     borderRadius: 3,
     background: "#101112",
     color: "#ffffff",
     fontSize: 15,
     fontWeight: 600,
     cursor: "pointer",
    }}
   >
    Open Inquiries &amp; Consultations
   </button>
   <p style={{ margin: "24px 0 0", fontSize: 13, opacity: 0.65 }}>
    You can also switch workspaces from the menu next to the Studio title in the
    top bar.
   </p>
  </div>
 );
}
