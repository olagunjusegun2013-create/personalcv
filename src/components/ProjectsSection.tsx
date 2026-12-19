import { ArrowLeft, ArrowUpRight, FolderGit2, FolderPlus, GalleryHorizontalEnd, LayoutGrid } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PROJECTS, type ProjectCategory, type ProjectItem } from '../data/portfolioData';
import { ProjectCarousel } from './ProjectCarousel';
import { ProjectModal } from './ProjectModal';
import { Reveal } from './Reveal';
import { TechnicalSchematic } from './TechnicalSchematic';

interface ProjectsSectionProps {
  onSelectProjectInquiry: (projectName: string) => void;
  requestedProjectId?: string | null;
  onClearRequestedProject?: () => void;
  onBackHome?: () => void;
}

const FILTER_OPTIONS: Array<'All' | ProjectCategory> = [
  'All',
  'Web & E-Commerce',
  'AI & Automation',
  'Platforms & Tools',
];

export function ProjectsSection({
  onSelectProjectInquiry,
  requestedProjectId,
  onClearRequestedProject,
  onBackHome,
}: ProjectsSectionProps) {
  const [selectedFilter, setSelectedFilter] = useState<'All' | ProjectCategory>('All');
  const [viewMode, setViewMode] = useState<'grid' | 'carousel'>('carousel');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});

  const filteredProjects =
    selectedFilter === 'All'
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === selectedFilter);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const projectId = params.get('project');
    if (projectId) {
      const matched = PROJECTS.find((p) => p.id === projectId);
      if (matched) {
        setActiveProject(matched);
      }
    }
  }, []);

  useEffect(() => {
    if (!requestedProjectId) return;
    const matched = PROJECTS.find((p) => p.id === requestedProjectId);
    if (matched) {
      setSelectedFilter('All');
      setActiveProject(matched);
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.set('project', matched.id);
        window.history.replaceState({}, '', url.toString());
      }
    }
  }, [requestedProjectId]);

  function openProject(project: ProjectItem) {
    setActiveProject(project);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('project', project.id);
      window.history.replaceState({}, '', url.toString());
    }
  }

  function closeProject() {
    setActiveProject(null);
    onClearRequestedProject?.();
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('project');
      window.history.replaceState({}, '', url.toString());
    }
  }

  const activeListIndex = activeProject
    ? filteredProjects.findIndex((item) => item.id === activeProject.id)
    : -1;

  function handlePreviousProject() {
    if (filteredProjects.length === 0) return;
    const currentIdx = activeListIndex >= 0 ? activeListIndex : 0;
    const prevIdx = (currentIdx - 1 + filteredProjects.length) % filteredProjects.length;
    openProject(filteredProjects[prevIdx]);
  }

  function handleNextProject() {
    if (filteredProjects.length === 0) return;
    const currentIdx = activeListIndex >= 0 ? activeListIndex : 0;
    const nextIdx = (currentIdx + 1) % filteredProjects.length;
    openProject(filteredProjects[nextIdx]);
  }

  return (
    <section
      id="projects"
      aria-labelledby="works-heading"
      className="relative min-h-[calc(100dvh-4rem)] border-b border-[#C4CBD3]/15 bg-[#12161d] blueprint-grid"
    >
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        {onBackHome && (
          <button
            type="button"
            onClick={onBackHome}
            className="mb-6 inline-flex min-h-10 cursor-pointer items-center gap-2 border border-[#C4CBD3]/25 bg-[#101216]/80 px-4 py-2 font-mono text-xs text-[#C4CBD3] transition-precision hover:border-[#398BFF] hover:text-[#F2F0EB] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        )}
        <Reveal>
          <div className="bento-enclosure relative p-4 sm:p-8 lg:p-10">
            <span aria-hidden="true" className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[#F28B32]/60" />
            <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-[#398BFF]/60" />

            {/* Section Header */}
            <div className="flex flex-col gap-6 border-b border-[#C4CBD3]/15 pb-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="font-mono text-xs tracking-[0.16em] text-[#F28B32]">
                  Complete Project Archive
                </p>
                <h2
                  id="works-heading"
                  className="mt-2 font-display font-bold tracking-tight text-[#F2F0EB]"
                  style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.35rem)', textWrap: 'balance' }}
                >
                  All Projects in One Place
                </h2>
              </div>

              <p className="max-w-lg text-sm leading-relaxed text-[#C4CBD3]">
                Every OLSTECH project is organized together below—view all entries at once in the archive grid, switch to the interactive carousel, or select any project to inspect its full details and asset slots.
              </p>
            </div>

            {/* Filter & View Controls */}
            <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div
                role="group"
                aria-label="Filter projects by category"
                className="flex flex-wrap items-center gap-2"
              >
                {FILTER_OPTIONS.map((filter) => {
                  const isSelected = selectedFilter === filter;
                  return (
                    <button
                      key={filter}
                      type="button"
                      onClick={() => setSelectedFilter(filter)}
                      className={`cursor-pointer min-h-10 px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 border transition-precision focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] ${
                        isSelected
                          ? 'border-[#398BFF] bg-[#398BFF] text-[#101216] shadow-[0_8px_24px_-8px_rgba(57,139,255,0.55)]'
                          : 'border-[#C4CBD3]/20 metallic-panel text-[#C4CBD3] hover:border-[#C4CBD3]/45 hover:text-[#F2F0EB]'
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="font-mono text-xs text-[#C4CBD3]/75 tabular-nums">
                  Showing {filteredProjects.length} of {PROJECTS.length} projects
                </p>

                <div
                  role="group"
                  aria-label="Project layout mode"
                  className="inline-flex border border-[#C4CBD3]/20 bg-[#101216]/70 p-0.5"
                >
                  <button
                    type="button"
                    onClick={() => setViewMode('grid')}
                    aria-pressed={viewMode === 'grid'}
                    className={`inline-flex cursor-pointer items-center gap-1.5 min-h-9 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-precision focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] ${
                      viewMode === 'grid'
                        ? 'bg-[#398BFF] text-[#101216] font-semibold'
                        : 'text-[#C4CBD3] hover:text-[#F2F0EB]'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>All Grid</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setViewMode('carousel')}
                    aria-pressed={viewMode === 'carousel'}
                    className={`inline-flex cursor-pointer items-center gap-1.5 min-h-9 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.08em] transition-precision focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] ${
                      viewMode === 'carousel'
                        ? 'bg-[#398BFF] text-[#101216] font-semibold'
                        : 'text-[#C4CBD3] hover:text-[#F2F0EB]'
                    }`}
                  >
                    <GalleryHorizontalEnd className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Carousel</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Unified All-Projects Quick Directory (01–11 in one scannable index) */}
            <div className="mt-6 border border-[#C4CBD3]/15 bg-[#101216]/70 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#C4CBD3]/10 pb-3 font-mono text-[11px]">
                <span className="uppercase tracking-[0.14em] text-[#398BFF]">
                  Project Directory · Quick Jump ({filteredProjects.length})
                </span>
                <span className="text-[#C4CBD3]/60">
                  Click any entry to inspect details
                </span>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-x-4 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((project) => (
                  <div
                    key={project.id}
                    className="group flex items-center justify-between gap-2 border-b border-[#C4CBD3]/8 py-2 transition-precision hover:border-[#398BFF]/40"
                  >
                    <button
                      type="button"
                      onClick={() => openProject(project)}
                      className="flex min-h-10 min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="font-mono text-[11px] text-[#398BFF] shrink-0">
                          {project.index}
                        </span>
                        <span className="truncate text-sm font-medium text-[#F2F0EB] transition-colors group-hover:text-[#398BFF]">
                          {project.name}
                        </span>
                      </span>
                      <span
                        className={`shrink-0 font-mono text-[10px] ${
                          project.status === 'Live'
                            ? 'text-[#398BFF] font-semibold'
                            : 'text-[#F28B32]/90'
                        }`}
                      >
                        {project.status === 'Pending Confirmation' ? 'Pending' : project.status}
                      </span>
                    </button>

                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${project.name} live site in a new tab`}
                        title={`Open ${project.name} live site`}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center border border-[#398BFF]/40 text-[#398BFF] transition-precision hover:bg-[#398BFF] hover:text-[#101216] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            {viewMode === 'carousel' ? (
              <ProjectCarousel
                projects={filteredProjects}
                imageErrors={imageErrors}
                onImageError={(id) =>
                  setImageErrors((prev) => ({ ...prev, [id]: true }))
                }
                onSelectProject={openProject}
              />
            ) : (
              /* Asymmetrical Editorial Bento Project Grid */
              <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-12">
                {filteredProjects.map((project, index) => {
                  const isFeaturedRow = selectedFilter === 'All' && index < 2;
                  const colSpanClass = isFeaturedRow ? 'lg:col-span-6' : 'lg:col-span-4';
                  const isDigital = project.schematic === 'web' || project.schematic === 'ai';
                  const hasCover = Boolean(project.coverImage) && !imageErrors[project.id];

                  return (
                    <Reveal key={project.id} delayMs={Math.min(index, 5) * 45} className={colSpanClass}>
                      <article className="group h-full flex flex-col border border-[#C4CBD3]/18 metallic-panel card-interactive">
                        <button
                          type="button"
                          onClick={() => openProject(project)}
                          aria-label={`Open ${project.name} project details`}
                          className="flex flex-1 flex-col text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
                        >
                          <div className="w-full">
                            {/* Large Visual Cover / Reserved Schematic Preview */}
                            <div
                              className={`relative w-full overflow-hidden border-b border-[#C4CBD3]/15 bg-[#0d1015] ${
                                isFeaturedRow ? 'aspect-[16/10]' : 'aspect-[16/11]'
                              }`}
                            >
                              {hasCover && project.coverImage ? (
                                <img
                                  src={project.coverImage}
                                  alt={project.coverAlt}
                                  referrerPolicy="no-referrer"
                                  loading="lazy"
                                  onError={() =>
                                    setImageErrors((prev) => ({ ...prev, [project.id]: true }))
                                  }
                                  className={`h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${
                                    project.coverObjectTop ? 'object-top' : 'object-center'
                                  }`}
                                />
                              ) : (
                                <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]">
                                  <TechnicalSchematic
                                    kind={project.schematic}
                                    accent={isDigital ? 'electric' : 'industrial'}
                                    statusLabel="IMAGE PLACEHOLDER"
                                    slotPath={project.placeholderSlot}
                                    label={`Placeholder · ${project.name}`}
                                    compact={!isFeaturedRow}
                                  />
                                </div>
                              )}
                              <span className="pointer-events-none absolute bottom-3 right-3 font-mono text-[10px] tracking-[0.14em] text-[#F2F0EB]/90 bg-[#101216]/80 px-2 py-1 border border-[#398BFF]/40 opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
                                OPEN CASE STUDY →
                              </span>
                            </div>

                            {/* Card Body */}
                            <div className="p-6">
                              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#C4CBD3]/80">
                                <span className="text-[#398BFF]">{project.index}</span>
                                <span aria-hidden="true">·</span>
                                <span>{project.disciplineTag}</span>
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

                              <h3 className="mt-3 font-display text-xl font-bold tracking-tight text-[#F2F0EB] transition-colors group-hover:text-[#398BFF]">
                                {project.name}
                              </h3>

                              <p className="mt-2.5 text-sm leading-relaxed text-[#C4CBD3]/85">
                                {project.shortDescription}
                              </p>
                            </div>
                          </div>
                        </button>

                        {/* Card Footer (Sibling to avoid nested interactive elements) */}
                        <div className="w-full border-t border-[#C4CBD3]/12 px-5 py-4 sm:px-6">
                          <p className="font-mono text-[11px] text-[#C4CBD3]/65 truncate">
                            {project.technologies.join(' · ')}
                          </p>

                          <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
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
                                  onClick={() => openProject(project)}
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
                                onClick={() => openProject(project)}
                                className="inline-flex min-h-10 cursor-pointer items-center font-mono text-[11px] uppercase tracking-[0.08em] text-[#C4CBD3]/75 hover:text-[#398BFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] sm:min-h-9"
                              >
                                Details
                              </button>
                            ) : (
                              <span className="font-mono text-[11px] text-[#C4CBD3]/55">
                                {project.category}
                              </span>
                            )}
                          </div>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}

                {/* Dedicated Expandable Portfolio Archive Slot */}
                <Reveal delayMs={120} className="lg:col-span-4">
                  <aside className="flex h-full flex-col justify-between border border-dashed border-[#C4CBD3]/25 metallic-panel p-6">
                    <div>
                      <div className="flex items-center justify-between font-mono text-[11px] text-[#F28B32]">
                        <span>EXPANSION SLOT</span>
                        <FolderPlus className="h-4 w-4" aria-hidden="true" />
                      </div>

                      <h3 className="mt-4 font-display text-xl font-bold tracking-tight text-[#F2F0EB]">
                        Reserved Archive for Upcoming Assets
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-[#C4CBD3]/85">
                        This showcase architecture is structured to grow cleanly as new website builds, Revit/BIM models, AutoCAD mechanical drawings, graphic works, and CNC fabrication pieces are added.
                      </p>
                    </div>

                    <div className="mt-6 border-t border-[#C4CBD3]/12 pt-4 font-mono text-[11px] leading-relaxed text-[#C4CBD3]/70">
                      Append entries in <span className="text-[#F2F0EB]">src/data/portfolioData.ts</span> without altering page layout.
                    </div>
                  </aside>
                </Reveal>
              </div>
            )}
          </div>
        </Reveal>
      </div>

      <ProjectModal
        project={activeProject}
        totalCount={filteredProjects.length}
        currentIndex={activeListIndex >= 0 ? activeListIndex : 0}
        onClose={closeProject}
        onPrevious={handlePreviousProject}
        onNext={handleNextProject}
        onInquire={onSelectProjectInquiry}
      />
    </section>
  );
}
