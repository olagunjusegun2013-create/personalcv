import { GoogleGenAI } from '@google/genai';
import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import https from 'https';
import nodemailer from 'nodemailer';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const RECIPIENT_EMAIL = (process.env.CONTACT_RECIPIENT_EMAIL || 'olagunjusegun2013@gmail.com').trim();
const RECIPIENT_WHATSAPP = (process.env.WHATSAPP_RECIPIENT_NUMBER || '2348035248655').replace(/\D/g, '');

interface RateEntry {
  count: number;
  resetAt: number;
}

const rateLimitMap = new Map<string, RateEntry>();
const aiRateLimitMap = new Map<string, RateEntry>();
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const AI_RATE_MAX_REQUESTS = 20;

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  for (const [key, entry] of rateLimitMap.entries()) {
    if (entry.resetAt <= now) {
      rateLimitMap.delete(key);
    }
  }

  const current = rateLimitMap.get(ip);
  if (!current) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true };
  }

  if (current.count >= RATE_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true };
}

function checkAiRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  for (const [key, entry] of aiRateLimitMap.entries()) {
    if (entry.resetAt <= now) {
      aiRateLimitMap.delete(key);
    }
  }

  const current = aiRateLimitMap.get(ip);
  if (!current) {
    aiRateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true };
  }

  if (current.count >= AI_RATE_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }

  current.count += 1;
  return { allowed: true };
}

// Node's built-in undici fetch can stall on proxied POSTs when NODE_USE_ENV_PROXY=1;
// route proxied Gemini POST calls through https.request so preload proxy hooks apply cleanly.
if (process.env.NODE_USE_ENV_PROXY === '1' && process.env.HTTPS_PROXY) {
  const originalFetch = globalThis.fetch.bind(globalThis);
  globalThis.fetch = async (input: string | URL | globalThis.Request, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.toString() : input.url;
    const method = (init?.method || (input instanceof Request ? input.method : 'GET')).toUpperCase();
    if (!url.includes('generativelanguage.googleapis.com') || method === 'GET') {
      return originalFetch(input, init);
    }

    const headersRecord: Record<string, string> = {};
    const headerSources = [
      input instanceof Request ? input.headers : undefined,
      init?.headers,
    ];
    for (const source of headerSources) {
      if (!source) continue;
      new Headers(source).forEach((value, key) => {
        headersRecord[key] = value;
      });
    }

    let bodyBuffer: Buffer | undefined;
    const rawBody = init?.body;
    if (typeof rawBody === 'string') {
      bodyBuffer = Buffer.from(rawBody, 'utf8');
    } else if (rawBody instanceof Uint8Array) {
      bodyBuffer = Buffer.from(rawBody);
    } else if (rawBody instanceof ArrayBuffer) {
      bodyBuffer = Buffer.from(rawBody);
    } else if (input instanceof Request && input.body) {
      bodyBuffer = Buffer.from(await input.clone().arrayBuffer());
    }

    if (bodyBuffer && !headersRecord['content-length'] && !headersRecord['Content-Length']) {
      headersRecord['Content-Length'] = String(bodyBuffer.length);
    }

    return new Promise<globalThis.Response>((resolve, reject) => {
      const req = https.request(url, { method, headers: headersRecord }, (res) => {
        const chunks: Buffer[] = [];
        res.on('data', (chunk) => chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk)));
        res.on('end', () => {
          const responseBuffer = Buffer.concat(chunks);
          const responseHeaders = new Headers();
          for (const [key, value] of Object.entries(res.headers)) {
            if (Array.isArray(value)) {
              for (const v of value) responseHeaders.append(key, v);
            } else if (typeof value === 'string') {
              responseHeaders.set(key, value);
            }
          }
          resolve(
            new Response(responseBuffer, {
              status: res.statusCode || 500,
              statusText: res.statusMessage || '',
              headers: responseHeaders,
            }),
          );
        });
      });

      req.on('error', reject);
      const signal = init?.signal || (input instanceof Request ? input.signal : undefined);
      if (signal) {
        if (signal.aborted) {
          req.destroy(new Error('The operation was aborted'));
          return;
        }
        signal.addEventListener('abort', () => req.destroy(new Error('The operation was aborted')), {
          once: true,
        });
      }

      if (bodyBuffer) {
        req.write(bodyBuffer);
      }
      req.end();
    });
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || isPlaceholderSecret(apiKey)) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: 15000,
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isPlaceholderSecret(val: string | undefined): boolean {
  if (!val) return true;
  const trimmed = val.trim();
  return (
    trimmed.length === 0 ||
    trimmed.startsWith('MY_') ||
    trimmed.includes('REPLACE_WITH') ||
    trimmed === 'undefined'
  );
}

