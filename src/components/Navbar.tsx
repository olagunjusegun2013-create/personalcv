import { ChevronDown, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SITE_IDENTITY, TOOL_CATEGORIES } from '../data/portfolioData';
import type { ToolGroupFilter } from './ToolsSection';

interface NavbarProps {
  activeView: 'home' | 'projects' | 'tools' | 'about';
  activeToolGroup: ToolGroupFilter;
  activeToolCategoryId: string | null;
  onNavigateHome: (sectionHash?: string) => void;
  onOpenProjects: () => void;
  onOpenTools: (group: ToolGroupFilter, categoryId?: string | null) => void;
  onOpenAbout: () => void;
}

const TOOL_GROUP_OPTIONS: Array<{
  group: ToolGroupFilter;
  label: string;
  dotClass: string;
  description: string;
}> = [
  {
    group: 'all',
    label: 'All Categories',
    dotClass: 'bg-[#F2F0EB]',
    description: `All ${TOOL_CATEGORIES.length} tool stacks`,
  },
  {
    group: 'digital',
    label: 'Digital & AI',
    dotClass: 'bg-[#398BFF]',
    description: 'Web, AI & n8n automation',
  },
  {
    group: 'engineering',
    label: 'BIM, CAD & CNC',
    dotClass: 'bg-[#F28B32]',
    description: 'Revit, AutoCAD, Graphic & CNC',
  },
];

