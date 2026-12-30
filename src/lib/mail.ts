import nodemailer from "nodemailer";

export const mailReady = () => Boolean(process.env.SMTP_URL && process.env.MAIL_FROM);

/** Sends a plain email. Throws when it could not be sent, so the caller can record that. */
export async function sendMail(message: { to: string; subject: string; text: string; replyTo?: string }) {
  if (!mailReady()) throw new Error("Email is not set up. Add SMTP_URL and MAIL_FROM, as described in README.md.");
  const post = nodemailer.createTransport({ url: process.env.SMTP_URL!, connectionTimeout: 15_000, socketTimeout: 20_000 }, { from: process.env.MAIL_FROM });
  await post.sendMail(message);
}
