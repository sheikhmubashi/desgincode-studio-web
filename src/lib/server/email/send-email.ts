import "server-only";
import nodemailer from "nodemailer";
import type { SendMailOptions, Transporter } from "nodemailer";

type EmailMessage = {
 to: string;
 replyTo?: SendMailOptions["replyTo"];
 subject: string;
 text: string;
 html: string;
};

let transporter: Transporter | undefined;
let transporterKey: string | undefined;

function getEmailTransport() {
 const {
  SMTP_EMAIL,
  SMTP_PASSWORD,
  SMTP_HOST,
  SMTP_PORT,
  FROM_EMAIL,
 } = process.env;

 if (!SMTP_EMAIL || !SMTP_PASSWORD || !SMTP_HOST || !FROM_EMAIL) {
  throw new Error(
   "SMTP_EMAIL, SMTP_PASSWORD, SMTP_HOST, and FROM_EMAIL are required.",
  );
 }

 const port = SMTP_PORT ? Number(SMTP_PORT) : 587;
 if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("SMTP_PORT must be a valid port number.");
 }

 const key = `${SMTP_HOST}:${port}:${SMTP_EMAIL}:${SMTP_PASSWORD}`;
 if (!transporter || transporterKey !== key) {
  transporter = nodemailer.createTransport({
   host: SMTP_HOST,
   port,
   secure: port === 465,
   auth: { user: SMTP_EMAIL, pass: SMTP_PASSWORD },
  });
  transporterKey = key;
 }

 return { transporter, from: FROM_EMAIL };
}

export async function sendEmail(message: EmailMessage) {
 const config = getEmailTransport();
 const result = await config.transporter.sendMail({
  ...message,
  from: config.from,
 });
 if (!result.accepted?.length) {
  throw new Error("The SMTP server did not accept the email.");
 }
 return result;
}
