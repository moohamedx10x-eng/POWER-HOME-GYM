"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/format";

type Item = { id: number; question: string; answer: string };

export function Faq({ items }: { items: Item[] }) {
  const [open, setOpen] = useState<number | null>(items[0]?.id ?? null);

  return (
    <section id="faq" className="section overflow-hidden bg-charcoal">
      <div className="wrap relative grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <p className="eyebrow">
                <span className="num">08</span> الأسئلة الشائعة
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="t-h1 mt-5">كل ما تحتاج معرفته قبل الاشتراك.</h2>
            </Reveal>
            <Reveal delay={0.16}>
              <span
                aria-hidden
                className="font-num text-outline mt-6 block select-none text-[10rem] font-extrabold leading-none text-orange/50 max-lg:hidden"
              >
                ?
              </span>
            </Reveal>
          </div>
        </div>

        <Reveal delay={0.1} className="lg:col-span-7">
          <ul className="border-t border-white/12">
            {items.map((f, i) => {
              const isOpen = open === f.id;
              return (
                <li key={f.id} className="relative border-b border-white/12">
                  <span
                    className={cn(
                      "absolute inset-y-0 right-0 w-[3px] origin-top bg-orange transition-transform duration-500",
                      isOpen ? "scale-y-100" : "scale-y-0",
                    )}
                    aria-hidden
                  />
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${f.id}`}
                      aria-expanded={isOpen}
                      aria-controls={`faq-a-${f.id}`}
                      onClick={() => setOpen(isOpen ? null : f.id)}
                      className="group flex w-full items-center gap-4 py-6 pe-1 ps-5 text-start sm:gap-6 sm:py-7"
                    >
                      <span
                        dir="ltr"
                        className={cn(
                          "font-num w-8 shrink-0 text-sm font-bold transition-colors",
                          isOpen ? "text-orange" : "text-mute",
                        )}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span
                        className={cn(
                          "flex-1 font-heading text-lg font-semibold leading-snug transition-colors sm:text-xl",
                          isOpen ? "text-white" : "text-white/80 group-hover:text-white",
                        )}
                      >
                        {f.question}
                      </span>
                      <span
                        className={cn(
                          "grid size-10 shrink-0 place-items-center rounded-full border transition-all duration-500",
                          isOpen ? "rotate-45 border-orange bg-orange text-charcoal" : "border-white/20 text-white group-hover:border-orange",
                        )}
                        aria-hidden
                      >
                        <Plus className="size-4" />
                      </span>
                    </button>
                  </h3>
                  <div id={`faq-a-${f.id}`} role="region" aria-labelledby={`faq-q-${f.id}`} className="acc-panel" data-open={isOpen}>
                    <div>
                      <p className="t-body pb-7 ps-[3.75rem] pe-4 text-soft sm:ps-[4.5rem] sm:pe-16">{f.answer}</p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
