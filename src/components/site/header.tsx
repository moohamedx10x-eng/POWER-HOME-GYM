"use client";

import { useCallback, useEffect, useState, type MouseEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Menu, Phone, X } from "lucide-react";
import { Logo } from "@/components/ui/logo";
import { cn } from "@/lib/format";
import { NAV } from "@/lib/nav";

type Props = { logoUrl: string; plate: boolean; name: string; phone: string; phoneHref: string };

export function Header({ logoUrl, plate, name, phone, phoneHref }: Props) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const visible = new Map<string, number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) visible.set(e.target.id, e.intersectionRatio);
          else visible.delete(e.target.id);
        }
        const first = NAV.find((n) => visible.has(n.id));
        if (first) setActive(first.id);
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: [0, 0.01] },
    );
    NAV.forEach((n) => {
      const el = document.getElementById(n.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const setLock = useCallback((locked: boolean) => {
    document.body.style.overflow = locked ? "hidden" : "";
    window.dispatchEvent(new CustomEvent("phg:scroll-lock", { detail: locked }));
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    setLock(false);
  }, [setLock]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    close();
    window.dispatchEvent(new CustomEvent("phg:scroll-to", { detail: id }));
  };

  return (
    <>
      <header className="header-in fixed inset-x-0 top-0 z-[var(--z-header)] px-3 pt-3 sm:px-5">
        <div
          className={cn(
            "mx-auto flex h-[4.25rem] max-w-[1320px] items-center justify-between gap-4 rounded-2xl px-4 transition-all duration-500 ease-out sm:px-6",
            scrolled
              ? "border border-white/10 bg-charcoal/70 shadow-[var(--shadow-soft)] backdrop-blur-xl"
              : "border border-transparent bg-transparent",
          )}
        >
          <a href="#home" onClick={go("home")} aria-label={`${name} — الرئيسية`} className="shrink-0">
            <Logo logoUrl={logoUrl} plate={plate} name={name} />
          </a>

          <nav aria-label="التنقل الرئيسي" className="hidden xl:block">
            <ul className="flex items-center gap-1">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    onClick={go(n.id)}
                    aria-current={active === n.id ? "true" : undefined}
                    className={cn(
                      "relative block px-3 py-2 text-[0.85rem] font-medium transition-colors duration-300",
                      active === n.id ? "text-white" : "text-soft hover:text-white",
                    )}
                  >
                    {n.label}
                    {active === n.id && (
                      <motion.span
                        layoutId="nav-indicator"
                        className="absolute inset-x-3 -bottom-0.5 h-[2px] rounded-full bg-orange"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2.5">
            <a
              href="#plans"
              onClick={go("plans")}
              className="btn btn-primary btn-sm hidden sm:inline-flex"
            >
              اشتراك الآن
            </a>
            <button
              type="button"
              onClick={() => {
                setOpen(true);
                setLock(true);
              }}
              className="grid size-11 place-items-center rounded-xl border border-white/15 bg-white/5 text-white transition-colors hover:border-orange xl:hidden"
              aria-label="فتح القائمة"
              aria-expanded={open}
              aria-controls="mobile-drawer"
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[var(--z-drawer)] xl:hidden" role="dialog" aria-modal="true" aria-label="القائمة">
            <motion.button
              type="button"
              aria-label="إغلاق القائمة"
              onClick={close}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.aside
              id="mobile-drawer"
              data-lenis-prevent
              className="absolute inset-y-0 right-0 flex w-[88%] max-w-sm flex-col overflow-y-auto border-l border-white/10 bg-charcoal"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="flex items-center justify-between px-5 py-5">
                <Logo logoUrl={logoUrl} plate={plate} name={name} />
                <button
                  type="button"
                  onClick={close}
                  className="grid size-11 place-items-center rounded-xl border border-white/15 text-white hover:border-orange"
                  aria-label="إغلاق القائمة"
                >
                  <X className="size-5" aria-hidden />
                </button>
              </div>
              <nav aria-label="قائمة الجوال" className="flex-1 px-5">
                <ul className="divide-y divide-white/10 border-y border-white/10">
                  {NAV.map((n, i) => (
                    <motion.li
                      key={n.id}
                      initial={{ opacity: 0, x: 24 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.12 + i * 0.04, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <a
                        href={`#${n.id}`}
                        onClick={go(n.id)}
                        className={cn(
                          "flex min-h-14 items-center gap-4 py-3 font-heading text-lg font-semibold transition-colors",
                          active === n.id ? "text-orange" : "text-white hover:text-orange-300",
                        )}
                      >
                        <span className="font-num w-7 text-xs font-bold text-mute">{String(i + 1).padStart(2, "0")}</span>
                        {n.label}
                      </a>
                    </motion.li>
                  ))}
                </ul>
              </nav>
              <div className="space-y-3 px-5 py-6">
                <a href="#plans" onClick={go("plans")} className="btn btn-primary btn-block">
                  اشتراك الآن
                  <ArrowLeft className="arrow size-4" aria-hidden />
                </a>
                <a href={phoneHref} className="btn btn-ghost btn-block" aria-label={`اتصل بنا ${phone}`}>
                  <Phone className="size-4" aria-hidden />
                  <span dir="ltr" className="font-num">
                    {phone}
                  </span>
                </a>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
