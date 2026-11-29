import nodemailer from 'nodemailer';
import { Resend } from 'resend';

function buildSignupOtpHtml(otpCode: string): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Verify Your Email — AVAAT Designs</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FAF8F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#161514;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="560" cellspacing="0" cellpadding="0" style="max-width:560px;width:100%;background-color:#FFFFFF;border:1px solid #EAE4DC;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="height:4px;background:linear-gradient(90deg,#B65E3E,#D4AF37,#B65E3E);"></td>
            </tr>
            <tr>
              <td style="padding:36px 36px 20px 36px;border-bottom:1px solid #F0ECE6;">
                <p style="margin:0 0 8px 0;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:#B65E3E;font-weight:600;">
                  AVAAT Designs • Account Verification
                </p>
                <h1 style="margin:0;font-size:26px;line-height:1.25;font-weight:600;color:#161514;">
                  Verify Your Email Address
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 36px;">
                <p style="margin:0 0 18px 0;font-size:15px;line-height:1.65;color:#3F3B36;">
                  Use the 6-digit verification code below to complete your <strong>AVAAT Designs</strong> account registration. This code expires in <strong>10 minutes</strong>.
                </p>
                <div style="margin:24px 0;padding:20px;background-color:#FAF8F5;border:1px solid #EAE4DC;border-radius:12px;text-align:center;">
                  <span style="font-family:'Courier New',Courier,monospace;font-size:34px;font-weight:700;letter-spacing:0.35em;color:#161514;">
                    ${otpCode}
                  </span>
                </div>
                <p style="margin:0;font-size:13px;line-height:1.6;color:#7D776F;">
                  If you did not request this verification code, you can safely ignore this email—no account has been created.
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 36px;background-color:#F4EFEB;border-top:1px solid #EAE4DC;font-size:12px;color:#7D776F;">
                <strong style="color:#161514;">AVAAT Designs Studio</strong> &bull;
                <a href="https://avaatdesigns.in" style="color:#B65E3E;text-decoration:none;">avaatdesigns.in</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export async function sendSignupOtpEmail(
  recipientEmail: string,
  otpCode: string
): Promise<{ success: boolean; provider?: string; error?: string }> {
  const subject = 'Your AVAAT Designs Verification Code';
  const html = buildSignupOtpHtml(otpCode);
  const text = `Your AVAAT Designs verification code is: ${otpCode}\n\nThis code expires in 10 minutes. If you did not request this, you can safely ignore this email.`;

  // 1. Primary: Nodemailer SMTP (Gmail or custom SMTP server)
  const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;
  const smtpHost = process.env.SMTP_HOST || (smtpUser ? 'smtp.gmail.com' : '');
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpFrom =
    process.env.SMTP_FROM ||
    (smtpUser ? `AVAAT Designs <${smtpUser}>` : 'AVAAT Designs <noreply@avaatdesigns.in>');

  if (smtpHost && smtpUser && smtpPass) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: smtpFrom,
      to: recipientEmail,
      subject,
      text,
      html,
    });

    return { success: true, provider: 'nodemailer-smtp' };
  }

  // 2. Fallback: Resend API if RESEND_API_KEY is configured
  const resendKey = process.env.RESEND_API_KEY;
  if (resendKey) {
    const resend = new Resend(resendKey);
    const from =
      process.env.RESEND_FROM_EMAIL ||
      process.env.SYSTEM_EMAIL_FROM ||
      'AVAAT Designs <onboarding@resend.dev>';

    const { error } = await resend.emails.send({
      from,
      to: [recipientEmail],
      subject,
      html,
      text,
    });

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true, provider: 'resend' };
  }

  return {
    success: false,
    error:
      'Email delivery is not configured. Add SMTP_USER & SMTP_PASS (or RESEND_API_KEY) to environment variables.',
  };
}
