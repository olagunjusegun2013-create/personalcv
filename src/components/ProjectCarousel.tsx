import { ArrowLeft, ArrowRight, ArrowUpRight, FolderGit2, FolderPlus } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent, PointerEvent } from 'react';
import type { ProjectItem } from '../data/portfolioData';
import { TechnicalSchematic } from './TechnicalSchematic';

interface ProjectCarouselProps {
  projects: ProjectItem[];
  imageErrors: Record<string, boolean>;
  onImageError: (projectId: string) => void;
  onSelectProject: (project: ProjectItem) => void;
}

export function ProjectCarousel({
  projects,
  imageErrors,
  onImageError,
  onSelectProject,
}: ProjectCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const slideRefs = useRef<Array<HTMLElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragRef = useRef({
    active: false,
    startX: 0,
    startScrollLeft: 0,
    moved: false,
  });
  const suppressClickRef = useRef(false);

  // Reset to first slide whenever filtered project list changes
  useEffect(() => {
    slideRefs.current = slideRefs.current.slice(0, projects.length);
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [projects]);

  const prefersReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const scrollToSlide = useCallback(
    (index: number) => {
      const container = trackRef.current;
      const target = slideRefs.current[index];
      if (!container || !target) return;

      const clamped = Math.max(0, Math.min(projects.length - 1, index));
      setActiveIndex(clamped);

      container.scrollTo({
        left: target.offsetLeft,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    },
    [projects.length],
  );

  // Sync active slide index from scroll position
  useEffect(() => {
    const container = trackRef.current;
    if (!container) return;

    let rafId: number | null = null;

    const syncActiveSlide = () => {
      rafId = null;
      const scrollLeft = container.scrollLeft;
      let closestIdx = 0;
      let closestDist = Infinity;

      for (let i = 0; i < projects.length; i += 1) {
        const el = slideRefs.current[i];
        if (!el) continue;
        const dist = Math.abs(el.offsetLeft - scrollLeft);
        if (dist < closestDist) {
          closestDist = dist;
          closestIdx = i;
        }
      }

      setActiveIndex(closestIdx);
    };

    const handleScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(syncActiveSlide);
      }
    };

    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [projects.length]);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    // Let touch devices use native momentum swiping
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const container = trackRef.current;
    if (!container) return;

    dragRef.current = {
      active: true,
      startX: event.clientX,
      startScrollLeft: container.scrollLeft,
      moved: false,
    };
    suppressClickRef.current = false;
    setIsDragging(true);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active) return;
    const container = trackRef.current;
    if (!container) return;

    const deltaX = event.clientX - dragRef.current.startX;
    if (Math.abs(deltaX) > 6) {
      dragRef.current.moved = true;
    }
    if (dragRef.current.moved) {
      container.scrollLeft = dragRef.current.startScrollLeft - deltaX;
    }
  }

  function finishDrag() {
    if (!dragRef.current.active) return;
    if (dragRef.current.moved) {
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 120);

      // Gently settle on closest slide after drag release
      const container = trackRef.current;
      if (container) {
        let closestIdx = 0;
        let closestDist = Infinity;
        for (let i = 0; i < projects.length; i += 1) {
          const el = slideRefs.current[i];
          if (!el) continue;
          const dist = Math.abs(el.offsetLeft - container.scrollLeft);
          if (dist < closestDist) {
            closestDist = dist;
            closestIdx = i;
          }
        }
        scrollToSlide(closestIdx);
      }
    }

    dragRef.current.active = false;
    setIsDragging(false);
  }

  function handleCardClick(event: MouseEvent<HTMLButtonElement>, project: ProjectItem) {
    if (suppressClickRef.current) {
      event.preventDefault();
      return;
    }
    onSelectProject(project);
  }

  function handleRegionKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollToSlide(Math.max(0, activeIndex - 1));
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollToSlide(Math.min(projects.length - 1, activeIndex + 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      scrollToSlide(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      scrollToSlide(projects.length - 1);
    }
  }

  const totalSlides = projects.length;
  const progressRatio = totalSlides > 1 ? (activeIndex + 1) / totalSlides : 1;

  if (totalSlides === 0) {
    return (
      <div className="mt-8 border border-dashed border-[#C4CBD3]/25 metallic-panel p-8 text-center">
        <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#C4CBD3]/70">
          No projects recorded in this category yet.
        </p>
      </div>
    );
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Selected Works horizontal project carousel"
      tabIndex={0}
      onKeyDown={handleRegionKeyDown}
      className="mt-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#398BFF]"
    >
      {/* Carousel Top Controls & Slide Readout */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 font-mono text-xs text-[#C4CBD3]">
          <span className="text-[#398BFF] tabular-nums">
            SLIDE {String(activeIndex + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
          </span>
          <span aria-hidden="true" className="text-[#C4CBD3]/35">·</span>
          <span className="hidden sm:inline text-[#C4CBD3]/70">
            Drag, swipe, or use arrows to browse
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollToSlide(Math.max(0, activeIndex - 1))}
            disabled={activeIndex === 0}
            aria-label="Previous project slide"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-[#C4CBD3]/25 metallic-panel text-[#F2F0EB] transition-precision hover:border-[#398BFF] hover:text-[#398BFF] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => scrollToSlide(Math.min(totalSlides - 1, activeIndex + 1))}
            disabled={activeIndex >= totalSlides - 1}
            aria-label="Next project slide"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-[#C4CBD3]/25 metallic-panel text-[#F2F0EB] transition-precision hover:border-[#398BFF] hover:text-[#398BFF] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Horizontal Carousel Track (Peeks adjacent cards) */}
      <div
        ref={trackRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerLeave={finishDrag}
        onPointerCancel={finishDrag}
        className={`relative flex gap-4 overflow-x-auto pb-4 pr-4 touch-pan-x overscroll-x-contain sm:gap-6 sm:pr-16 scrollbar-none select-none ${
          isDragging ? 'cursor-grabbing snap-none' : 'cursor-grab snap-x snap-mandatory scroll-smooth'
        }`}
      >
        {projects.map((project, index) => {
          const isDigital = project.schematic === 'web' || project.schematic === 'ai';
          const hasCover = Boolean(project.coverImage) && !imageErrors[project.id];
          const isCurrent = index === activeIndex;

          return (
            <article
              key={project.id}
              ref={(el) => {
                slideRefs.current[index] = el;
              }}
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${totalSlides}: ${project.name}`}
              className={`group snap-start shrink-0 w-[90%] sm:w-[74%] md:w-[58%] lg:w-[49%] xl:w-[45%] flex flex-col border metallic-panel card-interactive ${
                isCurrent
                  ? 'border-[#398BFF]/55 studio-rim-blue'
                  : 'border-[#C4CBD3]/18'
              }`}
            >
              <button
                type="button"
                onClick={(e) => handleCardClick(e, project)}
                aria-label={`Open ${project.name} case study`}
                className="flex flex-1 flex-col text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
              >
                <div className="w-full">
                  {/* Large Visual Frame (Actual Cover Image or Reserved Schematic Placeholder) */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#C4CBD3]/15 bg-[#0d1015]">
                    {hasCover && project.coverImage ? (
                      <img
                        src={project.coverImage}
                        alt={project.coverAlt}
                        draggable={false}
                        referrerPolicy="no-referrer"
                        loading="lazy"
                        onError={() => onImageError(project.id)}
                        className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${
                          project.coverObjectTop ? 'object-top' : 'object-center'
                        }`}
                      />
                    ) : (
                      <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]">
                        <TechnicalSchematic
                          kind={project.schematic}
                          accent={isDigital ? 'electric' : 'industrial'}
                          statusLabel="IMAGE PLACEHOLDER · AWAITING SCREENSHOT"
                          slotPath={project.placeholderSlot}
                          label={`Placeholder · ${project.name}`}
                        />
                      </div>
                    )}

                    <span className="pointer-events-none absolute bottom-3 right-3 font-mono text-[10px] tracking-[0.14em] text-[#F2F0EB]/90 bg-[#101216]/85 px-2.5 py-1 border border-[#398BFF]/45 opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
                      OPEN DETAILS →
                    </span>
                  </div>

                  {/* Card Details */}
                  <div className="p-5 sm:p-7">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-[#C4CBD3]/80">
                      <span className="text-[#398BFF]">{project.index}</span>
                      <span aria-hidden="true">·</span>
                      <span>{project.category}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          project.status === 'Live'
                            ? 'text-[#398BFF] font-semibold'
                            : 'text-[#F28B32]'
                        }
                      >
                        {project.status}
                      </span>
                    </div>

                    <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-[#F2F0EB] transition-colors group-hover:text-[#398BFF] sm:text-2xl">
                      {project.name}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-[#C4CBD3]/90 sm:text-base">
                      {project.shortDescription}
                    </p>
                  </div>
                </div>
              </button>

              {/* Card Footer (Sibling to avoid nested interactive elements) */}
              <div
                onPointerDown={(e) => e.stopPropagation()}
                className="w-full border-t border-[#C4CBD3]/12 px-6 py-4 sm:px-7 select-text"
              >
                <p className="font-mono text-[11px] text-[#C4CBD3]/65 truncate">
                  {project.technologies.join(' · ')}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-10 items-center gap-1.5 border border-[#398BFF] bg-[#398BFF]/12 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#398BFF] whitespace-nowrap shrink-0 transition-precision hover:bg-[#398BFF] hover:text-[#101216] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] sm:min-h-9"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : null}

                    {project.repoUrl ? (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.name} GitHub repository`}
                        className="inline-flex min-h-10 items-center gap-1.5 border border-[#C4CBD3]/25 px-3 py-1.5 text-xs font-medium text-[#C4CBD3] whitespace-nowrap shrink-0 transition-precision hover:border-[#398BFF] hover:text-[#F2F0EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] sm:min-h-9"
                      >
                        <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>GitHub</span>
                      </a>
                    ) : null}

                    {!project.liveUrl && !project.repoUrl ? (
                      <button
                        type="button"
                        onClick={(e) => handleCardClick(e, project)}
                        className="inline-flex min-h-10 cursor-pointer items-center gap-2 text-xs font-semibold uppercase tracking-[0.08em] text-[#F2F0EB] whitespace-nowrap shrink-0 transition-colors hover:text-[#398BFF] sm:min-h-9"
                      >
                        <span>View Project</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>

                  {project.liveUrl || project.repoUrl ? (
                    <button
                      type="button"
                      onClick={(e) => handleCardClick(e, project)}
                      className="inline-flex min-h-10 cursor-pointer items-center font-mono text-[11px] uppercase tracking-[0.08em] text-[#C4CBD3]/75 hover:text-[#398BFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] sm:min-h-9"
                    >
                      Details
                    </button>
                  ) : (
                    <span className="font-mono text-[11px] text-[#C4CBD3]/60">
                      {project.disciplineTag}
                    </span>
                  )}
                </div>
              </div>
            </article>
          );
        })}

        {/* Expandable Archive End Card */}
        <aside className="snap-start shrink-0 w-[82%] sm:w-[60%] md:w-[46%] lg:w-[38%] flex flex-col justify-between border border-dashed border-[#C4CBD3]/25 metallic-panel p-6 sm:p-7">
          <div>
            <div className="flex items-center justify-between font-mono text-[11px] text-[#F28B32]">
              <span>EXPANSION SLOT</span>
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
            </div>

            <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-[#F2F0EB]">
              Reserved Archive for Upcoming Assets
            </h3>

            <p className="mt-3 text-sm leading-relaxed text-[#C4CBD3]/85">
              Append new projects, screenshots, Revit/BIM sheets, AutoCAD mechanical drawings, and CNC fabrication pieces directly in <span className="text-[#F2F0EB]">src/data/portfolioData.ts</span>.
            </p>
          </div>

          <p className="mt-6 border-t border-[#C4CBD3]/12 pt-4 font-mono text-[11px] text-[#C4CBD3]/65">
            Carousel scales automatically with new entries
          </p>
        </aside>
      </div>

      {/* Progress Bar & Clickable Slide Stepper */}
      <div className="mt-5 border-t border-[#C4CBD3]/12 pt-4">
        <div className="h-[2px] w-full bg-[#172331] overflow-hidden">
          <div
            className="h-full origin-left bg-gradient-to-r from-[#398BFF] to-[#F28B32] transition-transform duration-300 ease-out"
            style={{ transform: `scaleX(${progressRatio})` }}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Select project slide"
            className="flex flex-wrap items-center gap-0.5"
          >
            {projects.map((project, index) => {
              const active = index === activeIndex;
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Go to ${project.name} (${index + 1} of ${totalSlides})`}
                  onClick={() => scrollToSlide(index)}
                  className="group/tab flex h-7 cursor-pointer items-center px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
                >
                  <span
                    className={`block h-1.5 transition-all duration-200 ${
                      active
                        ? 'w-7 bg-[#398BFF]'
                        : 'w-2.5 bg-[#C4CBD3]/25 group-hover/tab:bg-[#C4CBD3]/60'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <span className="font-mono text-[11px] text-[#C4CBD3]/65">
            Active: <span className="text-[#F2F0EB]">{projects[activeIndex]?.name}</span>
          </span>
        </div>
      </div>
    </div>
  );
}