function getEmailProviderConfig(): {
  provider: 'resend' | 'smtp' | 'unconfigured';
  resendApiKey?: string;
  resendFrom?: string;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPass?: string;
} {
  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  if (!isPlaceholderSecret(resendApiKey)) {
    return {
      provider: 'resend',
      resendApiKey,
      resendFrom: process.env.RESEND_FROM_EMAIL?.trim() || 'OLSTECH Portfolio <onboarding@resend.dev>',
    };
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpPort = Number(process.env.SMTP_PORT || '465');

  if (!isPlaceholderSecret(smtpHost) && !isPlaceholderSecret(smtpUser) && !isPlaceholderSecret(smtpPass)) {
    return {
      provider: 'smtp',
      smtpHost,
      smtpPort: Number.isFinite(smtpPort) ? smtpPort : 465,
      smtpUser,
      smtpPass,
    };
  }

  return { provider: 'unconfigured' };
}

function getWhatsAppProviderConfig(): {
  provider: 'meta' | 'twilio' | 'unconfigured';
  accessToken?: string;
  phoneNumberId?: string;
  templateName?: string;
  templateLang?: string;
  twilioAccountSid?: string;
  twilioAuthToken?: string;
  twilioFrom?: string;
} {
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN?.trim();
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (!isPlaceholderSecret(accessToken) && !isPlaceholderSecret(phoneNumberId)) {
    const rawTemplate = process.env.WHATSAPP_TEMPLATE_NAME?.trim();
    const rawLang = process.env.WHATSAPP_TEMPLATE_LANG?.trim();
    return {
      provider: 'meta',
      accessToken,
      phoneNumberId,
      templateName: !isPlaceholderSecret(rawTemplate) ? rawTemplate : undefined,
      templateLang: rawLang && !isPlaceholderSecret(rawLang) ? rawLang : 'en_US',
    };
  }

  const twilioAccountSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const twilioAuthToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const twilioFrom = process.env.TWILIO_WHATSAPP_FROM?.trim();
  if (
    !isPlaceholderSecret(twilioAccountSid) &&
    !isPlaceholderSecret(twilioAuthToken) &&
    !isPlaceholderSecret(twilioFrom)
  ) {
    return {
      provider: 'twilio',
      twilioAccountSid,
      twilioAuthToken,
      twilioFrom,
    };
  }

  return { provider: 'unconfigured' };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[+()\d\s-]+$/;
const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const RETRY_SECRET = process.env.CONTACT_RETRY_SECRET?.trim() || crypto.randomBytes(32).toString('hex');
const SUBMISSION_TTL_MS = 30 * 60 * 1000;
const MAX_SUBMISSION_RECORDS = 200;
const MAX_CHANNEL_RETRIES = 3;
const RETRY_RATE_MAX_REQUESTS = 10;
const OUTBOUND_TIMEOUT_MS = 12000;

interface ChannelDeliveryResult {
  ok: boolean;
  status: 'sent' | 'failed' | 'unconfigured';
  provider: 'resend' | 'smtp' | 'meta' | 'twilio' | 'unconfigured';
  messageId?: string;
  error?: string;
  errorCode?: string | number;
}

interface SanitizedInquiry {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  submittedAt: string;
  submittedAtDisplay: string;
}

interface StoredSubmission {
  submissionId: string;
  idempotencyKey?: string;
  inquiry: SanitizedInquiry;
  emailResult: ChannelDeliveryResult;
  whatsappResult: ChannelDeliveryResult;
  retries: number;
  createdAt: number;
  inFlight: boolean;
}

const contactSubmissions = new Map<string, StoredSubmission>();
const idempotencyIndex = new Map<string, string>();
const retryRateLimitMap = new Map<string, RateEntry>();

function cleanupSubmissions() {
  const now = Date.now();
  for (const [id, record] of contactSubmissions.entries()) {
    if (now - record.createdAt > SUBMISSION_TTL_MS) {
      contactSubmissions.delete(id);
      if (record.idempotencyKey) {
        idempotencyIndex.delete(record.idempotencyKey);
      }
    }
  }
  while (contactSubmissions.size > MAX_SUBMISSION_RECORDS) {
    const oldestKey = contactSubmissions.keys().next().value;
    if (!oldestKey) break;
    const oldest = contactSubmissions.get(oldestKey);
    contactSubmissions.delete(oldestKey);
    if (oldest?.idempotencyKey) {
      idempotencyIndex.delete(oldest.idempotencyKey);
    }
  }
}

function checkRetryRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  for (const [key, entry] of retryRateLimitMap.entries()) {
    if (entry.resetAt <= now) {
      retryRateLimitMap.delete(key);
    }
  }
  const current = retryRateLimitMap.get(ip);
  if (!current) {
    retryRateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return { allowed: true };
  }
  if (current.count >= RETRY_RATE_MAX_REQUESTS) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((current.resetAt - now) / 1000)),
    };
  }
  current.count += 1;
  return { allowed: true };
}

function signRetryToken(submissionId: string): string {
  return crypto.createHmac('sha256', RETRY_SECRET).update(submissionId).digest('hex');
}

function verifyRetryToken(submissionId: string, providedToken: string): boolean {
  if (!/^[0-9a-f]{64}$/i.test(providedToken)) return false;
  const expected = signRetryToken(submissionId);
  return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(providedToken, 'hex'));
}

function sanitizeSingleLine(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim();
}

function sanitizeMultiline(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim();
}

function sanitizeTemplateParam(value: string, maxLen: number): string {
  const flattened = value
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
  if (flattened.length <= maxLen) return flattened;
  return `${flattened.slice(0, maxLen - 3)}...`;
}

function formatNigeriaTimestamp(date: Date): string {
  try {
    return new Intl.DateTimeFormat('en-NG', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Africa/Lagos',
    }).format(date) + ' (WAT)';
  } catch {
    return date.toISOString();
  }
}

function logDeliveryOutcome(
  submissionId: string,
  channel: 'email' | 'whatsapp',
  result: ChannelDeliveryResult,
) {
  console.info(
    JSON.stringify({
      event: 'contact_delivery',
      submissionId,
      channel,
      provider: result.provider,
      status: result.status,
      ok: result.ok,
      hasMessageId: Boolean(result.messageId),
      errorCode: result.errorCode ?? null,
      timestamp: new Date().toISOString(),
    }),
  );
}

