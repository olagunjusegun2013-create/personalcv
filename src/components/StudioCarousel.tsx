import { ChevronLeft, ChevronRight } from 'lucide-react';
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react';

interface StudioCarouselProps {
  label: string;
  slideCount: number;
  children: ReactNode;
  activeIndex?: number;
  onSlideChange?: (index: number) => void;
  hint?: string;
}

export function StudioCarousel({
  label,
  slideCount,
  children,
  activeIndex,
  onSlideChange,
  hint = 'Swipe or use arrows',
}: StudioCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [internalIndex, setInternalIndex] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(slideCount > 1);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startScrollLeft: number;
    moved: boolean;
  }>({ active: false, startX: 0, startScrollLeft: 0, moved: false });
  const [isDragging, setIsDragging] = useState(false);

  const currentIndex = typeof activeIndex === 'number' ? activeIndex : internalIndex;

  const updateScrollState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);

    const slides = Array.from(el.querySelectorAll<HTMLElement>('[data-carousel-slide]'));
    if (slides.length === 0) return;

    const trackLeft = el.getBoundingClientRect().left;
    let closest = 0;
    let closestDist = Infinity;
    slides.forEach((slide, idx) => {
      const dist = Math.abs(slide.getBoundingClientRect().left - trackLeft);
      if (dist < closestDist) {
        closestDist = dist;
        closest = idx;
      }
    });
    setInternalIndex(closest);
    onSlideChange?.(closest);
  }, [onSlideChange]);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [slideCount, updateScrollState]);

  const scrollToSlide = useCallback((index: number) => {
    const el = trackRef.current;
    if (!el) return;
    const slides = Array.from(el.querySelectorAll<HTMLElement>('[data-carousel-slide]'));
    const clamped = Math.max(0, Math.min(index, slides.length - 1));
    const target = slides[clamped];
    if (!target) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const offsetLeft = target.offsetLeft - el.offsetLeft;
    el.scrollTo({
      left: Math.max(0, offsetLeft),
      behavior: prefersReduced ? 'auto' : 'smooth',
    });
    setInternalIndex(clamped);
  }, []);

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    const el = trackRef.current;
    if (!el) return;
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startScrollLeft: el.scrollLeft,
      moved: false,
    };
    setIsDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!dragStateRef.current.active) return;
    const el = trackRef.current;
    if (!el) return;
    const delta = event.clientX - dragStateRef.current.startX;
    if (Math.abs(delta) > 6) {
      dragStateRef.current.moved = true;
    }
    el.scrollLeft = dragStateRef.current.startScrollLeft - delta;
  }

  function handlePointerUp() {
    if (!dragStateRef.current.active) return;
    dragStateRef.current.active = false;
    setIsDragging(false);
    setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 60);
  }

  function handleClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (dragStateRef.current.moved) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  const displayIndex = String(Math.min(slideCount, currentIndex + 1)).padStart(2, '0');
  const displayTotal = String(slideCount).padStart(2, '0');

  return (
    <div aria-roledescription="carousel" aria-label={label}>
      {/* Carousel Toolbar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 font-mono text-[11px] text-[#C4CBD3]/70">
          <span className="text-[#398BFF]">
            {displayIndex} / {displayTotal}
          </span>
          <span className="hidden sm:inline">{hint}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => scrollToSlide(currentIndex - 1)}
            aria-label={`Previous ${label.toLowerCase()} slide`}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center bg-[#172331] text-[#F2F0EB] transition-precision hover:bg-[#398BFF] hover:text-[#101216] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={!canNext}
            onClick={() => scrollToSlide(currentIndex + 1)}
            aria-label={`Next ${label.toLowerCase()} slide`}
            className="inline-flex h-10 w-10 cursor-pointer items-center justify-center bg-[#172331] text-[#F2F0EB] transition-precision hover:bg-[#398BFF] hover:text-[#101216] disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#398BFF]"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Horizontal Snap Track */}
      <div
        ref={trackRef}
        onScroll={updateScrollState}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        onClickCapture={handleClickCapture}
        className={`relative flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 touch-pan-x overscroll-x-contain scrollbar-none select-none sm:gap-5 ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
      >
        {children}
      </div>

      {/* Interactive Progress Indicators */}
      {slideCount > 1 && (
        <div
          className="mt-3 flex items-center justify-center gap-2 sm:justify-start"
          aria-label={`${label} slide indicators`}
        >
          {Array.from({ length: slideCount }).map((_, idx) => {
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={idx}
                type="button"
                aria-label={`Go to slide ${idx + 1} of ${slideCount}`}
                aria-current={isCurrent ? 'true' : undefined}
                onClick={() => scrollToSlide(idx)}
                className={`h-1.5 cursor-pointer transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#398BFF] ${
                  isCurrent
                    ? 'w-8 bg-[#398BFF]'
                    : 'w-2.5 bg-[#C4CBD3]/30 hover:bg-[#C4CBD3]/60'
                }`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
