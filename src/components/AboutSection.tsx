import { ArrowLeft } from 'lucide-react';
import { ABOUT_PROFILE, SITE_IDENTITY } from '../data/portfolioData';
import { Reveal } from './Reveal';

interface AboutSectionProps {
  onBackHome?: () => void;
}

export function AboutSection({ onBackHome }: AboutSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="min-h-[calc(100dvh-4rem)] bg-[#101216]"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        {onBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            className="mb-6 inline-flex min-h-10 cursor-pointer items-center gap-2 bg-[#172331] px-4 py-2 font-mono text-xs text-[#C4CBD3] transition-precision hover:bg-[#398BFF] hover:text-[#101216] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        )}
        <Reveal>
          <div className="bento-enclosure relative p-4 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 gap-8 sm:gap-10 lg:grid-cols-12 lg:items-start">
              {/* Left Editorial Bio Column */}
              <div className="lg:col-span-7">
                <p className="font-mono text-xs tracking-[0.16em] text-[#398BFF]">
                  About Me
                </p>

                <h2
                  id="about-heading"
                  className="mt-3 font-display font-bold tracking-tight text-[#F2F0EB]"
                  style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.35rem)', textWrap: 'balance' }}
                >
                  {ABOUT_PROFILE.heading}
                </h2>

                <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#C4CBD3] sm:text-base">
                  {ABOUT_PROFILE.paragraphs.map((paragraph) => (
                    <p key={paragraph.slice(0, 32)} className="max-w-[66ch]">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>

              {/* Right Technical Profile Summary */}
              <div className="lg:col-span-5">
                <div className="border border-[#C4CBD3]/20 metallic-bevel p-5 sm:p-8">
                  <div className="flex items-center justify-between gap-3 border-b border-[#C4CBD3]/15 pb-4 font-mono text-xs">
                    <div className="flex min-w-0 items-center gap-3">
                      {SITE_IDENTITY.portraitImage ? (
                        <img
                          src={SITE_IDENTITY.portraitImage}
                          alt={SITE_IDENTITY.portraitAlt}
                          loading="lazy"
                          className="h-12 w-12 shrink-0 border border-[#398BFF]/55 object-cover object-[50%_15%]"
                        />
                      ) : null}
                      <div className="min-w-0">
                        <span className="block break-words font-display font-bold text-[#F2F0EB]">
                          {SITE_IDENTITY.displayMark}
                        </span>
                        <span className="mt-0.5 block break-words text-[11px] text-[#F28B32]">
                          {SITE_IDENTITY.descriptor}
                        </span>
                      </div>
                    </div>
                  </div>

                  <dl className="mt-5 divide-y divide-[#C4CBD3]/10">
                    {ABOUT_PROFILE.practiceHighlights.map((item) => (
                      <div key={item.label} className="py-4">
                        <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/65">
                          {item.label}
                        </dt>
                        <dd className="mt-1.5 text-sm font-medium text-[#F2F0EB]">
                          {item.value}
                        </dd>
                      </div>
                    ))}
                    <div className="py-4">
                      <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/65">
                        Practice Mindset
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-[#C4CBD3]">
                        Developing practitioner committed to practical projects, technical precision, and steady cross-disciplinary growth.
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