function formatWhatsAppNotification(inquiry: SanitizedInquiry): string {
  return [
    'NEW OLSTECH PORTFOLIO MESSAGE',
    '',
    `Name: ${inquiry.fullName}`,
    inquiry.email ? `Email: ${inquiry.email}` : 'Email: Not provided',
    `Phone: ${inquiry.phone || 'Not provided'}`,
    `Subject: ${inquiry.subject}`,
    `Date: ${inquiry.submittedAtDisplay}`,
    '',
    'Message:',
    inquiry.message,
    '',
    'Received through: OLSTECH Portfolio',
  ].join('\n');
}

function validatePhone(phone: string): string | null {
  if (!phone) return null;
  if (phone.length < 7 || phone.length > 20 || !PHONE_ALLOWED_REGEX.test(phone)) {
    return 'Please enter a valid phone number (7 to 20 characters, digits and +/spaces/hyphens only).';
  }
  const digitCount = phone.replace(/\D/g, '').length;
  if (digitCount < 7 || digitCount > 15) {
    return 'Please enter a valid phone number containing 7 to 15 digits.';
  }
  return null;
}

async function deliverEmail(inquiry: SanitizedInquiry): Promise<ChannelDeliveryResult> {
  const config = getEmailProviderConfig();
  if (config.provider === 'unconfigured') {
    return {
      ok: false,
      status: 'unconfigured',
      provider: 'unconfigured',
      error: 'Email delivery is not configured on the server yet (add RESEND_API_KEY or SMTP credentials).',
    };
  }

  const safeName = escapeHtml(inquiry.fullName);
  const safeEmail = escapeHtml(inquiry.email);
  const safePhone = escapeHtml(inquiry.phone || 'Not provided');
  const safeSubject = escapeHtml(inquiry.subject);
  const safeMessage = escapeHtml(inquiry.message).replace(/\n/g, '<br />');
  const safeTimestamp = escapeHtml(inquiry.submittedAtDisplay);

  const textBody = [
    'NEW OLSTECH PORTFOLIO MESSAGE',
    '----------------------------------------------------',
    `Name: ${inquiry.fullName}`,
    `Email: ${inquiry.email}`,
    `Phone: ${inquiry.phone || 'Not provided'}`,
    `Subject: ${inquiry.subject}`,
    `Submitted: ${inquiry.submittedAtDisplay} (${inquiry.submittedAt})`,
    '',
    'Message:',
    inquiry.message,
    '',
    'Received through: OLSTECH Portfolio',
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background: #101216; color: #F2F0EB; padding: 32px; border: 1px solid #263140;">
      <p style="font-size: 12px; letter-spacing: 0.14em; color: #398BFF; margin: 0 0 8px;">OLUSEGUN SAMSON {OLSTECH} — PORTFOLIO INQUIRY</p>
      <h2 style="margin: 0 0 20px; font-size: 20px; color: #F2F0EB;">${safeSubject}</h2>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px;">
        <tr>
          <td style="padding: 8px 0; color: #C4CBD3; width: 120px;">Visitor Name</td>
          <td style="padding: 8px 0; color: #F2F0EB;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #C4CBD3;">Reply Email</td>
          <td style="padding: 8px 0; color: #F2F0EB;">${safeEmail}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #C4CBD3;">Phone</td>
          <td style="padding: 8px 0; color: #F2F0EB;">${safePhone}</td>
        </tr>
        <tr>
          <td style="padding: 8px 0; color: #C4CBD3;">Submitted</td>
          <td style="padding: 8px 0; color: #C4CBD3;">${safeTimestamp}</td>
        </tr>
      </table>
      <div style="padding: 16px; background: #172331; border: 1px solid #263140; font-size: 14px; line-height: 1.6; color: #F2F0EB;">
        ${safeMessage}
      </div>
      <p style="margin: 18px 0 0; font-size: 12px; color: #C4CBD3;">Received through: OLSTECH Portfolio</p>
    </div>
  `;

  try {
    if (config.provider === 'resend' && config.resendApiKey) {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.resendApiKey}`,
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
        body: JSON.stringify({
          from: config.resendFrom,
          to: [RECIPIENT_EMAIL],
          reply_to: inquiry.email,
          subject: `[OLSTECH] ${inquiry.subject}`,
          text: textBody,
          html: htmlBody,
        }),
      });

      const resendData = (await resendRes.json().catch(() => ({}))) as {
        id?: string;
        message?: string;
        name?: string;
      };
      if (!resendRes.ok || !resendData.id) {
        return {
          ok: false,
          status: 'failed',
          provider: 'resend',
          errorCode: resendRes.status,
          error:
            resendData.message ||
            'Email service rejected the delivery request. Please verify RESEND_API_KEY and RESEND_FROM_EMAIL.',
        };
      }

      return {
        ok: true,
        status: 'sent',
        provider: 'resend',
        messageId: resendData.id,
      };
    }

    if (config.provider === 'smtp' && config.smtpHost && config.smtpUser && config.smtpPass) {
      const port = config.smtpPort || 465;
      const transporter = nodemailer.createTransport({
        host: config.smtpHost,
        port,
        secure: port === 465,
        connectionTimeout: OUTBOUND_TIMEOUT_MS,
        greetingTimeout: OUTBOUND_TIMEOUT_MS,
        socketTimeout: OUTBOUND_TIMEOUT_MS,
        auth: {
          user: config.smtpUser,
          pass: config.smtpPass,
        },
      });

      const info = await transporter.sendMail({
        from: `"OLSTECH Portfolio" <${config.smtpUser}>`,
        to: RECIPIENT_EMAIL,
        replyTo: `"${inquiry.fullName.replace(/"/g, '')}" <${inquiry.email}>`,
        subject: `[OLSTECH] ${inquiry.subject}`,
        text: textBody,
        html: htmlBody,
      });

      return {
        ok: true,
        status: 'sent',
        provider: 'smtp',
        messageId: info.messageId,
      };
    }

    return {
      ok: false,
      status: 'unconfigured',
      provider: 'unconfigured',
      error: 'Email delivery provider is not configured.',
    };
  } catch (error) {
    const err = error as { name?: string; code?: string };
    return {
      ok: false,
      status: 'failed',
      provider: config.provider,
      errorCode: err?.code || err?.name || 'NETWORK_ERROR',
      error:
        err?.name === 'TimeoutError'
          ? 'Email delivery timed out. Please retry.'
          : 'Could not reach the email delivery service. Please retry shortly.',
    };
  }
}

