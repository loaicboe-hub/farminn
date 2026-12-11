import nodemailer from 'nodemailer';
import { config } from '../config.mjs';

// SMTP mailer (nodemailer). Sending is only attempted when SMTP is fully
// configured (host + user + pass); otherwise callers get `false` and a server
// warning is logged — no email is silently pretended to have been sent.
//
// NOTE: the password-reset route sends the reset link through this module
// when SMTP is configured. Until real SMTP credentials are supplied, sending
// stays disabled and no email is ever pretended.

let transporter = null;

export function isMailConfigured() {
  const s = config.smtp || {};
  return Boolean(s.host && s.user && s.pass);
}

function getTransporter() {
  if (!isMailConfigured()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: { user: config.smtp.user, pass: config.smtp.pass }
    });
  }
  return transporter;
}

export async function sendMail({ to, subject, text, html }) {
  const transport = getTransporter();
  if (!transport) {
    console.warn('[FARMINN Mail] SMTP is not configured; email not sent.');
    return false;
  }
  await transport.sendMail({
    from: config.smtp.from || config.smtp.user,
    to,
    subject,
    text,
    html
  });
  return true;
}
