import { NextResponse } from 'next/server';
import { site } from '@/lib/site';

/**
 * Receives the contact form and emails it to the studio inbox through Resend
 * (https://resend.com), so a visitor never has to leave the site.
 *
 * Environment:
 *   RESEND_API_KEY      required — a Resend API key.
 *   CONTACT_TO_EMAIL    optional — where enquiries go. Defaults to site.email.
 *   CONTACT_FROM_EMAIL  optional — the sender, e.g. "VRAZEAL <website@vrazeal.in>".
 *                       Verify the sender domain in Resend before deployment.
 */

export const dynamic = 'force-dynamic';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^\+?[\d\s().-]{7,20}$/;

/** Best effort only: per server instance, which is enough to blunt a burst. */
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

function limited(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((at) => now - at < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > MAX_PER_WINDOW;
}

function text(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}

const fail = (status: number, error: string) => NextResponse.json({ ok: false, error }, { status });

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail(400, 'Something went wrong reading the form. Please try again.');
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) return fail(400, 'Please check the form and try again.');

  // Bots fill every field, including the one people never see. Tell them it worked.
  if (text(body.website, 200)) return NextResponse.json({ ok: true });

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (limited(ip)) return fail(429, 'Too many messages in a short time. Please try again in a few minutes.');

  const name = text(body.name, 120);
  const email = text(body.email, 200);
  const phone = text(body.phone, 40);
  const company = text(body.company, 160);
  const details = text(body.details, 5000);
  const services = Array.isArray(body.services)
    ? body.services.filter((s): s is string => typeof s === 'string').slice(0, 10).map((s) => s.slice(0, 60))
    : [];

  if (!name) return fail(400, 'Please add your name.');
  if (!EMAIL.test(email)) return fail(400, 'Please enter a valid email address.');
  if (phone && (!PHONE.test(phone) || phone.replace(/\D/g, '').length < 7)) return fail(400, 'Please enter a valid phone number.');
  if (!details) return fail(400, 'Please tell us a little about the project.');

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error('[contact] RESEND_API_KEY is not set — enquiry not sent.');
    return fail(503, 'Our form is offline for a moment.');
  }

  const rows: [string, string][] = [
    ['Name', name],
    ['Email', email],
    ...(phone ? ([['Phone', phone]] as [string, string][]) : []),
    ...(company ? ([['Company', company]] as [string, string][]) : []),
    ...(services.length ? ([['Interested in', services.join(', ')]] as [string, string][]) : []),
  ];
  const subject = `New project enquiry — ${company || name}`.replace(/[\r\n]+/g, ' ');
  const plain = `${rows.map(([k, v]) => `${k}: ${v}`).join('\n')}\n\n${details}`;
  const html = `<table style="font:14px/1.5 -apple-system,Segoe UI,sans-serif;border-collapse:collapse">${rows
    .map(
      ([k, v]) =>
        `<tr><td style="padding:4px 16px 4px 0;color:#666;vertical-align:top">${k}</td><td style="padding:4px 0">${escapeHtml(v)}</td></tr>`,
    )
    .join('')}</table><p style="font:15px/1.6 -apple-system,Segoe UI,sans-serif;white-space:pre-wrap;margin-top:20px">${escapeHtml(details)}</p>`;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || 'VRAZEAL Website <website@vrazeal.in>',
        to: [process.env.CONTACT_TO_EMAIL || site.email],
        reply_to: email,
        subject,
        text: plain,
        html,
      }),
    });
    if (!response.ok) {
      console.error('[contact] Resend rejected the email', response.status, await response.text());
      return fail(502, 'We could not send your message just now.');
    }
  } catch (error) {
    console.error('[contact] Could not reach Resend', error);
    return fail(502, 'We could not send your message just now.');
  }

  return NextResponse.json({ ok: true });
}
