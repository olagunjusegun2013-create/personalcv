import { ArrowLeft } from 'lucide-react';
import { TOOL_CATEGORIES } from '../data/portfolioData';
import { Reveal } from './Reveal';

export type ToolGroupFilter = 'all' | 'digital' | 'engineering';

interface ToolsSectionProps {
  selectedGroup: ToolGroupFilter;
  selectedCategoryId: string | null;
  onSelectGroup: (group: ToolGroupFilter) => void;
  onSelectCategory?: (categoryId: string) => void;
  onBackHome?: () => void;
}

export function ToolsSection({
  selectedGroup,
  selectedCategoryId,
  onSelectGroup,
  onSelectCategory,
  onBackHome,
}: ToolsSectionProps) {
  const visibleCategories = selectedCategoryId
    ? TOOL_CATEGORIES.filter((cat) => cat.id === selectedCategoryId)
    : TOOL_CATEGORIES.filter((cat) => {
        if (selectedGroup === 'all') return true;
        if (selectedGroup === 'digital') return cat.accent === 'electric';
        return cat.accent === 'industrial';
      });

  function getBentoSpan(index: number): string {
    if (visibleCategories.length === 1) {
      return 'lg:col-span-12';
    }
    if (selectedGroup === 'all') {
      if (index < 2 || index >= 5) return 'lg:col-span-6';
      return 'lg:col-span-4';
    }
    if (selectedGroup === 'digital') {
      return index === 0 ? 'lg:col-span-12' : 'lg:col-span-6';
    }
    return 'lg:col-span-6';
  }

  const activeSingleCategory = selectedCategoryId
    ? TOOL_CATEGORIES.find((cat) => cat.id === selectedCategoryId)
    : null;

  return (
    <section
      id="tools"
      aria-labelledby="tools-heading"
      className="min-h-[calc(100dvh-4rem)] border-b border-[#C4CBD3]/15 bg-[#141922]"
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
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-2.5 left-2.5 h-2.5 w-2.5 border-t border-l border-[#398BFF]/60"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-2.5 right-2.5 h-2.5 w-2.5 border-b border-r border-[#F28B32]/60"
            />

            {/* Header */}
            <div className="flex flex-col gap-6 border-b border-[#C4CBD3]/15 pb-8 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="font-mono text-xs tracking-[0.16em] text-[#398BFF]">
                  Tools &amp; Technologies
                  {activeSingleCategory ? ` · ${activeSingleCategory.code}` : ''}
                </p>
                <h2
                  id="tools-heading"
                  className="mt-2 font-display font-bold tracking-tight text-[#F2F0EB]"
                  style={{ fontSize: 'clamp(1.75rem, 3.6vw, 2.35rem)', textWrap: 'balance' }}
                >
                  {activeSingleCategory
                    ? activeSingleCategory.category
                    : 'Editable Stack & Design Environment'}
                </h2>
              </div>

              <div
                role="group"
                aria-label="Filter tools by domain"
                className="flex flex-wrap items-center gap-2"
              >
                {[
                  { id: 'all' as ToolGroupFilter, label: 'All Categories' },
                  { id: 'digital' as ToolGroupFilter, label: 'Digital & AI' },
                  { id: 'engineering' as ToolGroupFilter, label: 'BIM, CAD & CNC' },
                ].map((tab) => {
                  const active = !selectedCategoryId && selectedGroup === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => onSelectGroup(tab.id)}
                      className={`min-h-10 shrink-0 cursor-pointer whitespace-nowrap border px-4 py-2 text-xs font-medium transition-precision focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] ${
                        active
                          ? 'border-[#F2F0EB] bg-[#F2F0EB] text-[#101216]'
                          : 'border-[#C4CBD3]/20 metallic-panel text-[#C4CBD3] hover:border-[#C4CBD3]/45 hover:text-[#F2F0EB]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category Quick-Select Strip when browsing inside Tools */}
            {onSelectCategory && (
              <div className="mt-6 flex flex-wrap items-center gap-2">
                {TOOL_CATEGORIES.map((category) => {
                  const isActive = selectedCategoryId === category.id;
                  const accentClass =
                    category.accent === 'electric'
                      ? 'border-[#398BFF] bg-[#398BFF]/15 text-[#F2F0EB]'
                      : 'border-[#F28B32] bg-[#F28B32]/15 text-[#F2F0EB]';
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => onSelectCategory(category.id)}
                      className={`min-h-9 cursor-pointer border px-3 py-1.5 font-mono text-[11px] transition-precision focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF] ${
                        isActive
                          ? accentClass
                          : 'border-[#C4CBD3]/18 bg-[#101216]/60 text-[#C4CBD3] hover:border-[#C4CBD3]/45 hover:text-[#F2F0EB]'
                      }`}
                    >
                      {category.code} · {category.category}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Asymmetrical 12-Column Bento Tool Matrix */}
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12">
              {visibleCategories.map((group, idx) => {
                const accentText =
                  group.accent === 'electric' ? 'text-[#398BFF]' : 'text-[#F28B32]';
                const rimHover =
                  group.accent === 'electric'
                    ? 'hover:border-[#398BFF]/55 hover:studio-rim-blue'
                    : 'hover:border-[#F28B32]/55 hover:studio-rim-orange';

                return (
                  <Reveal key={group.id} delayMs={idx * 45} className={getBentoSpan(idx)}>
                    <article
                      className={`flex h-full flex-col justify-between border border-[#C4CBD3]/18 metallic-panel p-5 sm:p-6 transition-precision card-interactive ${rimHover}`}
                    >
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                          <span className={accentText}>{group.code}</span>
                          <span className="text-[#C4CBD3]/60">
                            {group.accent === 'electric'
                              ? 'DIGITAL STACK'
                              : 'ENGINEERING & DESIGN'}
                          </span>
                        </div>

                        <h3 className="mt-3 font-display text-xl font-semibold text-[#F2F0EB]">
                          {group.category}
                        </h3>

                        <p className="mt-2 text-sm leading-relaxed text-[#C4CBD3]/80">
                          {group.description}
                        </p>
                      </div>

                      <ul className="mt-6 divide-y divide-[#C4CBD3]/10 border-t border-[#C4CBD3]/10">
                        {group.items.map((tool) => (
                          <li key={tool} className="py-2.5 text-sm font-medium text-[#F2F0EB]">
                            {tool}
                          </li>
                        ))}
                      </ul>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
