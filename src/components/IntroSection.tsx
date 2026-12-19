import { INTRO_STATEMENT } from '../data/portfolioData';
import { Reveal } from './Reveal';

export function IntroSection() {
  return (
    <section
      aria-labelledby="intro-heading"
      className="relative border-b border-[#C4CBD3]/15 bg-[#121720]"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <Reveal>
          {/* Bento Section Enclosure */}
          <div className="bento-enclosure relative p-4 sm:p-8 lg:p-10">
            {/* Corner measurement ticks */}
            <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[#398BFF]/60" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-[#F28B32]/60" />

            {/* Asymmetric Bento Grid */}
            <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
              {/* Large Editorial Lead Panel */}
              <div className="flex flex-col justify-between border border-[#C4CBD3]/12 bg-[#101216]/75 p-5 sm:p-8 lg:col-span-6">
                <div>
                  <p className="font-mono text-xs tracking-[0.16em] text-[#398BFF]">
                    {INTRO_STATEMENT.label}
                  </p>
                  <h2
                    id="intro-heading"
                    className="mt-4 font-display font-semibold leading-snug tracking-tight text-[#F2F0EB]"
                    style={{ fontSize: 'clamp(1.375rem, 2.8vw, 1.95rem)', textWrap: 'balance' }}
                  >
                    {INTRO_STATEMENT.statement}
                  </h2>
                </div>

                <div className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-[#C4CBD3]/10 pt-4 font-mono text-[11px] text-[#C4CBD3]/65">
                  <span>SYSTEM INTEGRATION</span>
                  <span className="text-[#F28B32]">3 CORE TRACKS</span>
                </div>
              </div>

              {/* Asymmetric Right Bento Stack */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:col-span-6">
                {INTRO_STATEMENT.pillars.map((pillar, idx) => {
                  const isEngineering = idx === 2;
                  return (
                    <div
                      key={pillar.code}
                      className={`metallic-panel border border-[#C4CBD3]/15 p-5 sm:p-6 transition-precision ${
                        idx === 2 ? 'sm:col-span-2' : ''
                      } ${
                        isEngineering
                          ? 'hover:border-[#F28B32]/55 hover:studio-rim-orange'
                          : 'hover:border-[#398BFF]/55 hover:studio-rim-blue'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-xs">
                        <span className={isEngineering ? 'text-[#F28B32]' : 'text-[#398BFF]'}>
                          {pillar.code}
                        </span>
                        <span className="text-[#C4CBD3]/45">
                          {isEngineering ? 'PHYSICAL & CAD' : 'DIGITAL'}
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-lg font-semibold text-[#F2F0EB]">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#C4CBD3]/85">
                        {pillar.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