async function deliverWhatsApp(inquiry: SanitizedInquiry): Promise<ChannelDeliveryResult> {
  const waConfig = getWhatsAppProviderConfig();
  if (waConfig.provider === 'unconfigured') {
    return {
      ok: false,
      status: 'unconfigured',
      provider: 'unconfigured',
      error:
        'Automated WhatsApp notifications are not configured on the server yet (add WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID, or Twilio credentials).',
    };
  }

  const formattedBody = formatWhatsAppNotification(inquiry);

  try {
    if (waConfig.provider === 'meta' && waConfig.accessToken && waConfig.phoneNumberId) {
      const payload = waConfig.templateName
        ? {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: RECIPIENT_WHATSAPP,
            type: 'template',
            template: {
              name: waConfig.templateName,
              language: { code: waConfig.templateLang || 'en_US' },
              components: [
                {
                  type: 'body',
                  parameters: [
                    { type: 'text', text: sanitizeTemplateParam(inquiry.fullName, 100) },
                    { type: 'text', text: sanitizeTemplateParam(inquiry.email || 'Not provided', 160) },
                    { type: 'text', text: sanitizeTemplateParam(inquiry.phone || 'Not provided', 30) },
                    { type: 'text', text: sanitizeTemplateParam(inquiry.subject, 120) },
                    { type: 'text', text: sanitizeTemplateParam(inquiry.message, 900) },
                  ],
                },
              ],
            },
          }
        : {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to: RECIPIENT_WHATSAPP,
            type: 'text',
            text: { preview_url: false, body: formattedBody },
          };

      const metaRes = await fetch(
        `https://graph.facebook.com/v21.0/${encodeURIComponent(waConfig.phoneNumberId)}/messages`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${waConfig.accessToken}`,
            'Content-Type': 'application/json',
          },
          signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
          body: JSON.stringify(payload),
        },
      );

      const metaData = (await metaRes.json().catch(() => ({}))) as {
        messages?: Array<{ id?: string }>;
        error?: { message?: string; code?: number };
      };

      if (!metaRes.ok || !metaData.messages?.[0]?.id) {
        const metaCode = metaData.error?.code;
        const friendlyError =
          metaCode === 131047
            ? 'WhatsApp requires an approved message template outside the 24-hour window. Configure WHATSAPP_TEMPLATE_NAME on the server.'
            : metaData.error?.message || 'WhatsApp Cloud API rejected the notification request.';
        return {
          ok: false,
          status: 'failed',
          provider: 'meta',
          errorCode: metaCode ?? metaRes.status,
          error: friendlyError,
        };
      }

      return {
        ok: true,
        status: 'sent',
        provider: 'meta',
        messageId: metaData.messages[0].id,
      };
    }

    if (
      waConfig.provider === 'twilio' &&
      waConfig.twilioAccountSid &&
      waConfig.twilioAuthToken &&
      waConfig.twilioFrom
    ) {
      const authHeader = Buffer.from(
        `${waConfig.twilioAccountSid}:${waConfig.twilioAuthToken}`,
      ).toString('base64');
      const formParams = new URLSearchParams({
        From: waConfig.twilioFrom.startsWith('whatsapp:')
          ? waConfig.twilioFrom
          : `whatsapp:${waConfig.twilioFrom}`,
        To: `whatsapp:+${RECIPIENT_WHATSAPP}`,
        Body: formattedBody,
      });

      const twilioRes = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(waConfig.twilioAccountSid)}/Messages.json`,
        {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          signal: AbortSignal.timeout(OUTBOUND_TIMEOUT_MS),
          body: formParams.toString(),
        },
      );

      const twilioData = (await twilioRes.json().catch(() => ({}))) as {
        sid?: string;
        message?: string;
        code?: number;
      };
      if (!twilioRes.ok || !twilioData.sid) {
        return {
          ok: false,
          status: 'failed',
          provider: 'twilio',
          errorCode: twilioData.code ?? twilioRes.status,
          error: twilioData.message || 'Twilio WhatsApp API rejected the notification request.',
        };
      }

      return {
        ok: true,
        status: 'sent',
        provider: 'twilio',
        messageId: twilioData.sid,
      };
    }

    return {
      ok: false,
      status: 'unconfigured',
      provider: 'unconfigured',
      error: 'WhatsApp notification provider is not configured.',
    };
  } catch (error) {
    const err = error as { name?: string; code?: string };
    return {
      ok: false,
      status: 'failed',
      provider: waConfig.provider,
      errorCode: err?.code || err?.name || 'NETWORK_ERROR',
      error:
        err?.name === 'TimeoutError'
          ? 'WhatsApp notification timed out. Please retry.'
          : 'Could not reach the WhatsApp notification service. Please retry shortly.',
    };
  }
}