export function Navbar({
  activeView,
  activeToolGroup,
  activeToolCategoryId,
  onNavigateHome,
  onOpenProjects,
  onOpenTools,
  onOpenAbout,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [mobileToolsExpanded, setMobileToolsExpanded] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!mobileOpen && !toolsMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        setToolsMenuOpen(false);
      }
    };
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
        setMobileToolsExpanded(false);
      } else {
        setToolsMenuOpen(false);
      }
    };
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setToolsMenuOpen(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileOpen, toolsMenuOpen]);

  function handleSelectTools(group: ToolGroupFilter, categoryId: string | null = null) {
    setToolsMenuOpen(false);
    setMobileOpen(false);
    setMobileToolsExpanded(false);
    onOpenTools(group, categoryId);
  }

  function handleHomeLink(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    event.preventDefault();
    setToolsMenuOpen(false);
    setMobileOpen(false);
    onNavigateHome(href);
  }

  const navLinkBase =
    'relative shrink-0 whitespace-nowrap py-1 text-sm font-medium transition-precision focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#398BFF] after:absolute after:bottom-0 after:left-0 after:h-px after:bg-[#398BFF] after:transition-all after:duration-200';

  return (
    <header className="sticky top-0 z-40 border-b border-[#C4CBD3]/12 bg-[#101216]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:gap-6 lg:px-8">
        {/* Zone 1: Responsive Brand Wordmark + Portrait Avatar */}
        <a
          href="#top"
          onClick={(e) => handleHomeLink(e, '#top')}
          className="inline-flex min-w-0 items-center gap-2 font-display text-[13px] font-bold tracking-tight text-[#F2F0EB] transition-precision hover:text-[#398BFF] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#398BFF] min-[360px]:text-sm sm:gap-2.5 sm:text-base lg:text-lg"
        >
          {SITE_IDENTITY.portraitImage ? (
            <img
              src={SITE_IDENTITY.portraitImage}
              alt={SITE_IDENTITY.portraitAlt}
              className="h-8 w-8 shrink-0 border border-[#398BFF]/60 object-cover object-[50%_15%]"
            />
          ) : null}
          <span className="truncate whitespace-nowrap">
            <span className="hidden min-[350px]:inline">{SITE_IDENTITY.fullName} </span>
            <span className="text-[#398BFF]">{`{${SITE_IDENTITY.brandMark}}`}</span>
          </span>
        </a>

        {/* Zone 2: Desktop Navigation (lg+ avoids crowding on 768px tablets) */}
        <nav
          aria-label="Primary navigation"
          className="hidden shrink-0 items-center gap-6 lg:flex xl:gap-7"
        >
          <a
            href="#disciplines"
            onClick={(e) => handleHomeLink(e, '#disciplines')}
            className={`${navLinkBase} text-[#C4CBD3] hover:text-[#F2F0EB] after:w-0 hover:after:w-full`}
          >
            Disciplines
          </a>

          <a
            href="#projects"
            aria-current={activeView === 'projects' ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              setToolsMenuOpen(false);
              onOpenProjects();
            }}
            className={`${navLinkBase} ${
              activeView === 'projects'
                ? 'text-[#F2F0EB] after:w-full'
                : 'text-[#C4CBD3] hover:text-[#F2F0EB] after:w-0 hover:after:w-full'
            }`}
          >
            Projects
          </a>

          <a
            href="#about"
            aria-current={activeView === 'about' ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault();
              setToolsMenuOpen(false);
              onOpenAbout();
            }}
            className={`${navLinkBase} ${
              activeView === 'about'
                ? 'text-[#F2F0EB] after:w-full'
                : 'text-[#C4CBD3] hover:text-[#F2F0EB] after:w-0 hover:after:w-full'
            }`}
          >
            About
          </a>

          {/* Tools Dropdown Trigger & Menu */}
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              aria-expanded={toolsMenuOpen}
              aria-haspopup="menu"
              aria-controls="desktop-tools-menu"
              onClick={() => setToolsMenuOpen((prev) => !prev)}
              className={`${navLinkBase} inline-flex cursor-pointer items-center gap-1 ${
                activeView === 'tools' || toolsMenuOpen
                  ? 'text-[#F2F0EB] after:w-full'
                  : 'text-[#C4CBD3] hover:text-[#F2F0EB] after:w-0 hover:after:w-full'
              }`}
            >
              <span>Tools</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  toolsMenuOpen ? 'rotate-180 text-[#398BFF]' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {toolsMenuOpen && (
              <div
                id="desktop-tools-menu"
                role="menu"
                aria-label="Tools and technologies menu"
                className="absolute right-0 top-full mt-3 w-72 border border-[#C4CBD3]/25 bg-[#101216] p-2 shadow-[0_24px_60px_-18px_rgba(0,0,0,0.95)]"
              >
                <div className="space-y-0.5 border-b border-[#C4CBD3]/12 pb-2">
                  {TOOL_GROUP_OPTIONS.map((option) => {
                    const isSelected =
                      activeView === 'tools' &&
                      !activeToolCategoryId &&
                      activeToolGroup === option.group;
                    return (
                      <button
                        key={option.group}
                        type="button"
                        role="menuitem"
                        onClick={() => handleSelectTools(option.group, null)}
                        className={`flex w-full cursor-pointer items-center justify-between gap-3 px-3 py-2 text-left transition-precision focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#398BFF] ${
                          isSelected
                            ? 'bg-[#172331] text-[#F2F0EB]'
                            : 'text-[#C4CBD3] hover:bg-[#172331]/70 hover:text-[#F2F0EB]'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <span
                            aria-hidden="true"
                            className={`h-2 w-2 shrink-0 ${option.dotClass}`}
                          />
                          <span className="text-xs font-semibold">{option.label}</span>
                        </span>
                        <span className="font-mono text-[10px] text-[#C4CBD3]/60">
                          {option.description}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <p className="px-3 pt-2.5 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C4CBD3]/55">
                  Select Category
                </p>

                <div className="max-h-64 space-y-0.5 overflow-y-auto">
                  {TOOL_CATEGORIES.map((category) => {
                    const isSelected =
                      activeView === 'tools' && activeToolCategoryId === category.id;
                    const accentText =
                      category.accent === 'electric' ? 'text-[#398BFF]' : 'text-[#F28B32]';
                    return (
                      <button
                        key={category.id}
                        type="button"
                        role="menuitem"
                        onClick={() =>
                          handleSelectTools(
                            category.accent === 'electric' ? 'digital' : 'engineering',
                            category.id,
                          )
                        }
                        className={`flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-precision focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#398BFF] ${
                          isSelected
                            ? 'bg-[#172331] text-[#F2F0EB]'
                            : 'text-[#C4CBD3] hover:bg-[#172331]/70 hover:text-[#F2F0EB]'
                        }`}
                      >
                        <span className="truncate font-medium">{category.category}</span>
                        <span className={`shrink-0 font-mono text-[10px] ${accentText}`}>
                          {category.code}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <a
            href="#contact"
            onClick={(e) => handleHomeLink(e, '#contact')}
            className={`${navLinkBase} text-[#C4CBD3] hover:text-[#F2F0EB] after:w-0 hover:after:w-full`}
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: Primary Action + Mobile/Tablet Menu Trigger */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <a
            href="#contact"
            onClick={(e) => handleHomeLink(e, '#contact')}
            className="hidden min-h-10 shrink-0 items-center justify-center whitespace-nowrap border border-[#398BFF] bg-[#398BFF]/10 px-4 py-2 text-xs font-medium tracking-wide text-[#F2F0EB] transition-precision hover:bg-[#398BFF] hover:text-[#101216] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] sm:inline-flex"
          >
            Start Inquiry
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center border border-[#C4CBD3]/20 text-[#F2F0EB] transition-precision hover:border-[#398BFF] hover:text-[#398BFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] lg:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[#C4CBD3]/12 bg-[#101216]/98 px-4 py-4 backdrop-blur-sm sm:px-6 lg:hidden"
        >
          <div className="flex flex-col divide-y divide-[#C4CBD3]/10">
            <a
              href="#disciplines"
              onClick={(e) => handleHomeLink(e, '#disciplines')}
              className="flex min-h-12 items-center justify-between py-3 text-base font-medium text-[#C4CBD3] transition-precision hover:text-[#F2F0EB]"
            >
              <span>Disciplines</span>
              <span className="font-mono text-xs text-[#398BFF]" aria-hidden="true">
                →
              </span>
            </a>

            <a
              href="#projects"
              aria-current={activeView === 'projects' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                onOpenProjects();
              }}
              className={`flex min-h-12 items-center justify-between py-3 text-base font-medium transition-precision ${
                activeView === 'projects' ? 'text-[#398BFF]' : 'text-[#C4CBD3] hover:text-[#F2F0EB]'
              }`}
            >
              <span>Projects</span>
              <span className="font-mono text-xs text-[#398BFF]" aria-hidden="true">
                →
              </span>
            </a>

            <a
              href="#about"
              aria-current={activeView === 'about' ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                setMobileOpen(false);
                onOpenAbout();
              }}
              className={`flex min-h-12 items-center justify-between py-3 text-base font-medium transition-precision ${
                activeView === 'about' ? 'text-[#398BFF]' : 'text-[#C4CBD3] hover:text-[#F2F0EB]'
              }`}
            >
              <span>About</span>
              <span className="font-mono text-xs text-[#398BFF]" aria-hidden="true">
                →
              </span>
            </a>

            {/* Mobile Expandable Tools Dropdown */}
            <div>
              <button
                type="button"
                aria-expanded={mobileToolsExpanded}
                aria-controls="mobile-tools-submenu"
                onClick={() => setMobileToolsExpanded((prev) => !prev)}
                className={`flex min-h-12 w-full cursor-pointer items-center justify-between py-3 text-base font-medium transition-precision ${
                  activeView === 'tools' ? 'text-[#398BFF]' : 'text-[#C4CBD3] hover:text-[#F2F0EB]'
                }`}
              >
                <span>Tools</span>
                <ChevronDown
                  className={`h-4 w-4 text-[#398BFF] transition-transform duration-200 ${
                    mobileToolsExpanded ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {mobileToolsExpanded && (
                <div
                  id="mobile-tools-submenu"
                  className="mb-3 space-y-1 border-l border-[#398BFF]/35 pl-3"
                >
                  {TOOL_GROUP_OPTIONS.map((option) => (
                    <button
                      key={option.group}
                      type="button"
                      onClick={() => handleSelectTools(option.group, null)}
                      className={`flex min-h-11 w-full cursor-pointer items-center justify-between px-2 py-2 text-left text-sm transition-precision ${
                        activeView === 'tools' &&
                        !activeToolCategoryId &&
                        activeToolGroup === option.group
                          ? 'bg-[#172331] font-semibold text-[#F2F0EB]'
                          : 'text-[#C4CBD3] hover:text-[#F2F0EB]'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 shrink-0 ${option.dotClass}`}
                        />
                        <span>{option.label}</span>
                      </span>
                      <span className="font-mono text-[10px] text-[#C4CBD3]/55">→</span>
                    </button>
                  ))}

                  <div className="pt-2 pb-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C4CBD3]/50">
                    By Category
                  </div>

                  {TOOL_CATEGORIES.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() =>
                        handleSelectTools(
                          category.accent === 'electric' ? 'digital' : 'engineering',
                          category.id,
                        )
                      }
                      className={`flex min-h-11 w-full cursor-pointer items-center justify-between gap-2 px-2 py-2 text-left text-sm transition-precision ${
                        activeView === 'tools' && activeToolCategoryId === category.id
                          ? 'bg-[#172331] font-semibold text-[#F2F0EB]'
                          : 'text-[#C4CBD3] hover:text-[#F2F0EB]'
                      }`}
                    >
                      <span className="truncate">{category.category}</span>
                      <span
                        className={`shrink-0 font-mono text-[10px] ${
                          category.accent === 'electric' ? 'text-[#398BFF]' : 'text-[#F28B32]'
                        }`}
                      >
                        {category.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a
              href="#contact"
              onClick={(e) => handleHomeLink(e, '#contact')}
              className="flex min-h-12 items-center justify-between py-3 text-base font-medium text-[#C4CBD3] transition-precision hover:text-[#F2F0EB]"
            >
              <span>Contact</span>
              <span className="font-mono text-xs text-[#398BFF]" aria-hidden="true">
                →
              </span>
            </a>
          </div>
          <div className="mt-4 border-t border-[#C4CBD3]/10 pt-4">
            <a
              href="#contact"
              onClick={(e) => handleHomeLink(e, '#contact')}
              className="flex min-h-12 w-full items-center justify-center bg-[#398BFF] px-4 py-3 text-sm font-semibold text-[#101216] transition-precision hover:bg-[#5ca0ff]"
            >
              Start Inquiry
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
