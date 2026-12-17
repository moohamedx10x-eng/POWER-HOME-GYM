import { Clock, Dumbbell, MapPin, ShieldCheck, Target, Zap, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/format";
import type { Feature } from "@/lib/data";

const ICONS: LucideIcon[] = [Dumbbell, ShieldCheck, Zap, Target, Clock, MapPin];

export function Why({ features }: { features: Feature[] }) {
  return (
    <section id="why" className="section overflow-hidden bg-bone text-charcoal">
      <div className="bg-grid-dark absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" aria-hidden />
      <div className="absolute right-0 top-0 h-28 w-40 bg-orange [clip-path:polygon(0_0,100%_0,100%_100%,35%_0)] sm:h-36 sm:w-56" aria-hidden />

      <div className="wrap relative grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <p className="eyebrow">
                <span className="num">02</span> لماذا باور هوم؟
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="t-h2 mt-5 !text-[clamp(1.9rem,3.4vw,3.2rem)]">تدريبك يستحق بيئة تهتم بالتفاصيل.</h2>
            </Reveal>
            <Reveal delay={0.16}>
              <span
                aria-hidden
                dir="ltr"
                className="font-num text-outline mt-8 hidden select-none text-[9rem] font-extrabold leading-none text-charcoal/20 lg:block"
              >
                {String(features.length).padStart(2, "0")}
              </span>
            </Reveal>
          </div>
        </div>

        <ol className="grid gap-x-12 sm:grid-cols-2 lg:col-span-8">
          {features.map((f, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <li key={f.id} className={cn(i % 2 === 1 && "sm:mt-16")}>
                <Reveal delay={(i % 2) * 0.08} variant={i % 2 ? "fromEnd" : "up"}>
                  <article className="group border-t-2 border-charcoal/15 pb-12 pt-6 transition-colors duration-500 hover:border-orange">
                    <div className="flex items-start justify-between gap-4">
                      <span
                        dir="ltr"
                        className="font-num text-outline text-[4.2rem] font-extrabold leading-none text-charcoal/40 transition-colors duration-500 group-hover:text-orange sm:text-[5rem]"
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-charcoal text-orange transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105">
                        <Icon className="size-5" aria-hidden />
                      </span>
                    </div>
                    <h3 className="t-h3 mt-6">{f.title}</h3>
                    <p className="t-body mt-3 text-charcoal/70">{f.description}</p>
                  </article>
                </Reveal>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
