import nodemailer from 'nodemailer';

export interface SmtpEmailPayload {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  replyTo?: string;
}

export interface SmtpSendResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT) || 465;
  const user = process.env.SMTP_USER?.trim() || '';
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, '') || '';

  return {
    host,
    port,
    secure: port === 465,
    user,
    pass,
    configured: Boolean(user && pass),
  };
}

export function createSmtpTransporter() {
  const { host, port, secure, user, pass, configured } = getSmtpConfig();
  if (!configured) {
    return null;
  }

  return {
    user,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
    }),
  };
}

/**
 * Shared Nodemailer Gmail SMTP sender used by consultation and booking email routes.
 */
export async function sendSmtpEmail(payload: SmtpEmailPayload): Promise<SmtpSendResult> {
  const smtp = createSmtpTransporter();
  if (!smtp) {
    const errorMsg = 'SMTP credentials (SMTP_USER and SMTP_PASS) are not configured.';
    console.error('[SMTP CONFIG ERROR]', errorMsg);
    return { success: false, error: errorMsg };
  }

  try {
    const info = await smtp.transporter.sendMail({
      from: `Avaat Design <${smtp.user}>`,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
      replyTo: payload.replyTo,
    });

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (err: any) {
    console.error('[SMTP SEND ERROR]', err);
    return {
      success: false,
      error: err?.message || 'Failed to deliver email via SMTP.',
    };
  }
}

export interface AdminLeadEmailData {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  budget: string;
  message?: string;
}

export async function sendAdminLeadNotification(lead: AdminLeadEmailData): Promise<SmtpSendResult> {
  const adminRecipient =
    process.env.ADMIN_EMAIL?.trim() ||
    process.env.ADMIN_EMAIL_TO?.trim() ||
    process.env.SMTP_USER?.trim() ||
    'admin@avaat.in';

  const safeName = escapeHtml(lead.name);
  const safeEmail = escapeHtml(lead.email);
  const safePhone = escapeHtml(lead.phone);
  const safeProject = escapeHtml((lead.projectType || 'consultation_only').replace(/_/g, ' '));
  const safeBudget = escapeHtml((lead.budget || 'to_be_discussed').replace(/_/g, ' '));
  const safeMessage = escapeHtml(lead.message || 'No message provided.');

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>New Consultation Lead — Avaat Design</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FAF8F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#161514;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #EAE4DC;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="height:4px;background:linear-gradient(90deg,#B65E3E,#D4AF37,#B65E3E);"></td>
            </tr>
            <tr>
              <td style="padding:32px 36px 20px 36px;border-bottom:1px solid #F0ECE6;">
                <p style="margin:0 0 8px 0;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:#B65E3E;font-weight:600;">
                  Avaat Design CRM • New Lead Alert
                </p>
                <h1 style="margin:0;font-size:24px;line-height:1.3;font-weight:600;color:#161514;">
                  New Consultation Request: ${safeName}
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:26px 36px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;border:1px solid #EAE4DC;border-radius:12px;padding:18px;margin-bottom:20px;">
                  <tr>
                    <td style="padding:6px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#7D776F;width:140px;">Client Name</td>
                    <td style="padding:6px 0;font-size:14px;font-weight:600;color:#161514;">${safeName}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#7D776F;">Email</td>
                    <td style="padding:6px 0;font-size:14px;color:#161514;">${safeEmail}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#7D776F;">Phone</td>
                    <td style="padding:6px 0;font-size:14px;color:#161514;">${safePhone}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#7D776F;">Project Type</td>
                    <td style="padding:6px 0;font-size:14px;color:#161514;">${safeProject}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.1em;color:#7D776F;">Budget Range</td>
                    <td style="padding:6px 0;font-size:14px;color:#161514;">${safeBudget}</td>
                  </tr>
                </table>

                <p style="margin:0 0 8px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.12em;color:#7D776F;font-weight:600;">
                  Project Details
                </p>
                <div style="background-color:#F4EFEB;border-radius:10px;padding:16px;font-size:14px;line-height:1.6;color:#3F3B36;margin-bottom:24px;">
                  ${safeMessage}
                </div>

                <a href="https://avaatdesigns.in/admin/leads" style="display:inline-block;padding:12px 22px;background-color:#161514;color:#FAF8F5;text-decoration:none;border-radius:999px;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;font-weight:600;">
                  Open Admin Leads
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = `New Consultation Request — Avaat Design\n\nName: ${lead.name}\nEmail: ${lead.email}\nPhone: ${lead.phone}\nProject Type: ${lead.projectType}\nBudget: ${lead.budget}\nMessage: ${lead.message || 'No message provided.'}\n\nManage leads: https://avaatdesigns.in/admin/leads`;

  return sendSmtpEmail({
    to: adminRecipient,
    subject: `New Lead: ${lead.name} - ${lead.projectType}`,
    html,
    text,
    replyTo: lead.email,
  });
}
