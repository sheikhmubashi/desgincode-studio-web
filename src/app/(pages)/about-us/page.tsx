import type { Metadata } from "next";
import Image from "next/image";
import { getAboutPage } from "@/actions/getAboutPage";

export const metadata: Metadata = {
 title: "About Us",
 description:
  "Founded in 2016, we are an architecture and interior-architecture practice based in Karachi.",
};

const serviceIcons = [
 { title: "Design Consultancy", src: "/images/about-us/design-consultancy.png" },
 { title: "Project Management", src: "/images/about-us/project-management.png" },
 { title: "Turnkey Construction", src: "/images/about-us/turnkey-construction.png" },
];

const approachIcons = [
 { title: "Materiality", src: "/images/about-us/materiality.png" },
 { title: "Connectivity", src: "/images/about-us/connectivity.png" },
 { title: "Context", src: "/images/about-us/context.png" },
];

function AboutIconGrid({
 items,
}: {
 items: { title: string; src: string }[];
}) {
 return (
  <div className="mb-8 grid grid-cols-1 gap-x-6 gap-y-8 md:grid-cols-3">
   {items.map((item) => (
    <figure
     key={item.title}
     className="flex flex-col items-center gap-4 text-center"
    >
     <Image
      src={item.src}
      alt=""
      width={322}
      height={322}
      className="size-40 object-contain mix-blend-multiply md:size-48"
     />
     <figcaption className="font-heading text-xl font-medium leading-tight text-[#2E2E2E] md:text-2xl">
      {item.title}
     </figcaption>
    </figure>
   ))}
  </div>
 );
}

export default async function AboutUs() {
 const data = await getAboutPage();

 return (
  <div className="max-w-7xl mx-auto px-6 lg:px-12 py-10">
   {/* ── ABOUT US ── */}
   <section className="md:mb-10 mb-5">
    <h1 className="heading-page text-2xl lg:text-5xl mb-5">
     {data?.aboutTitle ?? "About Us"}
    </h1>

    {/* Hero Banner */}
    <div className="relative mb-7 aspect-[1164/400] w-full overflow-hidden bg-[#F5F5F5]">
     {data?.heroImage?.asset?.url ? (
      <Image
       src={data.heroImage.asset.url}
       alt={data.heroImage.alt ?? "About Us"}
       fill
       sizes="(max-width: 1280px) 100vw, 1164px"
       className="object-cover"
       priority
      />
     ) : (
      <div
       role="img"
       aria-label="About Us banner sketch placeholder"
       className="flex h-full items-center justify-center"
      >
       <p className="font-heading text-xl text-[#2E2E2E]/60">
        About Us sketch coming soon
       </p>
      </div>
     )}
    </div>

    {data?.aboutBody && (
     <p className="font-body md:text-2xl sm:text-xl text-[#2E2E2E]">
      {data.aboutBody}
     </p>
    )}
   </section>

   {/* ── OUR SERVICES ── */}
   <section className="md:mb-10 mb-5">
    <h2 className="heading-page text-2xl lg:text-5xl mb-4">
     {data?.servicesTitle ?? "Our Services"}
    </h2>
    <AboutIconGrid items={serviceIcons} />
    {data?.servicesBody && (
     <p className="font-body md:text-2xl sm:text-xl text-[#2E2E2E]">
      {data.servicesBody}
     </p>
    )}
   </section>

   {/* ── OUR DESIGN APPROACH ── */}
   <section className="md:mb-10 mb-5">
    <h2 className="heading-page text-2xl lg:text-5xl mb-4">
     {data?.approachTitle ?? "Our Design Approach"}
    </h2>
    <AboutIconGrid items={approachIcons} />
    {data?.approachParagraphs?.map((paragraph, i) => (
     <p
      key={i}
      className="font-body md:text-2xl sm:text-xl text-[#2E2E2E] mb-6 last:mb-0"
     >
      {paragraph}
     </p>
    ))}
   </section>
  </div>
 );
}