function buildContactResponsePayload(
  record: StoredSubmission,
  fallbackWhatsAppLink: string,
): {
  statusCode: number;
  body: Record<string, unknown>;
} {
  const emailOk = record.emailResult.ok;
  const waOk = record.whatsappResult.ok;
  const overall = emailOk && waOk ? 'delivered' : emailOk || waOk ? 'partial' : 'failed';

  const channels = {
    email: {
      ok: record.emailResult.ok,
      status: record.emailResult.status,
      provider: record.emailResult.provider,
      messageId: record.emailResult.messageId,
      error: record.emailResult.error,
    },
    whatsapp: {
      ok: record.whatsappResult.ok,
      status: record.whatsappResult.status,
      provider: record.whatsappResult.provider,
      messageId: record.whatsappResult.messageId,
      error: record.whatsappResult.error,
    },
  };

  if (overall === 'delivered') {
    return {
      statusCode: 200,
      body: {
        ok: true,
        overall,
        submissionId: record.submissionId,
        channels,
        message: `Your message was delivered to both email (${RECIPIENT_EMAIL}) and WhatsApp (+${RECIPIENT_WHATSAPP}).`,
      },
    };
  }

  if (overall === 'partial') {
    const partialMsg = emailOk
      ? `Your message was delivered to email (${RECIPIENT_EMAIL}), but the automatic WhatsApp notification could not be sent.`
      : `Your WhatsApp notification was sent (+${RECIPIENT_WHATSAPP}), but email delivery to ${RECIPIENT_EMAIL} could not be completed.`;

    return {
      statusCode: 207,
      body: {
        ok: false,
        overall,
        submissionId: record.submissionId,
        retryToken: signRetryToken(record.submissionId),
        channels,
        fallbackWhatsAppLink: waOk ? undefined : fallbackWhatsAppLink,
        message: partialMsg,
        error: partialMsg,
      },
    };
  }

  const bothUnconfigured =
    record.emailResult.status === 'unconfigured' && record.whatsappResult.status === 'unconfigured';

  return {
    statusCode: bothUnconfigured ? 503 : 502,
    body: {
      ok: false,
      overall,
      configRequired: bothUnconfigured,
      submissionId: record.submissionId,
      retryToken: bothUnconfigured ? undefined : signRetryToken(record.submissionId),
      channels,
      fallbackWhatsAppLink,
      error: bothUnconfigured
        ? 'Neither automated email nor WhatsApp delivery is configured on the server yet. No notification was sent.'
        : 'Both email and WhatsApp delivery failed. No notification was confirmed.',
    },
  };
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/contact/status', (_req: Request, res: Response) => {
    const emailConfig = getEmailProviderConfig();
    const waConfig = getWhatsAppProviderConfig();

    const emailSetupInstructions =
      emailConfig.provider === 'unconfigured'
        ? [
            'Resend (recommended): set RESEND_API_KEY and a verified RESEND_FROM_EMAIL.',
            'Or SMTP (e.g., Gmail App Password): set SMTP_HOST, SMTP_PORT (465), SMTP_USER, and SMTP_PASS.',
          ]
        : [];

    const whatsappSetupInstructions =
      waConfig.provider === 'unconfigured'
        ? [
            'Meta WhatsApp Cloud API (recommended): set WHATSAPP_ACCESS_TOKEN, WHATSAPP_PHONE_NUMBER_ID, and WHATSAPP_TEMPLATE_NAME (plus optional WHATSAPP_TEMPLATE_LANG).',
            'Or Twilio WhatsApp API: set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_WHATSAPP_FROM.',
          ]
        : waConfig.provider === 'meta' && !waConfig.templateName
          ? [
              'Meta WhatsApp Cloud API is set, but WHATSAPP_TEMPLATE_NAME is blank — WhatsApp requires an approved template to deliver alerts outside the 24-hour customer care window.',
            ]
          : [];

    const setupInstructions = [...emailSetupInstructions, ...whatsappSetupInstructions];

    res.status(200).json({
      configured: emailConfig.provider !== 'unconfigured',
      provider: emailConfig.provider,
      recipient: RECIPIENT_EMAIL,
      whatsappConfigured: waConfig.provider !== 'unconfigured',
      whatsappProvider: waConfig.provider,
      whatsappTemplateConfigured: Boolean(waConfig.provider === 'meta' && waConfig.templateName),
      whatsappRecipient: RECIPIENT_WHATSAPP,
      databaseConfigured: false,
      aiConfigured: Boolean(getGeminiClient()),
      setupInstructions: setupInstructions.length > 0 ? setupInstructions : undefined,
    });
  });

