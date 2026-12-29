import { Resend } from "resend";

function getResend(): Resend | null {
  const key = process.env.RESEND_API_KEY;
  if (!key) return null;
  return new Resend(key);
}

const getFrom = () => process.env.EMAIL_FROM || "SSL Logics <hello@ssllogics.com>";
const getSalesEmail = () => process.env.SALES_EMAIL || "sales@ssllogics.com";
const getSiteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

export async function sendEmail(params: {
  to: string | string[];
  subject: string;
  text: string;
  html?: string;
}): Promise<boolean> {
  const resend = getResend();
  if (!resend) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[Email dev-log] To: ${params.to} | Subject: ${params.subject}`);
    }
    return false;
  }

  try {
    await resend.emails.send({
      from: getFrom(),
      to: params.to,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    return true;
  } catch (e) {
    console.error("[Email Error]", e);
    return false;
  }
}

export async function notifyNewLead(lead: {
  type: string;
  fullName: string;
  email: string;
  company?: string | null;
  message?: string | null;
}): Promise<void> {
  await sendEmail({
    to: getSalesEmail(),
    subject: `[SSL Logics] New ${lead.type} Lead — ${lead.fullName}`,
    text: [
      `Type: ${lead.type}`,
      `Name: ${lead.fullName}`,
      `Email: ${lead.email}`,
      lead.company ? `Company: ${lead.company}` : null,
      lead.message ? `\nMessage:\n${lead.message}` : null,
      `\nManage in Admin: ${getSiteUrl()}/admin/leads`,
    ]
      .filter(Boolean)
      .join("\n"),
  });
}

export async function sendTicketLinkEmail(params: {
  to: string;
  name: string;
  code: string;
  secretToken: string;
  subject: string;
}): Promise<void> {
  const link = `${getSiteUrl()}/support/${params.code}?token=${encodeURIComponent(params.secretToken)}`;
  await sendEmail({
    to: params.to,
    subject: `[Ticket ${params.code}] ${params.subject}`,
    text: `Hi ${params.name},\n\nYour support ticket (${params.code}) has been created.\n\nTrack status and reply using your private link:\n${link}\n\nKeep this link safe — no login is required.\n\n— SSL Logics Support`,
  });
}

export async function sendNewsletterWelcomeEmail(to: string, unsubToken: string): Promise<void> {
  const unsubLink = `${getSiteUrl()}/contact?unsubscribe=${encodeURIComponent(unsubToken)}`;
  await sendEmail({
    to,
    subject: "Welcome to SSL Logics Dispatches",
    text: `Thank you for subscribing to SSL Logics engineering & growth dispatches.\n\nUnsubscribe anytime: ${unsubLink}`,
  });
}
