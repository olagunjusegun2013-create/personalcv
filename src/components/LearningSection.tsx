import { LEARNING_TRACKS } from '../data/portfolioData';
import { Reveal } from './Reveal';
import { StudioCarousel } from './StudioCarousel';

export function LearningSection() {
  return (
    <section
      id="learning"
      aria-labelledby="learning-heading"
      className="bg-[#101216]"
    >
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <Reveal>
          <div className="bento-enclosure relative p-4 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 gap-6 pb-8 sm:gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-7">
                <p className="font-mono text-xs tracking-[0.16em] text-[#F28B32]">
                  Learning &amp; Professional Development
                </p>
                <h2
                  id="learning-heading"
                  className="mt-2 font-display font-bold tracking-tight text-[#F2F0EB]"
                  style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.35rem)', textWrap: 'balance' }}
                >
                  Active Study &amp; Practical Growth
                </h2>
              </div>

              <p className="text-sm leading-relaxed text-[#C4CBD3] lg:col-span-5">
                Every discipline in OLSTECH is built through hands-on experimentation, structured study, and iterative project work—focusing on steady technical depth over inflated claims.
              </p>
            </div>

            <div className="mt-4">
              <StudioCarousel label="Learning tracks" slideCount={LEARNING_TRACKS.length}>
                {LEARNING_TRACKS.map((track) => (
                  <div
                    key={track.id}
                    data-carousel-slide
                    className="w-[88%] shrink-0 snap-start sm:w-[62%] md:w-[46%] lg:w-[40%]"
                  >
                    <article className="h-full metallic-panel p-5 sm:p-7 transition-precision card-interactive hover:studio-rim-blue">
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                        <span className="text-[#398BFF]">TRACK {track.code}</span>
                        <span className="text-[#F28B32]">{track.direction}</span>
                      </div>

                      <h3 className="mt-3 font-display text-xl font-semibold text-[#F2F0EB]">
                        {track.focus}
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-[#C4CBD3]/85">
                        {track.summary}
                      </p>
                    </article>
                  </div>
                ))}
              </StudioCarousel>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
