import { z } from "zod";

export const consultationBookingSchema = z.object({
 bookingUid: z
  .string()
  .trim()
  .min(1, "Cal.com did not return a booking reference.")
  .max(128)
  .regex(/^[A-Za-z0-9_-]+$/, "The booking reference is invalid."),
});

export type ConsultationBookingValues = z.infer<
 typeof consultationBookingSchema
>;
