import nodemailer from 'nodemailer';

export interface ActivityNotifyParams {
  jobTitle: string;
  companyName: string;
  atsScore?: number;
  candidateName: string;
  candidateEmail?: string | null;
  candidatePhone?: string | null;
  employerName: string;
  employerEmail?: string | null;
}

export interface EmailDeliveryReport {
  candidateEmail: string;
  employerEmail: string;
}

function getTransporter() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT || 587),
    secure: Number(SMTP_PORT) === 465,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

/**
 * Sends transactional email via Zoho ZeptoMail India REST API (primary)
 * or SMTP fallback. All notifications are 100% Email + In-App + WebSocket.
 */
export async function sendEmail(to: string, subject: string, html: string): Promise<string> {
  if (!to) return 'skipped_no_email';

  const zeptoToken = process.env.ZEPTOMAIL_TOKEN;
  const fromEmail = process.env.ZEPTOMAIL_FROM || 'noreply@jobscrafter.in';
  const fromName = process.env.ZEPTOMAIL_FROM_NAME || 'Jobscrafter';

  if (zeptoToken) {
    try {
      const authHeader = zeptoToken.startsWith('Zoho-enczapikey')
        ? zeptoToken
        : `Zoho-enczapikey ${zeptoToken}`;
      const res = await fetch('https://api.zeptomail.in/v1.1/email', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: authHeader,
        },
        body: JSON.stringify({
          from: { address: fromEmail, name: fromName },
          to: [{ email_address: { address: to } }],
          subject,
          htmlbody: html,
        }),
      });
      if (!res.ok) {
        const errText = await res.text();
        console.error('[ZEPTOMAIL ERROR]', res.status, errText);
        return 'failed_zeptomail';
      }
      return 'sent_zeptomail';
    } catch (err) {
      console.error('[ZEPTOMAIL EXCEPTION]', err);
      return 'failed_zeptomail';
    }
  }

  const transporter = getTransporter();
  if (!transporter) {
    console.log(`[EMAIL DEV-MODE] To: ${to} | Subject: ${subject}`);
    return 'logged_dev_mode';
  }
  try {
    await transporter.sendMail({
      from: process.env.SMTP_FROM || `"${fromName}" <${fromEmail}>`,
      to,
      subject,
      html,
    });
    return 'sent_smtp';
  } catch (err) {
    console.error(`[EMAIL ERROR] To: ${to}`, err);
    return 'failed_smtp';
  }
}

export function wrapEmailHtml(title: string, bodyHtml: string) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #eae6f4;border-radius:12px;overflow:hidden;">
    <div style="background:linear-gradient(135deg,#4c1d95,#6b21d6);padding:18px 22px;color:#ffffff;">
      <h2 style="margin:0;font-size:18px;">Jobscrafter</h2>
      <p style="margin:4px 0 0;font-size:12px;opacity:0.88;">${title}</p>
    </div>
    <div style="padding:20px 22px;color:#161326;font-size:14px;line-height:1.6;">
      ${bodyHtml}
    </div>
    <div style="background:#f7f5fc;padding:12px 22px;font-size:11px;color:#6e6b80;">
      Automated alert from Jobscrafter (jobscrafter.in). Never share your OTP or pay any fee for interviews.
    </div>
  </div>`;
}

/** Auth OTP Email for Login / Signup / Reset Password */
export async function notifyAuthOtp(
  email: string,
  otp: string,
  purpose: 'login' | 'signup' | 'reset',
) {
  const label =
    purpose === 'signup'
      ? 'Verify Your Email — Sign Up OTP'
      : purpose === 'login'
        ? 'Your Jobscrafter Login OTP'
        : 'Password Reset OTP';

  const html = wrapEmailHtml(
    label,
    `<p>Use the 6-digit verification code below to complete your <strong>${purpose}</strong> on <strong>Jobscrafter</strong>:</p>
     <div style="margin:18px 0;padding:14px 18px;background:#f3eeff;border-radius:10px;text-align:center;">
       <span style="font-size:28px;font-weight:800;letter-spacing:6px;color:#4c1d95;">${otp}</span>
     </div>
     <p style="font-size:12.5px;color:#6e6b80;">This OTP is valid for 10 minutes. If you didn't request this, you can safely ignore this email.</p>`,
  );
  return sendEmail(email, `${otp} — ${label}`, html);
}

/** Welcome Email on Registration */
export async function notifyWelcome(name: string, email: string, role: string) {
  const html = wrapEmailHtml(
    'Welcome to Jobscrafter!',
    `<p>Hi <strong>${name}</strong>,</p>
     <p>Welcome to <strong>Jobscrafter</strong>! Your <strong>${role}</strong> account has been verified and activated.</p>
     <p>${
       role === 'EMPLOYER'
         ? 'Start posting jobs, ranking resumes with ATS, and hiring verified talent today.'
         : 'Complete your profile, build your free ATS resume, and apply to verified jobs near you.'
     }</p>`,
  );
  return sendEmail(email, 'Welcome to Jobscrafter!', html);
}

