import ConsultationPaymentStatus from "@/components/contact/ConsultationPaymentStatus";

export const metadata = {
 title: "Consultation Checkout Cancelled | Design Code Studio",
};

export default async function ConsultationCancelledPage({
 searchParams,
}: {
 searchParams: Promise<{
  order_id?: string | string[];
  tracker?: string | string[];
 }>;
}) {
 const params = await searchParams;
 const orderId = typeof params.order_id === "string" ? params.order_id : null;
 const tracker = typeof params.tracker === "string" ? params.tracker : null;

 return (
  <main className="mx-auto max-w-3xl px-6 py-24 text-center lg:px-12">
   <h1 className="heading-page">CONSULTATION PAYMENT STATUS</h1>
   <ConsultationPaymentStatus orderId={orderId} tracker={tracker} />
  </main>
 );
}
