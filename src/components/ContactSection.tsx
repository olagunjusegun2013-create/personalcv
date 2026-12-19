import {
  AlertCircle,
  AlertTriangle,
  Bot,
  CheckCircle2,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  RefreshCw,
  Send,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { CONTACT_INFO } from '../data/portfolioData';

interface ContactSectionProps {
  prefilledSubject?: string;
  onOpenChatbot?: () => void;
}

interface DeliveryStatusResponse {
  configured: boolean;
  provider: 'resend' | 'smtp' | 'unconfigured';
  recipient: string;
  whatsappConfigured?: boolean;
  whatsappProvider?: 'meta' | 'twilio' | 'unconfigured';
  whatsappTemplateConfigured?: boolean;
  whatsappRecipient?: string;
  databaseConfigured?: boolean;
  setupInstructions?: string[];
}

interface ChannelOutcome {
  ok: boolean;
  status: 'sent' | 'failed' | 'unconfigured';
  provider: 'resend' | 'smtp' | 'meta' | 'twilio' | 'unconfigured';
  messageId?: string;
  error?: string;
}

interface ContactApiResponse {
  ok?: boolean;
  overall?: 'delivered' | 'partial' | 'failed';
  configRequired?: boolean;
  submissionId?: string;
  retryToken?: string;
  channels?: {
    email: ChannelOutcome;
    whatsapp: ChannelOutcome;
  };
  fallbackWhatsAppLink?: string;
  message?: string;
  error?: string;
}

type SubmitBannerState = {
  type: 'idle' | 'success' | 'partial' | 'error';
  text: string;
  channels?: {
    email: ChannelOutcome;
    whatsapp: ChannelOutcome;
  };
  submissionId?: string;
  retryToken?: string;
  fallbackWhatsAppLink?: string;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ALLOWED_REGEX = /^[+()\d\s-]+$/;

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function formatChannelBadge(outcome: ChannelOutcome): { label: string; colorClass: string } {
  if (outcome.ok) {
    return { label: 'Sent', colorClass: 'text-[#398BFF]' };
  }
  if (outcome.status === 'unconfigured') {
    return { label: 'Not configured', colorClass: 'text-[#F28B32]' };
  }
  return { label: 'Failed', colorClass: 'text-[#F28B32]' };
}

export function ContactSection({ prefilledSubject, onOpenChatbot }: ContactSectionProps) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [companyWebsite, setCompanyWebsite] = useState(''); // Honeypot
  const formLoadedAtRef = useRef<number>(Date.now());
  const idempotencyKeyRef = useRef<string>(createIdempotencyKey());
  const submitLockRef = useRef<boolean>(false);

  const [submitting, setSubmitting] = useState(false);
  const [retryingChannel, setRetryingChannel] = useState<'email' | 'whatsapp' | null>(null);
  const [submitState, setSubmitState] = useState<SubmitBannerState>({ type: 'idle', text: '' });

  const [serverStatus, setServerStatus] = useState<DeliveryStatusResponse | null>(null);

  useEffect(() => {
    if (prefilledSubject) {
      setSubject(`Inquiry regarding ${prefilledSubject}`);
    }
  }, [prefilledSubject]);

  useEffect(() => {
    let active = true;
    fetch('/api/contact/status')
      .then((res) => res.json())
      .then((data: DeliveryStatusResponse) => {
        if (active) {
          setServerStatus(data);
        }
      })
      .catch(() => {
        // Silent status probe failure; actual submission reports any real error.
      });
    return () => {
      active = false;
    };
  }, []);

  const whatsappComposeHref = useMemo(() => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (!trimmedName && !trimmedEmail && !trimmedPhone && !trimmedSubject && !trimmedMessage) {
      return CONTACT_INFO.whatsappHref;
    }

    const lines = [
      'NEW OLSTECH PORTFOLIO MESSAGE',
      '',
      trimmedName ? `Name: ${trimmedName}` : null,
      trimmedEmail ? `Email: ${trimmedEmail}` : null,
      trimmedPhone ? `Phone: ${trimmedPhone}` : null,
      trimmedSubject ? `Subject: ${trimmedSubject}` : null,
      trimmedMessage ? `\nMessage:\n${trimmedMessage}` : null,
      '',
      'Received through: OLSTECH Portfolio',
    ]
      .filter((line) => line !== null)
      .join('\n');

    return `${CONTACT_INFO.whatsappHref}?text=${encodeURIComponent(lines)}`;
  }, [fullName, email, phone, subject, message]);

  const emailComposeHref = useMemo(() => {
    const trimmedName = fullName.trim();
    const trimmedPhone = phone.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (!trimmedSubject && !trimmedMessage && !trimmedName && !trimmedPhone) {
      return CONTACT_INFO.emailHref;
    }

    const params = new URLSearchParams();
    if (trimmedSubject) {
      params.set('subject', `[OLSTECH] ${trimmedSubject}`);
    }
    const bodyLines = [
      trimmedName ? `Name: ${trimmedName}` : null,
      trimmedPhone ? `Phone: ${trimmedPhone}` : null,
      trimmedMessage ? `\n${trimmedMessage}` : null,
    ].filter((line): line is string => line !== null);

    if (bodyLines.length > 0) {
      params.set('body', bodyLines.join('\n'));
    }

    const query = params.toString();
    return query ? `${CONTACT_INFO.emailHref}?${query}` : CONTACT_INFO.emailHref;
  }, [fullName, phone, subject, message]);

  function resetIdempotency() {
    idempotencyKeyRef.current = createIdempotencyKey();
  }

  function validateForm(): {
    ok: boolean;
    trimmedName: string;
    trimmedEmail: string;
    trimmedPhone: string;
    trimmedSubject: string;
    trimmedMessage: string;
  } {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();
    const trimmedSubject = subject.trim();
    const trimmedMessage = message.trim();

    if (trimmedName.length < 2 || trimmedName.length > 100) {
      setSubmitState({
        type: 'error',
        text: 'Please enter your full name (2 to 100 characters).',
      });
      return { ok: false, trimmedName, trimmedEmail, trimmedPhone, trimmedSubject, trimmedMessage };
    }
    if (!EMAIL_REGEX.test(trimmedEmail) || trimmedEmail.length > 254) {
      setSubmitState({
        type: 'error',
        text: 'Please enter a valid email address.',
      });
      return { ok: false, trimmedName, trimmedEmail, trimmedPhone, trimmedSubject, trimmedMessage };
    }
    if (trimmedPhone.length > 0) {
      const digitCount = trimmedPhone.replace(/\D/g, '').length;
      if (
        trimmedPhone.length < 7 ||
        trimmedPhone.length > 20 ||
        !PHONE_ALLOWED_REGEX.test(trimmedPhone) ||
        digitCount < 7 ||
        digitCount > 15
      ) {
        setSubmitState({
          type: 'error',
          text: 'Please enter a valid phone number (7 to 15 digits), or leave the field blank.',
        });
        return { ok: false, trimmedName, trimmedEmail, trimmedPhone, trimmedSubject, trimmedMessage };
      }
    }
    if (trimmedSubject.length < 2 || trimmedSubject.length > 160) {
      setSubmitState({
        type: 'error',
        text: 'Please include a concise subject (2 to 160 characters).',
      });
      return { ok: false, trimmedName, trimmedEmail, trimmedPhone, trimmedSubject, trimmedMessage };
    }
    if (trimmedMessage.length < 10 || trimmedMessage.length > 4000) {
      setSubmitState({
        type: 'error',
        text: 'Please write a message between 10 and 4000 characters so I have enough context to reply.',
      });
      return { ok: false, trimmedName, trimmedEmail, trimmedPhone, trimmedSubject, trimmedMessage };
    }

    return { ok: true, trimmedName, trimmedEmail, trimmedPhone, trimmedSubject, trimmedMessage };
  }

  function applyApiResponse(response: Response, data: ContactApiResponse) {
    if (response.ok && data.overall === 'delivered' && data.ok) {
      setSubmitState({
        type: 'success',
        text:
          data.message ||
          `Your message was delivered to ${CONTACT_INFO.email} and WhatsApp (+2348035248655).`,
        channels: data.channels,
      });
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
      formLoadedAtRef.current = Date.now();
      resetIdempotency();
      return;
    }

    if (data.overall === 'partial' || response.status === 207) {
      setSubmitState({
        type: 'partial',
        text:
          data.message ||
          data.error ||
          'One notification channel succeeded, while the other could not be delivered.',
        channels: data.channels,
        submissionId: data.submissionId,
        retryToken: data.retryToken,
        fallbackWhatsAppLink: data.fallbackWhatsAppLink,
      });
      return;
    }

    setSubmitState({
      type: 'error',
      text:
        data.error ||
        'Unable to deliver your message right now. Please use the direct WhatsApp Me or Send Email buttons.',
      channels: data.channels,
      submissionId: data.submissionId,
      retryToken: data.retryToken,
      fallbackWhatsAppLink: data.fallbackWhatsAppLink,
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLockRef.current || submitting || retryingChannel !== null) return;

    const { ok, trimmedName, trimmedEmail, trimmedPhone, trimmedSubject, trimmedMessage } =
      validateForm();
    if (!ok) return;

    submitLockRef.current = true;
    setSubmitting(true);
    setSubmitState({ type: 'idle', text: '' });

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: trimmedName,
          email: trimmedEmail,
          phone: trimmedPhone,
          subject: trimmedSubject,
          message: trimmedMessage,
          companyWebsite,
          formLoadedAt: formLoadedAtRef.current,
          idempotencyKey: idempotencyKeyRef.current,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as ContactApiResponse;
      applyApiResponse(response, data);
    } catch {
      setSubmitState({
        type: 'error',
        text: 'Network error while contacting the server. Please check your connection or use WhatsApp Me / Send Email directly.',
      });
    } finally {
      submitLockRef.current = false;
      setSubmitting(false);
    }
  }

  async function handleRetryChannel(channel: 'email' | 'whatsapp') {
    if (
      !submitState.submissionId ||
      !submitState.retryToken ||
      submitting ||
      retryingChannel !== null
    ) {
      return;
    }

    setRetryingChannel(channel);
    try {
      const response = await fetch('/api/contact/retry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionId: submitState.submissionId,
          retryToken: submitState.retryToken,
          channel,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as ContactApiResponse;
      if (!data.channels) {
        setSubmitState((prev) => ({
          ...prev,
          text: data.error || 'Could not retry that notification channel right now.',
        }));
        return;
      }
      applyApiResponse(response, data);
    } catch {
      setSubmitState((prev) => ({
        ...prev,
        text: 'Network error while retrying delivery. Your already-confirmed notification was not re-sent.',
      }));
    } finally {
      setRetryingChannel(null);
    }
  }

  const isBusy = submitting || retryingChannel !== null;
  const bothServerReady = Boolean(serverStatus?.configured && serverStatus?.whatsappConfigured);
  const partialServerMissing =
    serverStatus !== null && !bothServerReady && serverStatus.setupInstructions;

  const canRetryEmail = Boolean(
    submitState.submissionId &&
      submitState.retryToken &&
      submitState.channels?.email &&
      !submitState.channels.email.ok &&
      submitState.channels.email.status === 'failed',
  );
  const canRetryWhatsApp = Boolean(
    submitState.submissionId &&
      submitState.retryToken &&
      submitState.channels?.whatsapp &&
      !submitState.channels.whatsapp.ok &&
      submitState.channels.whatsapp.status === 'failed',
  );

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="border-b border-[#C4CBD3]/15 bg-[#12161d]"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="bento-enclosure relative p-4 sm:p-8 lg:p-10">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[#398BFF]/60"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-[#F28B32]/60"
          />
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Left Direct Channels Column */}
            <div className="flex flex-col justify-between lg:col-span-5">
              <div>
                <p className="font-mono text-xs tracking-[0.14em] text-[#398BFF]">
                  07. Contact
                </p>
                <h2
                  id="contact-heading"
                  className="mt-2 font-display font-bold tracking-tight text-[#F2F0EB]"
                  style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.35rem)', textWrap: 'balance' }}
                >
                  Start a Conversation
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-[#C4CBD3] sm:text-base">
                  Available for web design concepts, workflow automation discussions, architectural/CAD collaboration, and multidisciplinary project inquiries.
                </p>

                {/* Primary Direct Contact Buttons */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <a
                    href={CONTACT_INFO.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 border border-[#F28B32] bg-[#F28B32]/12 px-5 py-3 text-sm font-semibold text-[#F28B32] whitespace-nowrap transition-precision hover:bg-[#F28B32] hover:text-[#101216] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F28B32] sm:w-auto"
                  >
                    <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>WhatsApp Me</span>
                  </a>

                  <a
                    href={CONTACT_INFO.emailHref}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 border border-[#398BFF]/60 bg-[#398BFF]/12 px-5 py-3 text-sm font-semibold text-[#F2F0EB] whitespace-nowrap transition-precision hover:bg-[#398BFF] hover:text-[#101216] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] sm:w-auto"
                  >
                    <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Send Email</span>
                  </a>
                </div>

                {onOpenChatbot && (
                  <button
                    type="button"
                    onClick={onOpenChatbot}
                    className="mt-4 inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 border border-[#C4CBD3]/25 bg-[#101216]/60 px-4 py-2.5 font-mono text-xs text-[#C4CBD3] transition-precision hover:border-[#398BFF] hover:text-[#F2F0EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] sm:w-auto"
                  >
                    <Bot className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Ask the OLSTECH Chatbot</span>
                  </button>
                )}

                {/* Direct Contact Details */}
                <div className="mt-8 divide-y divide-[#C4CBD3]/12 border-t border-b border-[#C4CBD3]/12">
                  <a
                    href={CONTACT_INFO.phoneHref}
                    className="group flex min-h-14 items-center justify-between gap-4 py-4 transition-precision hover:text-[#398BFF]"
                  >
                    <div>
                      <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/65">
                        Phone (Click to Call)
                      </span>
                      <span className="mt-1 block font-mono text-base font-medium text-[#F2F0EB] group-hover:text-[#398BFF]">
                        +2348035248655
                      </span>
                    </div>
                    <Phone
                      className="h-4 w-4 shrink-0 text-[#C4CBD3] group-hover:text-[#398BFF]"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href={CONTACT_INFO.emailHref}
                    className="group flex min-h-14 items-center justify-between gap-4 py-4 transition-precision hover:text-[#398BFF]"
                  >
                    <div className="min-w-0">
                      <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/65">
                        Email (Direct)
                      </span>
                      <span className="mt-1 block break-all font-mono text-[13px] font-medium text-[#F2F0EB] group-hover:text-[#398BFF] sm:break-normal sm:text-base">
                        {CONTACT_INFO.email}
                      </span>
                    </div>
                    <Mail
                      className="h-4 w-4 shrink-0 text-[#C4CBD3] group-hover:text-[#398BFF]"
                      aria-hidden="true"
                    />
                  </a>

                  <a
                    href={whatsappComposeHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex min-h-14 items-center justify-between gap-4 py-4 transition-precision hover:text-[#F28B32]"
                  >
                    <div className="min-w-0">
                      <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/65">
                        WhatsApp Direct
                      </span>
                      <span className="mt-1 block break-words text-sm font-medium text-[#F2F0EB] group-hover:text-[#F28B32]">
                        Chat via wa.me/2348035248655
                      </span>
                    </div>
                    <MessageSquare
                      className="h-4 w-4 shrink-0 text-[#C4CBD3] group-hover:text-[#F28B32]"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </div>

              {/* Honest Server Setup Guidance when Email or WhatsApp credentials are missing */}
              {partialServerMissing && serverStatus.setupInstructions && (
                <div className="mt-8 border border-[#F28B32]/45 bg-[#172331]/55 p-5">
                  <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#F28B32]">
                    Notification Setup Required
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#C4CBD3]">
                    Direct <strong className="text-[#F2F0EB]">WhatsApp Me</strong> and{' '}
                    <strong className="text-[#F2F0EB]">Send Email</strong> buttons work immediately. To enable automatic dual delivery from the form:
                  </p>
                  <ul className="mt-3 space-y-1.5 font-mono text-[11px] leading-relaxed text-[#F2F0EB]/90">
                    {serverStatus.setupInstructions.map((step) => (
                      <li key={step} className="break-words">
                        • {step}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right Dual-Notification Contact Form */}
            <div className="lg:col-span-7">
              <form
                onSubmit={handleSubmit}
                noValidate
                className="border border-[#C4CBD3]/20 metallic-bevel p-4 sm:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C4CBD3]/15 pb-4">
                  <h3 className="font-display text-lg font-semibold text-[#F2F0EB]">
                    Send a Direct Message
                  </h3>
                  <span className="font-mono text-[11px] text-[#C4CBD3]/65">
                    Notifies Email &amp; WhatsApp
                  </span>
                </div>

                {/* Honeypot anti-spam field */}
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="companyWebsite">Leave this field empty</label>
                  <input
                    id="companyWebsite"
                    name="companyWebsite"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                  />
                </div>

                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-fullName"
                      className="block font-mono text-xs uppercase tracking-[0.12em] text-[#C4CBD3]"
                    >
                      Full Name <span className="text-[#F28B32]">*</span>
                    </label>
                    <input
                      id="contact-fullName"
                      name="fullName"
                      type="text"
                      required
                      maxLength={100}
                      autoComplete="name"
                      disabled={isBusy}
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        resetIdempotency();
                      }}
                      placeholder="Your full name"
                      className="mt-2 min-h-11 w-full border border-[#C4CBD3]/20 bg-[#141922] px-3.5 py-2.5 text-sm text-[#F2F0EB] placeholder:text-[#C4CBD3]/40 transition-precision focus:border-[#398BFF] focus:outline-none disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-xs uppercase tracking-[0.12em] text-[#C4CBD3]"
                    >
                      Email Address <span className="text-[#F28B32]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      maxLength={254}
                      autoComplete="email"
                      disabled={isBusy}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        resetIdempotency();
                      }}
                      placeholder="you@example.com"
                      className="mt-2 min-h-11 w-full border border-[#C4CBD3]/20 bg-[#141922] px-3.5 py-2.5 text-sm text-[#F2F0EB] placeholder:text-[#C4CBD3]/40 transition-precision focus:border-[#398BFF] focus:outline-none disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block font-mono text-xs uppercase tracking-[0.12em] text-[#C4CBD3]"
                    >
                      Phone Number <span className="text-[#C4CBD3]/50">(Optional)</span>
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      maxLength={20}
                      autoComplete="tel"
                      disabled={isBusy}
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        resetIdempotency();
                      }}
                      placeholder="+234 800 000 0000"
                      className="mt-2 min-h-11 w-full border border-[#C4CBD3]/20 bg-[#141922] px-3.5 py-2.5 text-sm text-[#F2F0EB] placeholder:text-[#C4CBD3]/40 transition-precision focus:border-[#398BFF] focus:outline-none disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block font-mono text-xs uppercase tracking-[0.12em] text-[#C4CBD3]"
                    >
                      Subject <span className="text-[#F28B32]">*</span>
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      required
                      maxLength={160}
                      disabled={isBusy}
                      value={subject}
                      onChange={(e) => {
                        setSubject(e.target.value);
                        resetIdempotency();
                      }}
                      placeholder="Project inquiry or collaboration"
                      className="mt-2 min-h-11 w-full border border-[#C4CBD3]/20 bg-[#141922] px-3.5 py-2.5 text-sm text-[#F2F0EB] placeholder:text-[#C4CBD3]/40 transition-precision focus:border-[#398BFF] focus:outline-none disabled:opacity-60"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="contact-message"
                    className="block font-mono text-xs uppercase tracking-[0.12em] text-[#C4CBD3]"
                  >
                    Message <span className="text-[#F28B32]">*</span>
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    rows={5}
                    maxLength={4000}
                    disabled={isBusy}
                    value={message}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      resetIdempotency();
                    }}
                    placeholder="Share brief details about your project, timeline, or how we can work together."
                    className="mt-2 w-full border border-[#C4CBD3]/20 bg-[#141922] px-3.5 py-3 text-sm leading-relaxed text-[#F2F0EB] placeholder:text-[#C4CBD3]/40 transition-precision focus:border-[#398BFF] focus:outline-none disabled:opacity-60"
                  />
                </div>

                {/* Submission Feedback Banner with Per-Channel Verification */}
                {submitState.type !== 'idle' && (
                  <div
                    role={submitState.type === 'success' ? 'status' : 'alert'}
                    aria-live="polite"
                    className={`mt-5 border p-4 text-sm ${
                      submitState.type === 'success'
                        ? 'border-[#398BFF]/55 bg-[#172331] text-[#F2F0EB]'
                        : 'border-[#F28B32]/60 bg-[#231914] text-[#F2F0EB]'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {submitState.type === 'success' ? (
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#398BFF]"
                          aria-hidden="true"
                        />
                      ) : submitState.type === 'partial' ? (
                        <AlertTriangle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#F28B32]"
                          aria-hidden="true"
                        />
                      ) : (
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#F28B32]"
                          aria-hidden="true"
                        />
                      )}

                      <div className="min-w-0 flex-1 space-y-3">
                        <p className="font-medium leading-relaxed">{submitState.text}</p>

                        {submitState.channels && (
                          <div className="grid grid-cols-1 gap-2 border-t border-[#C4CBD3]/15 pt-3 font-mono text-xs sm:grid-cols-2">
                            <div className="border border-[#C4CBD3]/15 bg-[#101216]/60 p-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[#C4CBD3]">Email</span>
                                <span
                                  className={formatChannelBadge(submitState.channels.email).colorClass}
                                >
                                  {formatChannelBadge(submitState.channels.email).label}
                                </span>
                              </div>
                              {!submitState.channels.email.ok &&
                                submitState.channels.email.error && (
                                  <p className="mt-1.5 break-words text-[11px] leading-snug text-[#C4CBD3]/85">
                                    {submitState.channels.email.error}
                                  </p>
                                )}
                            </div>

                            <div className="border border-[#C4CBD3]/15 bg-[#101216]/60 p-2.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[#C4CBD3]">WhatsApp</span>
                                <span
                                  className={
                                    formatChannelBadge(submitState.channels.whatsapp).colorClass
                                  }
                                >
                                  {formatChannelBadge(submitState.channels.whatsapp).label}
                                </span>
                              </div>
                              {!submitState.channels.whatsapp.ok &&
                                submitState.channels.whatsapp.error && (
                                  <p className="mt-1.5 break-words text-[11px] leading-snug text-[#C4CBD3]/85">
                                    {submitState.channels.whatsapp.error}
                                  </p>
                                )}
                            </div>
                          </div>
                        )}

                        {/* Safe Single-Channel Retry + Direct Fallbacks */}
                        {(canRetryEmail ||
                          canRetryWhatsApp ||
                          submitState.type === 'partial' ||
                          submitState.type === 'error') && (
                          <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap">
                            {canRetryWhatsApp && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleRetryChannel('whatsapp')}
                                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 border border-[#F28B32] bg-[#F28B32]/15 px-3.5 py-2 font-mono text-xs font-medium text-[#F28B32] transition-precision hover:bg-[#F28B32] hover:text-[#101216] disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {retryingChannel === 'whatsapp' ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                ) : (
                                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                <span>
                                  {retryingChannel === 'whatsapp'
                                    ? 'Retrying WhatsApp...'
                                    : 'Retry WhatsApp Only'}
                                </span>
                              </button>
                            )}

                            {canRetryEmail && (
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleRetryChannel('email')}
                                className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 border border-[#398BFF] bg-[#398BFF]/15 px-3.5 py-2 font-mono text-xs font-medium text-[#F2F0EB] transition-precision hover:bg-[#398BFF] hover:text-[#101216] disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {retryingChannel === 'email' ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                                ) : (
                                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                <span>
                                  {retryingChannel === 'email'
                                    ? 'Retrying Email...'
                                    : 'Retry Email Only'}
                                </span>
                              </button>
                            )}

                            {submitState.channels && !submitState.channels.whatsapp.ok && (
                              <a
                                href={submitState.fallbackWhatsAppLink || whatsappComposeHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex min-h-10 items-center justify-center gap-2 border border-[#F28B32]/60 px-3.5 py-2 font-mono text-xs text-[#F28B32] transition-precision hover:bg-[#F28B32] hover:text-[#101216]"
                              >
                                <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Open in WhatsApp</span>
                              </a>
                            )}

                            {submitState.channels && !submitState.channels.email.ok && (
                              <a
                                href={emailComposeHref}
                                className="inline-flex min-h-10 items-center justify-center gap-2 border border-[#398BFF]/60 px-3.5 py-2 font-mono text-xs text-[#F2F0EB] transition-precision hover:bg-[#398BFF] hover:text-[#101216]"
                              >
                                <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Open Email App</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <div className="mt-6 flex flex-col gap-4 border-t border-[#C4CBD3]/12 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-mono text-[11px] text-[#C4CBD3]/65">
                    Submits securely to Email &amp; WhatsApp
                  </p>

                  <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
                    <a
                      href={whatsappComposeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-12 w-full items-center justify-center gap-2 border border-[#F28B32] bg-[#F28B32]/12 px-5 py-3 text-sm font-semibold text-[#F28B32] whitespace-nowrap shrink-0 transition-precision hover:bg-[#F28B32] hover:text-[#101216] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F28B32] sm:w-auto"
                    >
                      <MessageSquare className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>WhatsApp Me</span>
                    </a>

                    <button
                      type="submit"
                      disabled={isBusy}
                      className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 bg-[#398BFF] px-6 py-3 text-sm font-semibold text-[#101216] whitespace-nowrap shrink-0 transition-precision hover:bg-[#5ca0ff] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] sm:w-auto"
                    >
                      {submitting ? (
                        <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                      ) : (
                        <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
                      )}
                      <span>{submitting ? 'Sending...' : 'Send Message'}</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
