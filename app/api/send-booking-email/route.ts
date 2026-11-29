import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { z } from 'zod';

const bookingEmailSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().optional(),
  projectType: z.string().optional(),
  budget: z.string().optional(),
  message: z.string().optional(),
  bookedAt: z.string().optional(),
});

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildBookingConfirmationHtml(params: {
  name: string;
  email: string;
  phone: string;
  projectType: string;
  budget: string;
  message: string;
  formattedDateTime: string;
}): string {
  const safeName = escapeHtml(params.name);
  const safeEmail = escapeHtml(params.email);
  const safePhone = escapeHtml(params.phone);
  const safeService = escapeHtml(params.projectType);
  const safeBudget = escapeHtml(params.budget);
  const safeMessage = escapeHtml(params.message);
  const safeDateTime = escapeHtml(params.formattedDateTime);

  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Consultation Booking Confirmed — AVAAT Designs</title>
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
              <td style="padding:36px 36px 24px 36px;border-bottom:1px solid #F0ECE6;">
                <p style="margin:0 0 8px 0;font-size:11px;letter-spacing:0.24em;text-transform:uppercase;color:#B65E3E;font-weight:600;">
                  AVAAT Designs • Architecture &amp; Interiors
                </p>
                <h1 style="margin:0;font-size:28px;line-height:1.25;font-weight:600;color:#161514;">
                  Your Consultation Booking is Confirmed
                </h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 36px;">
                <p style="margin:0 0 16px 0;font-size:15px;line-height:1.65;color:#3F3B36;">
                  Dear ${safeName},
                </p>
                <p style="margin:0 0 24px 0;font-size:15px;line-height:1.65;color:#3F3B36;">
                  Thank you for booking a consultation with <strong>AVAAT Designs</strong>. We have received your project inquiry and our architectural curation team will reach out within 24 hours to finalize your session.
                </p>

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF8F5;border:1px solid #EAE4DC;border-radius:12px;padding:20px;margin-bottom:24px;">
                  <tr>
                    <td style="padding:6px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.12em;color:#7D776F;width:160px;">Client Name</td>
                    <td style="padding:6px 0;font-size:14px;font-weight:600;color:#161514;">${safeName}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.12em;color:#7D776F;">Submitted On</td>
                    <td style="padding:6px 0;font-size:14px;color:#161514;">${safeDateTime}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.12em;color:#7D776F;">Service / Project</td>
                    <td style="padding:6px 0;font-size:14px;color:#161514;">${safeService}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.12em;color:#7D776F;">Estimated Budget</td>
                    <td style="padding:6px 0;font-size:14px;color:#161514;">${safeBudget}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.12em;color:#7D776F;">Phone</td>
                    <td style="padding:6px 0;font-size:14px;color:#161514;">${safePhone}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.12em;color:#7D776F;">Email</td>
                    <td style="padding:6px 0;font-size:14px;color:#161514;">${safeEmail}</td>
                  </tr>
                  ${
                    safeMessage
                      ? `<tr>
                    <td style="padding:10px 0 4px 0;font-size:12px;text-transform:uppercase;letter-spacing:0.12em;color:#7D776F;vertical-align:top;">Project Brief</td>
                    <td style="padding:10px 0 4px 0;font-size:14px;line-height:1.55;color:#3F3B36;">${safeMessage}</td>
                  </tr>`
                      : ''
                  }
                </table>

                <p style="margin:0 0 24px 0;font-size:14px;line-height:1.6;color:#55504A;">
                  If you would like to share floor plans or reference images ahead of our call, simply reply to this email or write to us at
                  <a href="mailto:avaatdesigns.info@gmail.com" style="color:#B65E3E;text-decoration:none;font-weight:600;">avaatdesigns.info@gmail.com</a>.
                </p>

                <a href="https://avaatdesigns.in/#portfolio" style="display:inline-block;padding:12px 24px;background-color:#161514;color:#FAF8F5;text-decoration:none;border-radius:999px;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;font-weight:600;">
                  Explore Selected Works
                </a>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 36px;background-color:#F4EFEB;border-top:1px solid #EAE4DC;font-size:12px;color:#7D776F;line-height:1.6;">
                <strong style="color:#161514;">AVAAT Designs Studio</strong><br />
                Jodhpur, Rajasthan, India &bull;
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

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = bookingEmailSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid booking email payload.',
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const {
      name,
      email,
      phone = 'Not provided',
      projectType = 'Architectural & Interior Consultation',
      budget = 'To be discussed',
      message = '',
      bookedAt,
    } = parsed.data;

    const timestamp = bookedAt ? new Date(bookedAt) : new Date();
    const formattedDateTime = Number.isNaN(timestamp.getTime())
      ? new Date().toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
          timeZone: 'Asia/Kolkata',
        })
      : timestamp.toLocaleString('en-IN', {
          dateStyle: 'medium',
          timeStyle: 'short',
          timeZone: 'Asia/Kolkata',
        });

    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail =
      process.env.RESEND_FROM_EMAIL ||
      process.env.SYSTEM_EMAIL_FROM ||
      'AVAAT Designs <onboarding@resend.dev>';

    if (!apiKey) {
      console.log(
        `[BOOKING EMAIL MOCK] RESEND_API_KEY not set. Would send confirmation email to ${email} for ${name} (${projectType}).`
      );
      return NextResponse.json({
        success: true,
        mocked: true,
        message: 'RESEND_API_KEY is not configured; email delivery skipped in mock mode.',
      });
    }

    const resend = new Resend(apiKey);
    const html = buildBookingConfirmationHtml({
      name,
      email,
      phone: phone || 'Not provided',
      projectType: projectType || 'Architectural & Interior Consultation',
      budget: budget || 'To be discussed',
      message,
      formattedDateTime: `${formattedDateTime} IST`,
    });

    const { data, error } = await resend.emails.send({
      from: fromEmail,
      to: [email],
      subject: 'Your Consultation Booking with AVAAT Designs is Confirmed',
      html,
      text: `Dear ${name},\n\nYour consultation booking with AVAAT Designs is confirmed.\n\nBooking Details:\n- Submitted On: ${formattedDateTime} IST\n- Service / Project Type: ${projectType || 'Architectural & Interior Consultation'}\n- Budget Range: ${budget || 'To be discussed'}\n- Phone: ${phone || 'Not provided'}\n${message ? `- Project Brief: ${message}\n` : ''}\nOur team will reach out within 24 hours.\n\nWarm regards,\nAVAAT Designs Studio\nhttps://avaatdesigns.in`,
    });

    if (error) {
      console.error('[SEND BOOKING EMAIL ERROR]:', error);
      return NextResponse.json(
        { success: false, error: error.message || 'Failed to send booking confirmation email.' },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      id: data?.id || null,
    });
  } catch (err: any) {
    console.error('[SEND BOOKING EMAIL EXCEPTION]:', err);
    return NextResponse.json(
      { success: false, error: err?.message || 'Unexpected error sending booking confirmation email.' },
      { status: 500 }
    );
  }
}
