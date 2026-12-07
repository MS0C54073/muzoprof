import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';

interface OrderRequestData {
  name: string;
  email?: string;
  phone?: string;
  details: string;
  attachmentUrl?: string;
  attachmentName?: string;
}

const MAX_NAME = 120;
const MAX_EMAIL = 254;
const MAX_PHONE = 40;
const MAX_DETAILS = 5000;
const MAX_ATTACHMENT_NAME = 200;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  let data: OrderRequestData;

  try {
    data = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, message: 'Invalid JSON payload.' },
      { status: 400 }
    );
  }

  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim() : '';
  const phone = typeof data.phone === 'string' ? data.phone.trim() : '';
  const details = typeof data.details === 'string' ? data.details.trim() : '';
  const attachmentUrl =
    typeof data.attachmentUrl === 'string' ? data.attachmentUrl.trim() : '';
  const attachmentName =
    typeof data.attachmentName === 'string' ? data.attachmentName.trim() : '';
  const orderId = `guest-request-${Date.now()}`;

  if (!name || !details) {
    return NextResponse.json(
      { success: false, message: 'Name and project details are required.' },
      { status: 400 }
    );
  }

  if (!email && !phone) {
    return NextResponse.json(
      { success: false, message: 'An email or phone number is required.' },
      { status: 400 }
    );
  }

  if (
    name.length > MAX_NAME ||
    email.length > MAX_EMAIL ||
    phone.length > MAX_PHONE ||
    details.length > MAX_DETAILS ||
    attachmentName.length > MAX_ATTACHMENT_NAME
  ) {
    return NextResponse.json(
      { success: false, message: 'One or more fields exceed the allowed length.' },
      { status: 400 }
    );
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { success: false, message: 'Please provide a valid email address.' },
      { status: 400 }
    );
  }

  if (attachmentUrl && !isHttpUrl(attachmentUrl)) {
    return NextResponse.json(
      { success: false, message: 'Attachment URL must be a valid http(s) link.' },
      { status: 400 }
    );
  }

  const resendApiKey = process.env.RESEND_API_KEY;
  if (!resendApiKey) {
    console.warn('RESEND_API_KEY not set. Email notifications are disabled.');
    return NextResponse.json({
      success: true,
      orderId,
      message: 'Request noted, but email notification is disabled on server.',
    });
  }

  const resend = new Resend(resendApiKey);
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safePhone = escapeHtml(phone);
  const safeDetails = escapeHtml(details).replace(/\n/g, '<br>');
  const safeAttachmentName = escapeHtml(attachmentName || 'View Attachment');
  const safeAttachmentUrl = attachmentUrl ? escapeHtml(attachmentUrl) : '';

  const emailSubjectTemplate =
    process.env.EMAIL_SUBJECT_TEMPLATE || 'New Project Request from {{name}}';
  const emailBodyTemplate =
    process.env.EMAIL_BODY_TEMPLATE ||
    `
    <h1>New Project Request</h1>
    <p>You have received a new project request. See the details below:</p>
    <ul>
        <li><strong>Name:</strong> {{name}}</li>
        {{email}}
        {{phone}}
    </ul>
    <h2>Details:</h2>
    <p>{{details}}</p>
    {{attachment}}
    <hr>
    <p>Request ID: {{orderId}}</p>
  `;

  try {
    const subject = emailSubjectTemplate.replace(/\{\{name\}\}/g, safeName);
    const emailBody = emailBodyTemplate
      .replace(/\{\{name\}\}/g, safeName)
      .replace(
        /\{\{email\}\}/g,
        safeEmail ? `<li><strong>Email:</strong> ${safeEmail}</li>` : ''
      )
      .replace(
        /\{\{phone\}\}/g,
        safePhone ? `<li><strong>Phone:</strong> ${safePhone}</li>` : ''
      )
      .replace(/\{\{details\}\}/g, safeDetails)
      .replace(
        /\{\{attachment\}\}/g,
        safeAttachmentUrl
          ? `<p><strong>Attachment:</strong> <a href="${safeAttachmentUrl}" target="_blank" rel="noopener noreferrer">${safeAttachmentName}</a></p>`
          : ''
      )
      .replace(/\{\{orderId\}\}/g, escapeHtml(orderId));

    const { data: emailData, error: emailError } = await resend.emails.send({
      from: 'Project Request <noreply@muzos.dev>',
      to: ['musondasalim@gmail.com'],
      subject,
      html: emailBody,
    });

    if (emailError) {
      console.error('Resend API error:', emailError);
      return NextResponse.json({
        success: true,
        orderId,
        message: 'Request received, but failed to send email notification.',
      });
    }

    console.log(`Email notification sent successfully. Email ID: ${emailData?.id}`);
  } catch (error) {
    console.error('Error sending email notification:', error);
    return NextResponse.json({
      success: true,
      orderId,
      message: 'Request received, but an unexpected error occurred while sending email.',
    });
  }

  return NextResponse.json({
    success: true,
    orderId,
    message: 'Your request has been submitted successfully!',
  });
}
