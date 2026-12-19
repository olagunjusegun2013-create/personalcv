import { ArrowUpRight } from 'lucide-react';
import { CONTACT_INFO, SITE_IDENTITY, SOCIAL_LINKS } from '../data/portfolioData';

interface FooterProps {
  onNavigateHome: (sectionHash?: string) => void;
  onOpenProjects: () => void;
  onOpenTools: () => void;
  onOpenAbout: () => void;
}

const FOOTER_NAV: Array<{
  label: string;
  href: string;
  isProjects?: boolean;
  isTools?: boolean;
  isAbout?: boolean;
}> = [
  { label: 'Home', href: '#top' },
  { label: 'Disciplines', href: '#disciplines' },
  { label: 'Projects', href: '#projects', isProjects: true },
  { label: 'About Me', href: '#about', isAbout: true },
  { label: 'Tools & Stack', href: '#tools', isTools: true },
  { label: 'Contact', href: '#contact' },
];

export function Footer({ onNavigateHome, onOpenProjects, onOpenTools, onOpenAbout }: FooterProps) {
  return (
    <footer className="bg-[#0d0f13] text-[#C4CBD3]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 gap-10 border-b border-[#C4CBD3]/12 pb-12 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Identity */}
          <div className="sm:col-span-2 lg:col-span-4">
            <p className="font-display text-xl font-bold tracking-tight text-[#F2F0EB] sm:text-2xl">
              <span>{SITE_IDENTITY.fullName}</span>{' '}
              <span className="text-[#398BFF]">{`{${SITE_IDENTITY.brandMark}}`}</span>
            </p>
            <p className="mt-2 font-mono text-xs tracking-[0.14em] text-[#398BFF]">
              {SITE_IDENTITY.descriptor}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#C4CBD3]/80">
              Multidisciplinary portfolio exploring web development, AI operations, architectural BIM, mechanical drawing, and CNC digital fabrication.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="lg:col-span-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/60">
              Navigation
            </p>
            <ul className="mt-4 space-y-1 text-sm">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => {
                      e.preventDefault();
                      if (item.isProjects) {
                        onOpenProjects();
                      } else if (item.isTools) {
                        onOpenTools();
                      } else if (item.isAbout) {
                        onOpenAbout();
                      } else {
                        onNavigateHome(item.href);
                      }
                    }}
                    className="inline-flex min-h-9 items-center text-[#C4CBD3] transition-precision hover:text-[#F2F0EB]"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Information */}
          <div className="lg:col-span-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/60">
              Direct Contact
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a
                  href={CONTACT_INFO.phoneHref}
                  className="inline-flex min-h-9 items-center font-mono text-[#F2F0EB] transition-precision hover:text-[#398BFF]"
                >
                  {CONTACT_INFO.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={CONTACT_INFO.emailHref}
                  className="inline-flex min-h-9 items-center break-all text-[#C4CBD3] transition-precision hover:text-[#398BFF]"
                >
                  {CONTACT_INFO.email}
                </a>
              </li>
              <li>
                <a
                  href={CONTACT_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1 text-[#F28B32] transition-precision hover:underline"
                >
                  <span>WhatsApp</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          {/* Reserved Editable Social Handles */}
          <div className="sm:col-span-2 lg:col-span-3">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/60">
              Social Profiles
            </p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {SOCIAL_LINKS.map((social) => (
                <li key={social.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C4CBD3]/8 pb-2">
                  <span className="font-medium text-[#F2F0EB]">{social.platform}</span>
                  {social.url ? (
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-xs text-[#398BFF] hover:underline"
                    >
                      <span>{social.handleText}</span>
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="font-mono text-[11px] text-[#C4CBD3]/55">
                      {social.handleText}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="mt-8 flex flex-col gap-3 text-xs text-[#C4CBD3]/65 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {SITE_IDENTITY.copyrightYear} {SITE_IDENTITY.displayMark}. All rights reserved.
          </p>
          <p className="font-mono text-[11px]">
            {SITE_IDENTITY.positioning}
          </p>
        </div>
      </div>
    </footer>
  );
}
