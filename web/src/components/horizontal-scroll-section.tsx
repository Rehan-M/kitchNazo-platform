'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

type HorizontalScrollSectionProps = {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  emptyMessage?: string;
  isEmpty?: boolean;
};

export function HorizontalScrollSection({
  eyebrow,
  title,
  subtitle,
  children,
  emptyMessage,
  isEmpty = false,
}: HorizontalScrollSectionProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollState = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;

    const maxScrollLeft = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(maxScrollLeft - el.scrollLeft > 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el || isEmpty) return;

    updateScrollState();

    const handleScroll = () => updateScrollState();
    el.addEventListener('scroll', handleScroll, { passive: true });

    const resizeObserver = new ResizeObserver(() => updateScrollState());
    resizeObserver.observe(el);

    const mutationObserver = new MutationObserver(() => updateScrollState());
    mutationObserver.observe(el, { childList: true, subtree: true });

    return () => {
      el.removeEventListener('scroll', handleScroll);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [isEmpty, children, updateScrollState]);

  const scrollByAmount = (direction: 'left' | 'right') => {
    const el = scrollerRef.current;
    if (!el) return;

    const amount = Math.max(240, Math.floor(el.clientWidth * 0.8));
    el.scrollBy({
      left: direction === 'left' ? -amount : amount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="space-y-4">
      <div>
        {eyebrow ? (
          <p className="text-xs font-bold uppercase tracking-wider text-[#E85D04]">{eyebrow}</p>
        ) : null}
        <h2 className="text-xl font-extrabold text-[#1A1A1A] sm:text-2xl">{title}</h2>
        {subtitle ? <p className="mt-1 text-sm text-neutral-600">{subtitle}</p> : null}
      </div>

      {isEmpty && emptyMessage ? (
        <div className="rounded-xl border border-dashed border-[#F0E6DE] bg-white px-6 py-10 text-center">
          <p className="text-sm text-neutral-600">{emptyMessage}</p>
        </div>
      ) : (
        <div className="relative">
          {canScrollLeft ? (
            <button
              type="button"
              onClick={() => scrollByAmount('left')}
              aria-label="Scroll left"
              className="absolute left-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#F0E6DE] bg-white text-[#1A1A1A] shadow-md transition-colors hover:border-[#E85D04] hover:text-[#E85D04] sm:h-11 sm:w-11"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : null}

          {canScrollRight ? (
            <button
              type="button"
              onClick={() => scrollByAmount('right')}
              aria-label="Scroll right"
              className="absolute right-0 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#F0E6DE] bg-white text-[#1A1A1A] shadow-md transition-colors hover:border-[#E85D04] hover:text-[#E85D04] sm:h-11 sm:w-11"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          ) : null}

          <div
            ref={scrollerRef}
            className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            <div className="flex w-max gap-4 pr-4">{children}</div>
          </div>
        </div>
      )}
    </section>
  );
}
