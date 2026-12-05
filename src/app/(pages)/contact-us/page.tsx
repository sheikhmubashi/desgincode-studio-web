import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { getContactPage } from "@/actions/getContactPage";
import ContactForms from "@/components/contact/ContactForms";

export const metadata: Metadata = {
 title: "Contact Us",
 description: "Get in touch with Design Code Studio in Clifton, Karachi.",
};

export default async function ContactUsPage() {
 const data = await getContactPage();

 return (
  <div className="mx-auto max-w-7xl px-6 py-10 lg:px-12 lg:py-14">
   <header className="mb-8">
    <h1 className="heading-page mb-3 text-3xl lg:text-5xl">
     {data.pageTitle}
    </h1>
    <p className="body-text max-w-2xl text-[#2E2E2E]">{data.intro}</p>
   </header>

   <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
    <section
     aria-label="Studio contact details and map"
     className="space-y-6"
    >
     <div className="relative aspect-[1/0.82] w-full overflow-hidden bg-[#F3F3F3]">
      <iframe
       src={data.mapEmbedUrl}
       title={`Map showing ${data.mapPinLabel} at ${data.address}`}
       loading="lazy"
       referrerPolicy="no-referrer-when-downgrade"
       className="absolute inset-0 size-full border-0 grayscale"
       allowFullScreen
      />
      <div
       aria-hidden="true"
       className="pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 bg-white/95 px-2 py-1 text-sm font-medium text-[#2E2E2E] shadow"
      >
       <MapPin size={14} strokeWidth={2} />
       {data.mapPinLabel}
      </div>
     </div>

     <address className="whitespace-pre-line not-italic text-lg leading-relaxed text-[#2E2E2E]">
      {data.address}
     </address>

     <div className="space-y-2 text-base text-[#2E2E2E]">
      <a href={`mailto:${data.email}`} className="block w-fit hover:opacity-60">
       {data.email}
      </a>
      <a
       href={`tel:${data.phone.replace(/[^\d+]/g, "")}`}
       className="block w-fit hover:opacity-60"
      >
       {data.phone}
      </a>
     </div>
     <a
      href={data.mapLinkUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-block text-base underline underline-offset-4 hover:opacity-70"
     >
      Open map
     </a>
    </section>

    <div className="min-w-0">
     <ContactForms content={data} />
    </div>
   </div>
  </div>
 );
}