/** New Application — Email BOTH Candidate & Employer */
export async function notifyNewApplicationBoth(
  p: ActivityNotifyParams,
): Promise<EmailDeliveryReport> {
  const candHtml = wrapEmailHtml(
    'Application Submitted',
    `<p>Hi <strong>${p.candidateName}</strong>,</p>
     <p>Your application for <strong>${p.jobTitle}</strong> at <strong>${p.companyName}</strong> has been submitted successfully.</p>
     <p>We will notify you by email as soon as the employer reviews or shortlists your resume.</p>`,
  );
  const empHtml = wrapEmailHtml(
    'New Job Application Received',
    `<p>Hi <strong>${p.employerName}</strong>,</p>
     <p><strong>${p.candidateName}</strong> has applied for <strong>${p.jobTitle}</strong>.</p>
     <p><strong>Contact:</strong> ${p.candidateEmail || 'N/A'} | ${p.candidatePhone || 'N/A'}</p>
     <p>Login to your Employer Dashboard on Jobscrafter to check their ATS match score and shortlist.</p>`,
  );
  const [candidateEmail, employerEmail] = await Promise.all([
    sendEmail(p.candidateEmail || '', `Application Submitted: ${p.jobTitle}`, candHtml),
    sendEmail(p.employerEmail || '', `New Applicant: ${p.candidateName} for ${p.jobTitle}`, empHtml),
  ]);
  return { candidateEmail, employerEmail };
}

/** Resume Shortlisted — Email BOTH Candidate & Employer */
export async function notifyShortlistBoth(p: ActivityNotifyParams): Promise<EmailDeliveryReport> {
  const scoreLine = p.atsScore ? ` (ATS Match: ${p.atsScore}%)` : '';
  const candHtml = wrapEmailHtml(
    'Application Shortlisted',
    `<p>Hi <strong>${p.candidateName}</strong>,</p>
     <p>Congratulations! Your resume has been <strong>Shortlisted${scoreLine}</strong> for <strong>${p.jobTitle}</strong> at <strong>${p.companyName}</strong>.</p>
     <p>Open Jobscrafter to check interview updates or message the recruiter directly.</p>`,
  );
  const empHtml = wrapEmailHtml(
    'Candidate Shortlisted Confirmation',
    `<p>Hi <strong>${p.employerName}</strong>,</p>
     <p>Candidate <strong>${p.candidateName}</strong> has been shortlisted${scoreLine} for <strong>${p.jobTitle}</strong>.</p>
     <p><strong>Candidate Contact:</strong> ${p.candidateEmail || 'N/A'} | ${p.candidatePhone || 'N/A'}</p>`,
  );
  const [candidateEmail, employerEmail] = await Promise.all([
    sendEmail(p.candidateEmail || '', `Shortlisted: ${p.jobTitle} at ${p.companyName}`, candHtml),
    sendEmail(p.employerEmail || '', `Resume Shortlisted: ${p.candidateName}`, empHtml),
  ]);
  return { candidateEmail, employerEmail };
}

/** Interview Scheduled — Email BOTH Candidate & Employer */
export async function notifyInterviewBoth(
  p: ActivityNotifyParams & { date: string; mode: string; note?: string },
): Promise<EmailDeliveryReport> {
  const candHtml = wrapEmailHtml(
    'Interview Scheduled',
    `<p>Hi <strong>${p.candidateName}</strong>,</p>
     <p>Your <strong>${p.mode}</strong> interview for <strong>${p.jobTitle}</strong> at <strong>${p.companyName}</strong> is scheduled for:</p>
     <p><strong>${p.date}</strong></p>
     ${p.note ? `<p><strong>Instructions:</strong> ${p.note}</p>` : ''}`,
  );
  const empHtml = wrapEmailHtml(
    'Interview Confirmation',
    `<p>Hi <strong>${p.employerName}</strong>,</p>
     <p>Interview confirmed with <strong>${p.candidateName}</strong> for <strong>${p.jobTitle}</strong> on <strong>${p.date}</strong> (${p.mode}).</p>`,
  );
  const [candidateEmail, employerEmail] = await Promise.all([
    sendEmail(p.candidateEmail || '', `Interview Scheduled: ${p.jobTitle}`, candHtml),
    sendEmail(p.employerEmail || '', `Interview Confirmed: ${p.candidateName}`, empHtml),
  ]);
  return { candidateEmail, employerEmail };
}
