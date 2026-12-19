import { ArrowDownRight, Mail, RotateCcw, Upload } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { HERO_COPY, SITE_IDENTITY } from '../data/portfolioData';
import { useStudioTilt } from '../hooks/useStudioTilt';
import { useSubtleParallax } from '../hooks/useSubtleParallax';

const PORTRAIT_STORAGE_KEY = 'olstech_hero_portrait_v2';

interface HeroSectionProps {
  onOpenProjects?: () => void;
}

export function HeroSection({ onOpenProjects }: HeroSectionProps) {
  const [imgError, setImgError] = useState(false);
  const [uploadedPortrait, setUploadedPortrait] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { onMouseMove, onMouseLeave, transformStyle } = useStudioTilt(3.5);
  const parallaxOffset = useSubtleParallax(0.12, 42);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PORTRAIT_STORAGE_KEY);
      if (saved && saved.startsWith('data:image/')) {
        setUploadedPortrait(saved);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  function handlePortraitFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadNotice(null);

    if (!file.type.startsWith('image/')) {
      setUploadNotice('Please select an image file (JPG, PNG, or WebP).');
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setUploadNotice('Please select an image smaller than 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      setImgError(false);
      setUploadedPortrait(reader.result);
      try {
        window.localStorage.setItem(PORTRAIT_STORAGE_KEY, reader.result);
      } catch {
        setUploadNotice('Photo applied for this session (browser storage full for persistence).');
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  }

  function handleClearUploadedPortrait() {
    setUploadedPortrait(null);
    setImgError(false);
    setUploadNotice(null);
    try {
      window.localStorage.removeItem(PORTRAIT_STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
  }

  const activePortraitSrc = uploadedPortrait || SITE_IDENTITY.portraitImage;
  const showPortraitImage = Boolean(activePortraitSrc) && !imgError;

  return (
    <section
      id="top"
      className="relative border-b border-[#C4CBD3]/15 bg-[#101216] blueprint-grid overflow-hidden"
    >
      {/* Subtle Parallax Architectural Wireframe Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ transform: `translate3d(0, ${parallaxOffset}px, 0)` }}
      >
        <svg
          viewBox="0 0 1440 760"
          fill="none"
          className="h-full w-full opacity-35"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Architectural structural grid lines & elevation ticks */}
          <line x1="80" y1="0" x2="80" y2="760" stroke="#C4CBD3" strokeOpacity="0.08" strokeWidth="1" />
          <line x1="1360" y1="0" x2="1360" y2="760" stroke="#C4CBD3" strokeOpacity="0.08" strokeWidth="1" />
          <line x1="0" y1="140" x2="1440" y2="140" stroke="#398BFF" strokeOpacity="0.1" strokeWidth="1" strokeDasharray="6 8" />
          <circle cx="1090" cy="360" r="240" stroke="#398BFF" strokeOpacity="0.1" strokeWidth="1" />
          <circle cx="1090" cy="360" r="320" stroke="#C4CBD3" strokeOpacity="0.06" strokeWidth="1" strokeDasharray="4 8" />
          <path d="M840 160 L1320 160 L1320 580" stroke="#F28B32" strokeOpacity="0.12" strokeWidth="1" />
        </svg>
      </div>

      {/* Controlled Industrial Studio Rim Lighting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-48 left-1/4 h-[520px] w-[520px] rounded-full bg-[#398BFF]/12 blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-36 right-[-40px] h-[380px] w-[380px] rounded-full bg-[#F28B32]/8 blur-[130px]"
      />

      {/* Top Architectural Measurement Bar */}
      <div
        aria-hidden="true"
        className="pointer-events-none relative mx-auto flex max-w-7xl items-center justify-between px-4 pt-4 font-mono text-[10px] tracking-[0.2em] text-[#C4CBD3]/50 sm:px-6 lg:px-8"
      >
        <span>00 · OLSTECH STUDIO DATUM</span>
        <span className="hidden sm:inline">ELEVATION 01 · DIGITAL × ENGINEERING</span>
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Column: Bold Editorial Brand & Positioning */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <p className="font-mono text-[11px] font-medium tracking-[0.2em] text-[#398BFF] sm:text-xs">
                {HERO_COPY.eyebrow}
              </p>

              <h1
                className="mt-3 max-w-3xl font-display font-bold tracking-tight text-[#F2F0EB] leading-[1.03] sm:mt-4"
                style={{
                  fontSize: 'clamp(2rem, 5.2vw, 4.5rem)',
                  textWrap: 'balance',
                }}
              >
                <span className="block">{SITE_IDENTITY.fullName}</span>
                <span className="mt-1 block text-[#398BFF] sm:mt-1.5">
                  {`{${SITE_IDENTITY.brandMark}}`}
                </span>
              </h1>

              <p
                className="mt-5 max-w-2xl font-display font-semibold leading-snug tracking-tight text-[#F2F0EB]/95 sm:mt-6"
                style={{
                  fontSize: 'clamp(1.125rem, 2.2vw, 1.5rem)',
                  textWrap: 'balance',
                }}
              >
                {HERO_COPY.headline}
              </p>

              <p className="mt-3.5 max-w-[62ch] text-[15px] leading-relaxed text-[#C4CBD3] sm:mt-4 sm:text-lg">
                {HERO_COPY.introduction}
              </p>

              {/* Primary & Secondary CTAs */}
              <div className="mt-7 flex flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
                <a
                  href="#projects"
                  onClick={(e) => {
                    if (onOpenProjects) {
                      e.preventDefault();
                      onOpenProjects();
                    }
                  }}
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 bg-[#398BFF] px-6 py-3 text-sm font-semibold text-[#101216] whitespace-nowrap shrink-0 shadow-[0_12px_30px_-10px_rgba(57,139,255,0.55)] transition-precision hover:-translate-y-0.5 hover:bg-[#5ca0ff] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] sm:w-auto"
                >
                  <span>{HERO_COPY.primaryCta}</span>
                  <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                </a>

                <a
                  href="#contact"
                  className="inline-flex min-h-12 w-full items-center justify-center gap-2.5 border border-[#C4CBD3]/25 metallic-panel px-6 py-3 text-sm font-medium text-[#F2F0EB] whitespace-nowrap shrink-0 transition-precision hover:-translate-y-0.5 hover:border-[#F28B32] hover:text-[#F28B32] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F28B32] sm:w-auto"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>{HERO_COPY.secondaryCta}</span>
                </a>
              </div>
            </div>

            {/* Bottom Unboxed Technical Index Strip */}
            <div className="mt-12 border-t border-[#C4CBD3]/15 pt-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/65">
                  Identity
                </p>
                <p className="mt-1.5 font-display text-base font-bold tracking-tight text-[#F2F0EB]">
                  {SITE_IDENTITY.fullName}
                </p>
              </div>
              <div className="sm:border-l sm:border-[#C4CBD3]/12 sm:pl-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/65">
                  Positioning
                </p>
                <p className="mt-1.5 text-sm font-medium text-[#F2F0EB]">
                  {SITE_IDENTITY.positioning}
                </p>
              </div>
              <div className="sm:border-l sm:border-[#C4CBD3]/12 sm:pl-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/65">
                  Practice Stage
                </p>
                <p className="mt-1.5 text-sm font-medium text-[#F28B32]">
                  {SITE_IDENTITY.stageNote}
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Borderless Seamlessly Blended Hero Portrait */}
          <div className="order-first mx-auto flex w-full max-w-[300px] flex-col justify-center min-[400px]:max-w-[340px] sm:max-w-[380px] md:max-w-[420px] lg:order-none lg:col-span-5 lg:max-w-none perspective-cad">
            <div
              onMouseMove={onMouseMove}
              onMouseLeave={onMouseLeave}
              style={transformStyle}
              className="group relative flex flex-col"
            >
              {/* Soft Ambient Glows Extending Photo's Blue & Orange Lighting into the Hero */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-6 top-1/4 h-44 w-44 rounded-full bg-[#398BFF]/15 blur-[80px] sm:-left-8 sm:h-56 sm:w-56 sm:blur-[90px]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 bottom-1/4 h-40 w-40 rounded-full bg-[#F28B32]/12 blur-[75px] sm:-right-6 sm:h-52 sm:w-52 sm:blur-[85px]"
              />

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handlePortraitFileChange}
                className="sr-only"
                aria-label="Upload hero profile photo"
              />

              {/* Borderless Portrait Viewport — Natural 1212/1298 Proportions Across All Screens */}
              <div className="relative aspect-[1212/1298] w-full overflow-hidden">
                {showPortraitImage && activePortraitSrc ? (
                  <>
                    <img
                      src={activePortraitSrc}
                      alt={SITE_IDENTITY.portraitAlt}
                      width={1212}
                      height={1298}
                      loading="eager"
                      decoding="sync"
                      onError={() => setImgError(true)}
                      style={{
                        WebkitMaskImage:
                          'radial-gradient(ellipse 90% 92% at 50% 46%, #000 66%, transparent 100%)',
                        maskImage:
                          'radial-gradient(ellipse 90% 92% at 50% 46%, #000 66%, transparent 100%)',
                      }}
                      className="absolute inset-0 h-full w-full object-cover object-[50%_15%] transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                    />
                    {/* Directional Obsidian #101216 Fades to Seamless Edge Blend */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101216] via-[#101216]/8 to-[#101216]/25"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#101216]/60 via-transparent to-[#101216]/35"
                    />

                    {/* Subtle Hover-Only Photo Swap Controls (Unobtrusive by Default) */}
                    <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex cursor-pointer items-center gap-1.5 bg-[#101216]/75 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#F2F0EB]/90 backdrop-blur-sm transition-precision hover:bg-[#398BFF] hover:text-[#101216] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
                      >
                        <Upload className="h-3 w-3" aria-hidden="true" />
                        <span>Change Photo</span>
                      </button>
                      {uploadedPortrait && (
                        <button
                          type="button"
                          onClick={handleClearUploadedPortrait}
                          aria-label="Reset to default portrait"
                          className="inline-flex cursor-pointer items-center justify-center bg-[#101216]/75 p-1.5 text-[#C4CBD3] backdrop-blur-sm transition-precision hover:text-[#F28B32]"
                        >
                          <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {/* Minimal Unboxed Caption Fading into Hero Base */}
                    <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 font-mono text-[11px] text-[#F2F0EB]/75">
                      <span className="truncate">{SITE_IDENTITY.fullName}</span>
                      <span className="shrink-0 text-[#398BFF]">OLSTECH</span>
                    </div>
                  </>
                ) : (
                  <div className="relative flex h-full min-h-[340px] w-full flex-col justify-between p-6 blueprint-grid-fine">
                    {/* Subtle Electric Blue + Industrial Orange interior lighting */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(57,139,255,0.14),transparent_66%)]"
                    />

                    {/* Architectural corner calibration brackets */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-4 left-4 h-5 w-5 border-t-2 border-l-2 border-[#398BFF]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute top-4 right-4 h-5 w-5 border-t-2 border-r-2 border-[#398BFF]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-4 left-4 h-5 w-5 border-b-2 border-l-2 border-[#F28B32]"
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-4 right-4 h-5 w-5 border-b-2 border-r-2 border-[#F28B32]"
                    />

                    {/* Top coordinate readout */}
                    <div className="relative flex items-center justify-between font-mono text-[11px] text-[#C4CBD3]/70">
                      <span>AXIS X: 000</span>
                      <span>AXIS Y: 000</span>
                    </div>

                    {/* Subtle 3D Isometric Framing Geometry */}
                    <div className="relative my-auto flex flex-col items-center justify-center py-6 text-center">
                      <div className="isometric-plane relative flex h-36 w-36 items-center justify-center border border-[#398BFF]/55 bg-[#172331]/70 shadow-[0_0_40px_-10px_rgba(57,139,255,0.38)]">
                        <div className="h-24 w-24 border border-[#F28B32]/65 rotate-45 flex items-center justify-center bg-[#101216]/75">
                          <span className="-rotate-45 font-display text-2xl font-bold tracking-wider text-[#F2F0EB]">
                            OS
                          </span>
                        </div>
                      </div>

                      <p className="mt-6 font-display text-base font-semibold tracking-tight text-[#F2F0EB]">
                        Personal Portrait Ready
                      </p>
                      <p className="mt-2 max-w-[30ch] text-xs leading-relaxed text-[#C4CBD3]/80">
                        Click <span className="text-[#F2F0EB]">Set Photo</span> above to preview your portrait directly in the hero frame, or add it to <span className="font-mono text-[#398BFF]">public/assets/olusegun-portrait.jpg</span>.
                      </p>
                    </div>

                    {/* Bottom asset placement note */}
                    <div className="relative border-t border-[#C4CBD3]/15 pt-3 font-mono text-[11px] text-[#C4CBD3]/70 flex items-center justify-between gap-2">
                      <span className="truncate">{SITE_IDENTITY.portraitAspectNote}</span>
                    </div>
                  </div>
                )}
              </div>

              {uploadNotice && (
                <p className="mt-2.5 font-mono text-[11px] text-[#F28B32]">
                  {uploadNotice}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
