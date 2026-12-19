import { ArrowLeft, ArrowRight, ArrowUpRight, Check, FolderGit2, ImageOff, Link2, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ProjectItem } from '../data/portfolioData';
import { TechnicalSchematic } from './TechnicalSchematic';

interface ProjectModalProps {
  project: ProjectItem | null;
  totalCount: number;
  currentIndex: number;
  onClose: () => void;
  onPrevious: () => void;
  onNext: () => void;
  onInquire: (projectName: string) => void;
}

export function ProjectModal({
  project,
  totalCount,
  currentIndex,
  onClose,
  onPrevious,
  onNext,
  onInquire,
}: ProjectModalProps) {
  const [coverError, setCoverError] = useState(false);
  const [galleryErrors, setGalleryErrors] = useState<Record<string, boolean>>({});
  const [activeGalleryIdx, setActiveGalleryIdx] = useState<number | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setCoverError(false);
    setGalleryErrors({});
    setActiveGalleryIdx(null);
    setCopiedLink(false);
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      } else if (event.key === 'ArrowLeft') {
        onPrevious();
      } else if (event.key === 'ArrowRight') {
        onNext();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [project, onClose, onPrevious, onNext]);

  if (!project) return null;

  const isDigital = project.schematic === 'web' || project.schematic === 'ai';
  const activeGalleryItem =
    activeGalleryIdx !== null && project.galleryImages[activeGalleryIdx]
      ? project.galleryImages[activeGalleryIdx]
      : null;

  const showCoverImage =
    activeGalleryItem !== null
      ? !galleryErrors[activeGalleryItem.src]
      : Boolean(project.coverImage) && !coverError;

  const heroSrc = activeGalleryItem?.src ?? project.coverImage;
  const heroAlt = activeGalleryItem?.caption ?? project.coverAlt;

  function handleCopyShareLink() {
    if (!project || typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    url.searchParams.set('project', project.id);
    navigator.clipboard?.writeText(url.toString()).then(() => {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }).catch(() => {
      // Ignore clipboard failures in restricted environments
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#090b0e]/85 p-2.5 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92dvh] w-full max-w-4xl overflow-y-auto overscroll-contain border border-[#C4CBD3]/25 bg-[#101216] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-[#C4CBD3]/15 bg-[#101216]/95 px-4 py-3 backdrop-blur-xs sm:px-6 sm:py-4">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#C4CBD3]/80">
            <span className="text-[#398BFF]">PRJ-{project.index}</span>
            <span aria-hidden="true">·</span>
            <span>{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className={project.status === 'Live' ? 'text-[#398BFF] font-semibold' : 'text-[#F28B32]'}>{project.status}</span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopyShareLink}
              aria-label="Copy direct project link"
              className="inline-flex h-10 cursor-pointer items-center gap-1.5 border border-[#C4CBD3]/20 px-3 text-xs font-medium text-[#C4CBD3] transition-precision hover:border-[#398BFF] hover:text-[#F2F0EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#398BFF]" aria-hidden="true" />
                  <span className="hidden sm:inline">Copied</span>
                </>
              ) : (
                <>
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Copy Link</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close case study"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center border border-[#C4CBD3]/20 text-[#F2F0EB] transition-precision hover:border-[#398BFF] hover:text-[#398BFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Cover Visual / Clearly Labelled Image Placeholder */}
        <div className="border-b border-[#C4CBD3]/12 bg-[#13171e]">
          <div className="aspect-[16/9] w-full overflow-hidden">
            {showCoverImage && heroSrc ? (
              <img
                src={heroSrc}
                alt={heroAlt}
                referrerPolicy="no-referrer"
                onError={() => {
                  if (activeGalleryItem) {
                    setGalleryErrors((prev) => ({ ...prev, [activeGalleryItem.src]: true }));
                  } else {
                    setCoverError(true);
                  }
                }}
                className={`h-full w-full object-cover ${
                  !activeGalleryItem && project.coverObjectTop ? 'object-top' : 'object-center'
                }`}
              />
            ) : (
              <TechnicalSchematic
                kind={project.schematic}
                accent={isDigital ? 'electric' : 'industrial'}
                statusLabel="IMAGE PLACEHOLDER · AWAITING PROJECT SCREENSHOT"
                slotPath={project.placeholderSlot}
                label={`Placeholder Cover — ${project.name}`}
              />
            )}
          </div>
          {activeGalleryItem && (
            <div className="flex items-center justify-between gap-4 border-t border-[#C4CBD3]/12 bg-[#101216] px-5 py-2.5 font-mono text-[11px] text-[#C4CBD3]">
              <span className="truncate">{activeGalleryItem.caption}</span>
              <button
                type="button"
                onClick={() => setActiveGalleryIdx(null)}
                className="cursor-pointer text-[#398BFF] hover:underline shrink-0"
              >
                Return to Cover
              </button>
            </div>
          )}
        </div>

        {/* Case Study Body */}
        <div className="p-4 sm:p-8">
          <div className="flex flex-col gap-4 border-b border-[#C4CBD3]/12 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs text-[#C4CBD3]/70">
                {project.disciplineTag}
              </p>
              <h3
                id="project-modal-title"
                className="mt-1 font-display text-2xl font-bold tracking-tight text-[#F2F0EB] sm:text-3xl"
              >
                {project.name}
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {project.repoUrl ? (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 border border-[#C4CBD3]/30 px-4 py-2 text-xs font-medium text-[#F2F0EB] whitespace-nowrap shrink-0 transition-precision hover:border-[#398BFF] hover:text-[#398BFF]"
                >
                  <FolderGit2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>GitHub Repository</span>
                </a>
              ) : null}

              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 items-center gap-2 border border-[#398BFF] bg-[#398BFF] px-4 py-2 text-xs font-semibold text-[#101216] whitespace-nowrap shrink-0 transition-precision hover:bg-[#5ca0ff]"
                >
                  <span>Open Live Demo</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : !project.repoUrl ? (
                <span className="font-mono text-[11px] text-[#C4CBD3]/60">
                  Live / Repo Links · Pending Confirmation
                </span>
              ) : null}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-7">
              <div>
                <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-[#398BFF]">
                  Project Overview
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#C4CBD3] sm:text-base">
                  {project.caseStudy.overview}
                </p>
              </div>

              <div>
                <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-[#398BFF]">
                  Purpose & Problem Addressed
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-[#F2F0EB]">
                  {project.caseStudy.purpose}
                </p>
                <p className="mt-2 font-mono text-[11px] text-[#C4CBD3]/70">
                  Focus: {project.caseStudy.focusArea}
                </p>
              </div>

              <div>
                <h4 className="font-mono text-xs uppercase tracking-[0.14em] text-[#398BFF]">
                  Features & Functionality
                </h4>
                <ul className="mt-3 divide-y divide-[#C4CBD3]/10 border-t border-b border-[#C4CBD3]/10">
                  {project.caseStudy.features.map((item, idx) => (
                    <li
                      key={item}
                      className="flex items-start gap-3 py-2.5 text-sm text-[#C4CBD3]"
                    >
                      <span className="font-mono text-xs text-[#F28B32]">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Right Metadata Column */}
            <div className="space-y-6 border-t border-[#C4CBD3]/12 pt-6 lg:col-span-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/65">
                  Development Status
                </p>
                <p className={`mt-1 font-display text-base font-semibold ${project.status === 'Live' ? 'text-[#398BFF]' : 'text-[#F28B32]'}`}>
                  {project.status}
                </p>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/65">
                  Technologies & Concepts
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[#C4CBD3]">
                  {project.technologies.join(' · ')}
                </p>
              </div>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4CBD3]/65">
                  Documentation & Asset Note
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-[#C4CBD3]/80">
                  {project.caseStudy.technicalNotes}
                </p>
              </div>

              {/* Project Screenshots & Gallery Slots */}
              <div className="border border-dashed border-[#C4CBD3]/25 bg-[#172331]/35 p-4">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#F28B32]">
                  Screenshots & Gallery
                </p>

                {project.galleryImages.length > 0 ? (
                  <div className="mt-3 grid grid-cols-2 gap-2.5">
                    {project.galleryImages.map((img, idx) => {
                      const isSelected = activeGalleryIdx === idx;
                      return (
                        <button
                          key={img.src}
                          type="button"
                          onClick={() => setActiveGalleryIdx(idx)}
                          className={`group cursor-pointer overflow-hidden border text-left transition-precision ${
                            isSelected
                              ? 'border-[#398BFF]'
                              : 'border-[#C4CBD3]/20 hover:border-[#398BFF]/60'
                          }`}
                        >
                          <div className="aspect-[16/10] w-full overflow-hidden bg-[#101216]">
                            <img
                              src={img.src}
                              alt={img.caption}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                            />
                          </div>
                          <p className="truncate px-2 py-1.5 font-mono text-[10px] text-[#C4CBD3]/80">
                            {img.caption}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-3 space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      {['Screen 01', 'Screen 02'].map((slot) => (
                        <div
                          key={slot}
                          className="flex aspect-[16/10] flex-col items-center justify-center gap-1 border border-[#C4CBD3]/15 bg-[#101216]/75 p-2 text-center"
                        >
                          <ImageOff className="h-3.5 w-3.5 text-[#C4CBD3]/45" aria-hidden="true" />
                          <span className="font-mono text-[10px] text-[#C4CBD3]/60">
                            {slot} Missing
                          </span>
                        </div>
                      ))}
                    </div>
                    <p className="font-mono text-[10px] leading-relaxed text-[#C4CBD3]/65 break-all">
                      Cover slot: <span className="text-[#F2F0EB]">{project.placeholderSlot}</span>
                    </p>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  onInquire(project.name);
                  onClose();
                }}
                className="flex min-h-11 w-full cursor-pointer items-center justify-center bg-[#398BFF] px-5 py-2.5 text-sm font-semibold text-[#101216] transition-precision hover:bg-[#5ca0ff]"
              >
                Discuss This Project
              </button>
            </div>
          </div>

          {/* Sequential Project Assessment Navigation */}
          <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#C4CBD3]/15 pt-5">
            <button
              type="button"
              onClick={onPrevious}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-[#C4CBD3]/20 px-3 py-2 text-xs font-medium text-[#C4CBD3] transition-precision hover:border-[#398BFF] hover:text-[#F2F0EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] sm:px-4"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Previous Project</span>
              <span className="sm:hidden">Prev</span>
            </button>

            <span className="font-mono text-xs text-[#C4CBD3]/70 tabular-nums">
              {currentIndex + 1} / {totalCount}
            </span>

            <button
              type="button"
              onClick={onNext}
              className="inline-flex min-h-10 cursor-pointer items-center gap-2 border border-[#C4CBD3]/20 px-3 py-2 text-xs font-medium text-[#C4CBD3] transition-precision hover:border-[#398BFF] hover:text-[#F2F0EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] sm:px-4"
            >
              <span className="hidden sm:inline">Next Project</span>
              <span className="sm:hidden">Next</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
