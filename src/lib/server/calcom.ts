import "server-only";

const CAL_BOOKINGS_API_VERSION = "2026-02-25";

function getCalConfig() {
 const apiKey = process.env.CALCOM_API_KEY;
 const eventTypeId = Number(process.env.CALCOM_EVENT_TYPE_ID);
 if (!apiKey || !Number.isInteger(eventTypeId) || eventTypeId < 1) {
  throw new Error(
   "CALCOM_API_KEY and a valid CALCOM_EVENT_TYPE_ID are required.",
  );
 }
 return { apiKey, eventTypeId };
}

function record(value: unknown): Record<string, unknown> | null {
 return typeof value === "object" && value !== null
  ? (value as Record<string, unknown>)
  : null;
}

export type CalBookingDetails = {
 uid: string;
 status: string;
 eventTypeId: number;
 startTime: string;
 fullName: string;
 email: string;
 phone: string;
 meetingUrl: string | null;
};

function readString(value: unknown) {
 return typeof value === "string" && value.trim() ? value.trim() : null;
}

function readMeetingUrl(value: unknown) {
 const location = readString(value);
 if (!location) return null;
 try {
  const url = new URL(location);
  return url.protocol === "https:" || url.protocol === "http:"
   ? url.toString()
   : null;
 } catch {
  return null;
 }
}

function readResponseValue(value: unknown) {
 const direct = readString(value);
 if (direct) return direct;
 const response = record(value);
 return readString(response?.value) ?? readString(response?.label);
}

function getBookingFieldResponse(
 responses: Record<string, unknown> | null,
 fields: string[],
) {
 if (!responses) return null;
 const normalizedFields = new Set(
  fields.map((field) => field.toLowerCase().replace(/[^a-z0-9]/g, "")),
 );
 for (const [key, value] of Object.entries(responses)) {
  if (normalizedFields.has(key.toLowerCase().replace(/[^a-z0-9]/g, ""))) {
   const response = readResponseValue(value);
   if (response) return response;
  }
 }
 return null;
}

export async function getCalBookingDetails(
 uid: string,
): Promise<CalBookingDetails> {
 const { apiKey } = getCalConfig();
 const response = await fetch(
  `https://api.cal.com/v2/bookings/${encodeURIComponent(uid)}`,
  {
   headers: {
    Authorization: `Bearer ${apiKey}`,
    "cal-api-version": CAL_BOOKINGS_API_VERSION,
   },
   cache: "no-store",
  },
 );
 if (!response.ok) {
  throw new Error(`Cal.com booking lookup failed with status ${response.status}.`);
 }

 const payload = record(await response.json());
 const booking = record(payload?.data);
 const eventType = record(booking?.eventType);
 const eventTypeId =
  typeof booking?.eventTypeId === "number"
   ? booking.eventTypeId
   : typeof eventType?.id === "number"
    ? eventType.id
    : null;
 const bookingUid = readString(booking?.uid);
 const status = readString(booking?.status);
 const startTime =
  readString(booking?.startTime) ?? readString(booking?.start);
 const attendees = Array.isArray(booking?.attendees)
  ? booking.attendees
  : [booking?.attendee];
 const attendee = attendees.map(record).find((value) => value !== null);
 const responses =
  record(booking?.bookingFieldsResponses) ?? record(booking?.responses);
 const fullName =
  readString(attendee?.name) ??
  getBookingFieldResponse(responses, ["name", "fullName"]);
 const email =
  readString(attendee?.email) ?? getBookingFieldResponse(responses, ["email"]);
 const hasValidStartTime =
  startTime !== null && Number.isFinite(Date.parse(startTime));
 const phone =
  readString(attendee?.phoneNumber) ??
  getBookingFieldResponse(responses, [
   "attendeePhone",
   "attendeePhoneNumber",
   "phoneNumber",
   "phone",
   "whatsapp",
   "whatsappNumber",
  ]);

 if (
  !bookingUid ||
  !status ||
  eventTypeId === null ||
  !hasValidStartTime ||
  !fullName ||
  !email ||
  !phone
 ) {
  const missingFields = [
   bookingUid ? null : "uid",
   status ? null : "status",
   eventTypeId !== null ? null : "event type",
   hasValidStartTime ? null : "start time",
   fullName ? null : "name",
   email ? null : "email",
   phone ? null : "phone",
  ].filter((field): field is string => field !== null);
  throw new Error(
   `Cal.com returned incomplete booking details (missing ${missingFields.join(", ")}).`,
  );
 }

 return {
  uid: bookingUid,
  status,
  eventTypeId,
  startTime,
  fullName,
  email,
  phone,
  meetingUrl: readMeetingUrl(booking?.location) ??
   readMeetingUrl(booking?.meetingUrl),
 };
}
