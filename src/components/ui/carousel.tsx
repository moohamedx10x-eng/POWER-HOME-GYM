"use client";

import {
  Children,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/format";

type Props = {
  label: string;
  children: ReactNode;
  trackClassName?: string;
  theme?: "dark" | "light";
  className?: string;
};

/**
 * Horizontal snap carousel built for RTL: first item sits at the right edge.
 * Native touch scrolling + mouse drag + arrows + keyboard + progress dots.
 * Controls auto-hide when every item already fits (e.g. 5 plans on a wide desktop).
 */
export function Carousel({ label, children, trackClassName, theme = "dark", className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, startX: 0, startLeft: 0, moved: false });
  const count = Children.count(children);
  const [s, setS] = useState({ active: 0, atStart: true, atEnd: false, scrollable: true });

  const measure = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const cs = getComputedStyle(el);
    const rtl = cs.direction === "rtl";
    const max = el.scrollWidth - el.clientWidth;
    const pos = Math.abs(el.scrollLeft);
    const rect = el.getBoundingClientRect();
    const pad = parseFloat(rtl ? cs.paddingRight : cs.paddingLeft) || 0;
    let best = 0;
    let bestD = Infinity;
    Array.from(el.children).forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const d = Math.abs(rtl ? r.right - (rect.right - pad) : r.left - (rect.left + pad));
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    const atEnd = pos >= max - 4;
    const next = {
      active: atEnd ? Math.max(0, el.children.length - 1) : best,
      atStart: pos < 4,
      atEnd,
      scrollable: max > 6,
    };
    setS((p) =>
      p.active === next.active && p.atStart === next.atStart && p.atEnd === next.atEnd && p.scrollable === next.scrollable
        ? p
        : next,
    );
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    Array.from(el.children).forEach((c) => ro.observe(c));
    return () => {
      el.removeEventListener("scroll", measure);
      ro.disconnect();
    };
  }, [measure, count]);

  const goTo = useCallback((index: number) => {
    const el = ref.current;
    if (!el) return;
    const i = Math.max(0, Math.min(el.children.length - 1, index));
    const child = el.children[i] as HTMLElement;
    const cs = getComputedStyle(el);
    const rtl = cs.direction === "rtl";
    const rect = el.getBoundingClientRect();
    const r = child.getBoundingClientRect();
    const pad = parseFloat(rtl ? cs.paddingRight : cs.paddingLeft) || 0;
    const delta = rtl ? r.right - (rect.right - pad) : r.left - (rect.left + pad);
    el.scrollBy({ left: delta, behavior: "smooth" });
  }, []);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { active: true, startX: e.clientX, startLeft: el.scrollLeft, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = ref.current;
    const d = drag.current;
    if (!el || !d.active) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      el.style.scrollSnapType = "none";
      el.style.cursor = "grabbing";
    }
    if (d.moved) el.scrollLeft = d.startLeft - dx;
  };
  const endDrag = () => {
    const el = ref.current;
    if (!el || !drag.current.active) return;
    drag.current.active = false;
    el.style.scrollSnapType = "";
    el.style.cursor = "";
    if (drag.current.moved) setTimeout(() => (drag.current.moved = false), 0);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo(s.active + 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo(s.active - 1);
    }
  };

  const arrow = cn(
    "grid size-12 place-items-center rounded-xl border transition-all duration-300 disabled:pointer-events-none disabled:opacity-30",
    theme === "dark"
      ? "border-white/20 text-white hover:border-orange hover:bg-orange hover:text-charcoal"
      : "border-charcoal/25 text-charcoal hover:border-orange hover:bg-orange",
  );

  return (
    <div className={className}>
      <div
        ref={ref}
        role="region"
        aria-roledescription="carousel"
        aria-label={label}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerLeave={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
        className={cn(
          "no-scrollbar relative -mx-[var(--gutter)] -my-6 flex py-6 snap-x snap-mandatory items-start overflow-x-auto overscroll-x-contain px-[var(--gutter)] [scroll-padding-inline:var(--gutter)] md:cursor-grab",
          trackClassName,
        )}
      >
        {children}
      </div>

      {s.scrollable && count > 1 && (
        <div className="mt-8 flex items-center justify-between gap-6" dir="rtl">
          <div className="flex items-center gap-2" role="group" aria-label="مؤشرات التنقل">
            {Array.from({ length: count }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`الانتقال إلى العنصر ${i + 1} من ${count}`}
                aria-current={s.active === i}
                className="group grid h-8 place-items-center"
              >
                <span
                  className={cn(
                    "block h-[3px] rounded-full transition-all duration-500",
                    s.active === i
                      ? "w-9 bg-orange"
                      : cn("w-4", theme === "dark" ? "bg-white/25 group-hover:bg-white/50" : "bg-charcoal/20 group-hover:bg-charcoal/40"),
                  )}
                />
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2.5">
            <button type="button" className={arrow} onClick={() => goTo(s.active - 1)} disabled={s.atStart} aria-label="السابق">
              <ArrowRight className="size-5" aria-hidden />
            </button>
            <button type="button" className={arrow} onClick={() => goTo(s.active + 1)} disabled={s.atEnd} aria-label="التالي">
              <ArrowLeft className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