const CHAT_SYSTEM_INSTRUCTION = `You are the portfolio assistant chatbot for Olusegun Samson (OLSTECH — Digital & Engineering Design).
Answer visitor questions accurately, concisely, and professionally using only the verified portfolio facts below:
- Identity: Olusegun Samson (OLSTECH), a developing multidisciplinary practitioner based in Nigeria (available for remote and hybrid collaboration).
- Five Disciplines:
  1. Web Development (responsive websites, HTML, CSS, UX/UI structure, e-commerce and web app concepts).
  2. Artificial Intelligence & AI Operations (AI tools, vibe coding, AI-assisted development, n8n workflow automation).
  3. Architectural Design & BIM (Autodesk Revit fundamentals, BIM workflows, floor plans, elevations, 3D spatial modelling).
  4. Industrial & Mechanical Drawing (AutoCAD 2D/3D technical drafting, mechanical component drawing, engineering concepts).
  5. Graphic Design & CNC (visual composition, typography, layout, CNC design & vector engraving concepts).
- Recorded Projects (11 total):
  1. MyBATA — Leather marketplace (Pending Confirmation)
  2. MINISTORE — WhatsApp shopping website (Pending Confirmation)
  3. LUXFashion — Luxury fashion e-commerce platform (Live at https://luxfashion.base44.app · GitHub: https://github.com/olagunjusegun2013-create/lux_brand)
  4. Delivery Management System — Logistics operations, customer portal, and driver suite (Live at https://dmslogistic.vercel.app · GitHub: https://github.com/olagunjusegun2013-create/DMS_logistics)
  5. Veloce Fintech — Neo-fintech precision banking web app (Live at https://veloce-app-nine.vercel.app · GitHub: https://github.com/olagunjusegun2013-create/veloce_app)
  6. PremierNews — Digital news and newsletter platform (Live at https://premiernews.vercel.app · GitHub: https://github.com/olagunjusegun2013-create/premiernews)
  7. TaskFlow — Task management application concept (Concept)
  8. MyTrip — Flight discovery and search platform (Live at https://mytrip-roan.vercel.app · GitHub: https://github.com/olagunjusegun2013-create/metric)
  9. Catering Website — Catering and menu management platform (Pending Confirmation)
  10. VOGUE HOUSE — Contemporary Nigerian fashion e-commerce storefront (Live at https://vogue-house.vercel.app · GitHub: https://github.com/olagunjusegun2013-create/vogue_house)
  11. Lumen House — Photography studio website with gallery and filterable catalog (Live at https://landingpage-eta-nine-67.vercel.app · GitHub: https://github.com/olagunjusegun2013-create/landing_page)
- Direct Contact: Phone/WhatsApp 08035248655 (+2348035248655), Email olagunjusegun2013@gmail.com.
Rules: Never claim finished mastery where Olusegun describes himself as a developing practitioner. Never invent live URLs, testimonials, completed client metrics, or confirm projects marked Pending Confirmation or Concept as shipped. Keep replies helpful, concise (under ~120 words unless asked for details), and offer to connect visitors via the contact form, email, or WhatsApp when they want to discuss work.`;

interface ChatSessionEntry {
  inputHistory: Array<Record<string, unknown>>;
  updatedAt: number;
}

const chatSessions = new Map<string, ChatSessionEntry>();
const CHAT_SESSION_TTL_MS = 60 * 60 * 1000;
const MAX_CHAT_SESSIONS = 100;

