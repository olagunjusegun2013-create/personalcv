import { ArrowUpRight } from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { DISCIPLINES, type DisciplineItem } from '../data/portfolioData';
import { useStudioTilt } from '../hooks/useStudioTilt';
import { Reveal } from './Reveal';
import { StudioCarousel } from './StudioCarousel';
import { TechnicalSchematic } from './TechnicalSchematic';

interface ResolvedDisciplineVisual {
  src: string;
  isActualWork: boolean;
  sourceNote: string;
}

function resolveDisciplineVisuals(disciplines: DisciplineItem[]): Record<string, ResolvedDisciplineVisual> {
  const resolved: Record<string, ResolvedDisciplineVisual> = {};

  for (const discipline of disciplines) {
    if (discipline.sampleAssetImage) {
      resolved[discipline.id] = {
        src: discipline.sampleAssetImage,
        isActualWork: true,
        sourceNote: `${discipline.title} · Confirmed Work Sample`,
      };
      continue;
    }

    resolved[discipline.id] = {
      src: discipline.disciplineVisualImage,
      isActualWork: false,
      sourceNote: `Representative Study · ${discipline.title}`,
    };
  }

  return resolved;
}

export function DisciplinesSection() {
  const [activeId, setActiveId] = useState<string>(DISCIPLINES[0].id);
  const [viewMode, setViewMode] = useState<'visual' | 'schematic'>('visual');
  const [assetErrorIds, setAssetErrorIds] = useState<Record<string, boolean>>({});
  const stageRef = useRef<HTMLDivElement | null>(null);
  const { onMouseMove, onMouseLeave, transformStyle } = useStudioTilt(2.5);

  const disciplineVisuals = useMemo(() => resolveDisciplineVisuals(DISCIPLINES), []);

  const activeDiscipline =
    DISCIPLINES.find((item) => item.id === activeId) ?? DISCIPLINES[0];

  const activeVisualMeta = disciplineVisuals[activeDiscipline.id];
  const showStudioVisual =
    viewMode === 'visual' && Boolean(activeVisualMeta?.src) && !assetErrorIds[activeDiscipline.id];

  function handleSelectDiscipline(id: string, scrollToStage = false) {
    setActiveId(id);
    if (scrollToStage && stageRef.current) {
      stageRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }

  return (
    <section
      id="disciplines"
      aria-labelledby="disciplines-heading"
      className="relative border-b border-[#C4CBD3]/15 bg-[#101216] overflow-hidden"
    >
      {/* Ambient studio lighting tied to active discipline domain */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute top-24 right-[-80px] h-[460px] w-[460px] rounded-full blur-[150px] transition-colors duration-300 ${
          activeDiscipline.accent === 'electric'
            ? 'bg-[#398BFF]/10'
            : 'bg-[#F28B32]/10'
        }`}
      />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <Reveal>
          <div className="bento-enclosure relative p-4 sm:p-8 lg:p-10">
            <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[#398BFF]/60" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-[#F28B32]/60" />

            {/* Section Header */}
            <div className="flex flex-col gap-4 border-b border-[#C4CBD3]/15 pb-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="font-mono text-xs tracking-[0.16em] text-[#398BFF]">
                  02. What I Do
                </p>
                <h2
                  id="disciplines-heading"
                  className="mt-2 font-display font-bold tracking-tight text-[#F2F0EB]"
                  style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.35rem)', textWrap: 'balance' }}
                >
                  Five Creative & Engineering Disciplines
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-[#C4CBD3]">
                Each discipline pairs its own visual language and CAD schematic view with developing hands-on focus areas.
              </p>
            </div>

            {/* Interactive Discipline Selector Tabs */}
            <div
              role="tablist"
              aria-label="Discipline detail selector"
              className="mt-8 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5"
            >
              {DISCIPLINES.map((discipline) => {
                const isActive = discipline.id === activeDiscipline.id;
                const accentBorder =
                  discipline.accent === 'electric'
                    ? 'border-[#398BFF] metallic-bevel studio-rim-blue'
                    : 'border-[#F28B32] metallic-bevel studio-rim-orange';
                const accentCode =
                  discipline.accent === 'electric' ? 'text-[#398BFF]' : 'text-[#F28B32]';

                return (
                  <button
                    key={discipline.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectDiscipline(discipline.id)}
                    className={`group flex min-h-16 cursor-pointer flex-col items-start justify-between border p-4 text-left transition-precision focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] ${
                      isActive
                        ? accentBorder
                        : 'border-[#C4CBD3]/15 metallic-panel hover:border-[#398BFF]/45'
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <span className={`font-mono text-xs ${accentCode}`}>
                        {discipline.code}
                      </span>
                      <span className="font-mono text-[10px] text-[#C4CBD3]/55">
                        {discipline.accent === 'electric' ? 'DIGITAL' : 'ENGINEERING'}
                      </span>
                    </div>
                    <span className="mt-3 font-display text-sm font-semibold leading-snug text-[#F2F0EB]">
                      {discipline.title}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Active Discipline Studio Stage */}
            <div
              ref={stageRef}
              key={activeDiscipline.id}
              className="mt-6 grid grid-cols-1 border border-[#C4CBD3]/20 metallic-bevel lg:grid-cols-12 animate-stage-enter"
            >
              <div className="flex flex-col justify-between p-5 sm:p-8 lg:col-span-5 lg:border-r lg:border-[#C4CBD3]/15">
                <div>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#C4CBD3]/80">
                    <span
                      className={
                        activeDiscipline.accent === 'electric'
                          ? 'text-[#398BFF]'
                          : 'text-[#F28B32]'
                      }
                    >
                      Discipline {activeDiscipline.code}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeDiscipline.subtitle}</span>
                  </div>

                  <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-[#F2F0EB] sm:text-3xl">
                    {activeDiscipline.title}
                  </h3>

                  <p className="mt-4 text-sm leading-relaxed text-[#C4CBD3] sm:text-base">
                    {activeDiscipline.summary}
                  </p>

                  <div className="mt-7 border-t border-[#C4CBD3]/15 pt-5">
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/65">
                      Developing Focus Areas
                    </p>
                    <ul className="mt-3 divide-y divide-[#C4CBD3]/10">
                      {activeDiscipline.capabilities.map((cap, index) => (
                        <li
                          key={cap}
                          className="flex items-center justify-between gap-4 py-2 text-sm text-[#F2F0EB]"
                        >
                          <span>{cap}</span>
                          <span className="font-mono text-xs text-[#C4CBD3]/55">
                            0{index + 1}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Right: Interactive Studio Visual + Schematic Stage */}
              <div className="flex flex-col justify-between bg-[#0d1015]/80 p-5 sm:p-8 lg:col-span-7 perspective-cad">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 font-mono text-[11px] text-[#C4CBD3]/75">
                  <span className="min-w-0 break-words">
                    {activeVisualMeta?.isActualWork
                      ? activeVisualMeta.sourceNote
                      : activeDiscipline.assetSlotLabel}
                  </span>

                  <div
                    role="group"
                    aria-label="Discipline viewport mode"
                    className="flex shrink-0 items-center border border-[#C4CBD3]/20 bg-[#101216] p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => setViewMode('visual')}
                      className={`min-h-9 cursor-pointer whitespace-nowrap px-3 py-1.5 text-[11px] transition-precision sm:min-h-0 sm:py-1 ${
                        viewMode === 'visual'
                          ? 'bg-[#398BFF] font-semibold text-[#101216]'
                          : 'text-[#C4CBD3] hover:text-[#F2F0EB]'
                      }`}
                    >
                      Studio Visual
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('schematic')}
                      className={`min-h-9 cursor-pointer whitespace-nowrap px-3 py-1.5 text-[11px] transition-precision sm:min-h-0 sm:py-1 ${
                        viewMode === 'schematic'
                          ? 'bg-[#F28B32] font-semibold text-[#101216]'
                          : 'text-[#C4CBD3] hover:text-[#F2F0EB]'
                      }`}
                    >
                      CAD Schematic
                    </button>
                  </div>
                </div>

                <div
                  onMouseMove={onMouseMove}
                  onMouseLeave={onMouseLeave}
                  style={transformStyle}
                  className="relative aspect-[16/9] w-full overflow-hidden border border-[#C4CBD3]/20 bg-[#101216]"
                >
                  {showStudioVisual ? (
                    <>
                      <img
                        src={activeVisualMeta.src}
                        alt={`${activeDiscipline.title} representative visual`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setAssetErrorIds((prev) => ({ ...prev, [activeDiscipline.id]: true }))
                        }
                        className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101216]/90 via-[#101216]/15 to-transparent"
                      />
                      <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2 font-mono text-[11px] text-[#F2F0EB]/90">
                        <span className="truncate">
                          {activeVisualMeta.sourceNote}
                        </span>
                        <span
                          className={
                            activeDiscipline.accent === 'electric'
                              ? 'shrink-0 text-[#398BFF]'
                              : 'shrink-0 text-[#F28B32]'
                          }
                        >
                          16:9 STAGE
                        </span>
                      </div>
                    </>
                  ) : (
                    <TechnicalSchematic
                      kind={activeDiscipline.schematic}
                      accent={activeDiscipline.accent}
                      statusLabel="DISCIPLINE ASSET PLACEHOLDER"
                      slotPath={activeDiscipline.placeholderSlot}
                      label={activeDiscipline.assetSlotLabel}
                    />
                  )}
                </div>
              </div>
            </div>

            {/* Horizontal Touch-Friendly Carousel for All Five Disciplines */}
            <div className="mt-8">
              <StudioCarousel label="Disciplines" slideCount={DISCIPLINES.length}>
                {DISCIPLINES.map((discipline) => {
                  const isSelected = discipline.id === activeDiscipline.id;
                  const thumbMeta = disciplineVisuals[discipline.id];
                  const hasError = assetErrorIds[discipline.id];

                  return (
                    <div
                      key={discipline.id}
                      data-carousel-slide
                      className="w-[88%] shrink-0 snap-start sm:w-[62%] md:w-[46%] lg:w-[36%]"
                    >
                      <article
                        className={`group flex h-full flex-col metallic-panel card-interactive ${
                          isSelected ? 'studio-rim-blue' : ''
                        }`}
                      >
                      <button
                        type="button"
                        onClick={() => handleSelectDiscipline(discipline.id, true)}
                        className="flex flex-1 flex-col justify-between text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
                      >
                        <div className="w-full">
                          <div className="relative aspect-[16/9] overflow-hidden border-b border-[#C4CBD3]/12 bg-[#0d1015]">
                            {thumbMeta?.src && !hasError ? (
                              <img
                                src={thumbMeta.src}
                                alt={discipline.title}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setAssetErrorIds((prev) => ({
                                    ...prev,
                                    [discipline.id]: true,
                                  }))
                                }
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                              />
                            ) : (
                              <TechnicalSchematic
                                kind={discipline.schematic}
                                accent={discipline.accent}
                                statusLabel="IMAGE PLACEHOLDER"
                                slotPath={discipline.placeholderSlot}
                                compact
                              />
                            )}
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101216]/85 via-transparent to-transparent"
                            />
                            <span className="pointer-events-none absolute bottom-2.5 right-3 font-mono text-[10px] tracking-[0.14em] text-[#F2F0EB]/85 opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
                              INSPECT STAGE →
                            </span>
                          </div>

                          <div className="p-6">
                            <div className="flex items-center justify-between gap-3 font-mono text-xs">
                              <span
                                className={
                                  discipline.accent === 'electric'
                                    ? 'text-[#398BFF]'
                                    : 'text-[#F28B32]'
                                }
                              >
                                {discipline.code} · {discipline.accent === 'electric' ? 'DIGITAL' : 'ENGINEERING'}
                              </span>
                              <span className="inline-flex items-center gap-1 text-[#C4CBD3] transition-colors group-hover:text-[#398BFF]">
                                <span>Inspect</span>
                                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                              </span>
                            </div>

                            <h3 className="mt-3 font-display text-lg font-semibold text-[#F2F0EB] transition-colors group-hover:text-[#398BFF]">
                              {discipline.title}
                            </h3>
                            <p className="mt-2 text-sm leading-relaxed text-[#C4CBD3]/85">
                              {discipline.summary}
                            </p>
                          </div>
                        </div>

                        <div className="w-full border-t border-[#C4CBD3]/10 px-6 py-3.5 flex items-center justify-between gap-3 font-mono text-[11px] text-[#C4CBD3]/70">
                          <span className="truncate">
                            {discipline.capabilities.slice(0, 2).join(' · ')}
                          </span>
                          <span className="shrink-0 text-[#F28B32]">
                            {discipline.capabilities.length} focus areas
                          </span>
                        </div>
                      </button>
                    </article>
                  </div>
                );
              })}
              </StudioCarousel>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