function cleanupChatSessions() {
  const now = Date.now();
  for (const [id, session] of chatSessions.entries()) {
    if (now - session.updatedAt > CHAT_SESSION_TTL_MS) {
      chatSessions.delete(id);
    }
  }
  while (chatSessions.size > MAX_CHAT_SESSIONS) {
    const oldestKey = chatSessions.keys().next().value;
    if (!oldestKey) break;
    chatSessions.delete(oldestKey);
  }
}

  app.post('/api/ai/chat', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ ok: false, error: 'Invalid request payload.' });
        return;
      }

      const message = typeof body.message === 'string' ? body.message.trim() : '';
      const requestedSessionId = typeof body.sessionId === 'string' ? body.sessionId.trim() : '';

      if (message.length < 1 || message.length > 1000) {
        res.status(400).json({
          ok: false,
          error: 'Please enter a message between 1 and 1000 characters.',
        });
        return;
      }

      const clientIp = getClientIp(req);
      const rate = checkAiRateLimit(clientIp);
      if (!rate.allowed) {
        res.status(429).json({
          ok: false,
          error: `Chat rate limit reached. Please wait ${rate.retryAfterSec} seconds and try again.`,
        });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          ok: false,
          error: 'The chatbot requires a valid GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      cleanupChatSessions();

      let sessionId = requestedSessionId;
      let session = sessionId ? chatSessions.get(sessionId) : undefined;
      if (!session) {
        sessionId = crypto.randomUUID();
        session = { inputHistory: [], updatedAt: Date.now() };
      }

      const userTurn = {
        type: 'user_input',
        content: [{ type: 'text', text: message }],
      };

      const nextInput = [...session.inputHistory, userTurn];

      const interaction = await ai.interactions.create({
        model: 'gemini-4-hydrogen',
        input: nextInput as never,
        system_instruction: CHAT_SYSTEM_INSTRUCTION,
        generation_config: { thinking_level: 'low' },
        store: false,
      });

      const reply = interaction.output_text?.trim() || '';
      if (!reply) {
        res.status(502).json({
          ok: false,
          error: 'The chatbot returned an empty response. Please try asking again.',
        });
        return;
      }

      const modelSteps = Array.isArray(interaction.steps)
        ? (interaction.steps as Array<Record<string, unknown>>)
        : [];

      const updatedHistory = [...nextInput, ...modelSteps].slice(-24);
      chatSessions.set(sessionId, {
        inputHistory: updatedHistory,
        updatedAt: Date.now(),
      });

      res.status(200).json({
        ok: true,
        sessionId,
        reply,
      });
    } catch (error: unknown) {
      const errMsg = error instanceof Error ? error.message : 'Failed to reach chatbot.';
      const lower = errMsg.toLowerCase();
      if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
        res.status(502).json({
          ok: false,
          error: 'Gemini API access could not be verified. Please check GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }
      if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('rate limit')) {
        res.status(429).json({
          ok: false,
          error:
            'Chatbot quota has been reached for now. Please try again shortly, check Settings > Secrets, or reach Olusegun via Email or WhatsApp.',
        });
        return;
      }
      if (lower.includes('503') || lower.includes('service_unavailable') || lower.includes('high demand')) {
        res.status(503).json({
          ok: false,
          error: 'The AI service is temporarily busy. Please retry in a moment or use Email/WhatsApp directly.',
        });
        return;
      }
      console.error('Chatbot endpoint error:', error);
      res.status(500).json({
        ok: false,
        error: 'Unable to respond right now. Please try again or use the contact form.',
      });
    }
  });

  app.post('/api/contact', async (req: Request, res: Response) => {
    try {
      cleanupSubmissions();

      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ ok: false, error: 'Invalid request payload.' });
        return;
      }

      // Honeypot field for automated spam bots
      const honeypot = sanitizeSingleLine(body.companyWebsite);
      if (honeypot.length > 0) {
        res.status(400).json({ ok: false, error: 'Submission rejected by spam filter.' });
        return;
      }

      // Timing-based bot check
      if (typeof body.formLoadedAt === 'number') {
        const elapsed = Date.now() - body.formLoadedAt;
        if (elapsed >= 0 && elapsed < 1200) {
          res.status(400).json({ ok: false, error: 'Please take a moment to complete the form before submitting.' });
          return;
        }
      }

      const fullName = sanitizeSingleLine(body.fullName);
      const email = sanitizeSingleLine(body.email);
      const phone = sanitizeSingleLine(body.phone);
      const subject = sanitizeSingleLine(body.subject);
      const message = sanitizeMultiline(body.message);
      const rawIdempotencyKey = sanitizeSingleLine(body.idempotencyKey);
      const idempotencyKey = UUID_REGEX.test(rawIdempotencyKey) ? rawIdempotencyKey : undefined;

      if (fullName.length < 2 || fullName.length > 100) {
        res.status(400).json({ ok: false, error: 'Please enter your full name (2 to 100 characters).' });
        return;
      }
      if (!EMAIL_REGEX.test(email) || email.length > 254) {
        res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
        return;
      }
      const phoneError = validatePhone(phone);
      if (phoneError) {
        res.status(400).json({ ok: false, error: phoneError });
        return;
      }
      if (subject.length < 2 || subject.length > 160) {
        res.status(400).json({ ok: false, error: 'Please enter a concise subject (2 to 160 characters).' });
        return;
      }
      if (message.length < 10 || message.length > 4000) {
        res.status(400).json({ ok: false, error: 'Please enter a message between 10 and 4000 characters.' });
        return;
      }

      // Deduplicate accidental double submissions using idempotencyKey
      if (idempotencyKey) {
        const existingId = idempotencyIndex.get(idempotencyKey);
        const existing = existingId ? contactSubmissions.get(existingId) : undefined;
        if (existing) {
          if (existing.inFlight) {
            res.status(409).json({
              ok: false,
              error: 'Your submission is already being processed. Please wait a moment.',
            });
            return;
          }
          const fallbackLink = `https://wa.me/${RECIPIENT_WHATSAPP}?text=${encodeURIComponent(
            formatWhatsAppNotification(existing.inquiry),
          )}`;
          const replay = buildContactResponsePayload(existing, fallbackLink);
          res.status(replay.statusCode).json(replay.body);
          return;
        }
      }

      // Check rate limit after basic validation and idempotency lookup
      const clientIp = getClientIp(req);
      const rate = checkRateLimit(clientIp);
      if (!rate.allowed) {
        res.status(429).json({
          ok: false,
          error: `Too many submissions from this address. Please wait ${rate.retryAfterSec} seconds and try again.`,
        });
        return;
      }

      const now = new Date();
      const inquiry: SanitizedInquiry = {
        fullName,
        email,
        phone,
        subject,
        message,
        submittedAt: now.toISOString(),
        submittedAtDisplay: formatNigeriaTimestamp(now),
      };

      const submissionId = crypto.randomUUID();
      const pendingRecord: StoredSubmission = {
        submissionId,
        idempotencyKey,
        inquiry,
        emailResult: { ok: false, status: 'unconfigured', provider: 'unconfigured' },
        whatsappResult: { ok: false, status: 'unconfigured', provider: 'unconfigured' },
        retries: 0,
        createdAt: Date.now(),
        inFlight: true,
      };
      contactSubmissions.set(submissionId, pendingRecord);
      if (idempotencyKey) {
        idempotencyIndex.set(idempotencyKey, submissionId);
      }

      const [emailResult, whatsappResult] = await Promise.all([
        deliverEmail(inquiry),
        deliverWhatsApp(inquiry),
      ]);

      pendingRecord.emailResult = emailResult;
      pendingRecord.whatsappResult = whatsappResult;
      pendingRecord.inFlight = false;

      logDeliveryOutcome(submissionId, 'email', emailResult);
      logDeliveryOutcome(submissionId, 'whatsapp', whatsappResult);

      const fallbackWhatsAppLink = `https://wa.me/${RECIPIENT_WHATSAPP}?text=${encodeURIComponent(
        formatWhatsAppNotification(inquiry),
      )}`;
      const responsePayload = buildContactResponsePayload(pendingRecord, fallbackWhatsAppLink);
      res.status(responsePayload.statusCode).json(responsePayload.body);
    } catch (error) {
      console.error('Contact endpoint error:', error instanceof Error ? error.name : 'UnknownError');
      res.status(500).json({
        ok: false,
        error: 'An unexpected server error occurred while attempting to deliver your message.',
      });
    }
  });

  app.post('/api/contact/retry', async (req: Request, res: Response) => {
    try {
      cleanupSubmissions();

      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ ok: false, error: 'Invalid retry payload.' });
        return;
      }

      const submissionId = sanitizeSingleLine(body.submissionId);
      const retryToken = sanitizeSingleLine(body.retryToken);
      const channel = body.channel === 'email' || body.channel === 'whatsapp' ? body.channel : null;

      if (!UUID_REGEX.test(submissionId) || !channel || !verifyRetryToken(submissionId, retryToken)) {
        res.status(403).json({ ok: false, error: 'Invalid or expired retry token.' });
        return;
      }

      const clientIp = getClientIp(req);
      const rate = checkRetryRateLimit(clientIp);
      if (!rate.allowed) {
        res.status(429).json({
          ok: false,
          error: `Too many retry attempts. Please wait ${rate.retryAfterSec} seconds and try again.`,
        });
        return;
      }

      const record = contactSubmissions.get(submissionId);
      if (!record) {
        res.status(404).json({
          ok: false,
          error: 'This submission has expired from memory. Please submit the form again.',
        });
        return;
      }

      if (record.inFlight) {
        res.status(409).json({
          ok: false,
          error: 'A delivery attempt is already in progress for this message.',
        });
        return;
      }

      const fallbackWhatsAppLink = `https://wa.me/${RECIPIENT_WHATSAPP}?text=${encodeURIComponent(
        formatWhatsAppNotification(record.inquiry),
      )}`;

      // Guarantee idempotency: never re-send a channel that already succeeded
      if (channel === 'email' && record.emailResult.ok) {
        const replay = buildContactResponsePayload(record, fallbackWhatsAppLink);
        res.status(replay.statusCode).json(replay.body);
        return;
      }
      if (channel === 'whatsapp' && record.whatsappResult.ok) {
        const replay = buildContactResponsePayload(record, fallbackWhatsAppLink);
        res.status(replay.statusCode).json(replay.body);
        return;
      }

      if (record.retries >= MAX_CHANNEL_RETRIES) {
        res.status(429).json({
          ok: false,
          error: 'Maximum retry attempts reached for this submission. Please use direct Email or WhatsApp.',
        });
        return;
      }

      record.retries += 1;
      record.inFlight = true;
      try {
        if (channel === 'email') {
          record.emailResult = await deliverEmail(record.inquiry);
          logDeliveryOutcome(submissionId, 'email', record.emailResult);
        } else {
          record.whatsappResult = await deliverWhatsApp(record.inquiry);
          logDeliveryOutcome(submissionId, 'whatsapp', record.whatsappResult);
        }
      } finally {
        record.inFlight = false;
      }

      const responsePayload = buildContactResponsePayload(record, fallbackWhatsAppLink);
      res.status(responsePayload.statusCode).json(responsePayload.body);
    } catch (error) {
      console.error('Contact retry endpoint error:', error instanceof Error ? error.name : 'UnknownError');
      res.status(500).json({
        ok: false,
        error: 'An unexpected server error occurred while retrying delivery.',
      });
    }
  });

  app.post('/api/whatsapp', async (req: Request, res: Response) => {
    try {
      const body = req.body as Record<string, unknown> | undefined;
      if (!body || typeof body !== 'object') {
        res.status(400).json({ ok: false, error: 'Invalid request payload.' });
        return;
      }

      const honeypot = sanitizeSingleLine(body.companyWebsite);
      if (honeypot.length > 0) {
        res.status(400).json({ ok: false, error: 'Submission rejected by spam filter.' });
        return;
      }

      if (typeof body.formLoadedAt === 'number') {
        const elapsed = Date.now() - body.formLoadedAt;
        if (elapsed >= 0 && elapsed < 1200) {
          res.status(400).json({ ok: false, error: 'Please take a moment to complete the form before submitting.' });
          return;
        }
      }

      const fullName = sanitizeSingleLine(body.fullName);
      const email = sanitizeSingleLine(body.email);
      const phone = sanitizeSingleLine(body.phone);
      const subject = sanitizeSingleLine(body.subject);
      const message = sanitizeMultiline(body.message);

      if (fullName.length < 2 || fullName.length > 100) {
        res.status(400).json({ ok: false, error: 'Please enter your full name (2 to 100 characters).' });
        return;
      }
      if (email.length > 0 && (!EMAIL_REGEX.test(email) || email.length > 254)) {
        res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
        return;
      }
      const phoneError = validatePhone(phone);
      if (phoneError) {
        res.status(400).json({ ok: false, error: phoneError });
        return;
      }
      if (subject.length < 2 || subject.length > 160) {
        res.status(400).json({ ok: false, error: 'Please enter a concise subject (2 to 160 characters).' });
        return;
      }
      if (message.length < 10 || message.length > 4000) {
        res.status(400).json({ ok: false, error: 'Please enter a message between 10 and 4000 characters.' });
        return;
      }

      const clientIp = getClientIp(req);
      const rate = checkRateLimit(clientIp);
      if (!rate.allowed) {
        res.status(429).json({
          ok: false,
          error: `Too many submissions from this address. Please wait ${rate.retryAfterSec} seconds and try again.`,
        });
        return;
      }

      const now = new Date();
      const inquiry: SanitizedInquiry = {
        fullName,
        email,
        phone,
        subject,
        message,
        submittedAt: now.toISOString(),
        submittedAtDisplay: formatNigeriaTimestamp(now),
      };

      const submissionId = crypto.randomUUID();
      const result = await deliverWhatsApp(inquiry);
      logDeliveryOutcome(submissionId, 'whatsapp', result);

      const fallbackLink = `https://wa.me/${RECIPIENT_WHATSAPP}?text=${encodeURIComponent(
        formatWhatsAppNotification(inquiry),
      )}`;

      if (result.ok) {
        res.status(200).json({
          ok: true,
          provider: result.provider,
          messageId: result.messageId,
          message: `Your inquiry has been delivered to WhatsApp (+${RECIPIENT_WHATSAPP}).`,
        });
        return;
      }

      res.status(result.status === 'unconfigured' ? 503 : 502).json({
        ok: false,
        configRequired: result.status === 'unconfigured',
        fallbackLink,
        error: result.error || 'WhatsApp notification could not be sent.',
      });
    } catch (error) {
      console.error('WhatsApp endpoint error:', error instanceof Error ? error.name : 'UnknownError');
      res.status(500).json({
        ok: false,
        error: 'An unexpected server error occurred while attempting to send via WhatsApp.',
      });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`OLSTECH Portfolio server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
