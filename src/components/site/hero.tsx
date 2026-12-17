import type { CSSProperties } from "react";
import { Clock, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Img } from "@/components/ui/img";
import { DEFAULT_IMAGES, type Settings } from "@/lib/settings";

function titleLines(title: string): string[] {
  const parts = title.split(/(?<=\.\.\.|…)\s*/).filter(Boolean);
  return parts.length ? parts : [title];
}

export function Hero({ settings }: { settings: Settings }) {
  const { hero, club } = settings;
  const isDefault = !hero.imageUrl;
  const image = hero.imageUrl || DEFAULT_IMAGES.hero;
  const lines = titleLines(hero.title);
  let wordIndex = 0;

  return (
    <section id="home" className="relative isolate flex min-h-[100svh] items-end overflow-hidden bg-charcoal">
      {/* Cinematic photo */}
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <div className="img-settle absolute inset-0">
          <Img src={image} alt={isDefault ? "صورة توضيحية لتدريب القوة" : "نادي باور هوم جيم"} sizes="100vw" priority className="object-cover object-[28%_center]" />
        </div>
      </div>
      <div className="absolute inset-0 -z-10 bg-[image:var(--grad-hero-shade)] max-md:bg-charcoal/45" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-charcoal via-charcoal/70 to-transparent" />
      <div className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-charcoal/80 to-transparent" />
      <div className="bg-grid absolute inset-0 -z-10 opacity-40 [mask-image:linear-gradient(to_bottom,transparent,black_30%,transparent_85%)]" />

      {/* Oversized brand ghost type */}
      <span
        aria-hidden
        dir="ltr"
        className="font-num text-outline pointer-events-none absolute -bottom-[3vw] left-1/2 -z-10 -translate-x-1/2 select-none whitespace-nowrap text-[23vw] font-extrabold leading-none text-white/[0.07]"
      >
        POWER
      </span>

      {/* Left vertical rail */}
      <div className="absolute bottom-10 left-6 hidden flex-col items-center gap-4 lg:flex" aria-hidden>
        <span className="font-num text-[0.65rem] font-semibold uppercase tracking-[0.4em] text-soft [writing-mode:vertical-rl]">
          Scroll
        </span>
        <span className="relative h-16 w-px overflow-hidden bg-white/20">
          <span className="rail-anim absolute inset-x-0 top-0 h-1/2 bg-orange" />
        </span>
      </div>

      <div className="wrap relative grid items-end gap-10 pb-14 pt-36 lg:grid-cols-12 lg:pb-20">
        <div className="lg:col-span-8 xl:col-span-7">
          <p className="rise eyebrow" style={{ "--d": "250ms" } as CSSProperties}>
            <span>نادٍ رياضي مخصص للرجال</span>
          </p>

          <h1 className="t-display mt-6 text-white lg:w-[142%]">
            {lines.map((line, li) => (
              <span
                key={li}
                className={`block ${li === lines.length - 1 && lines.length > 1 ? "text-orange" : ""}`}
              >
                {line.split(/\s+/).map((word) => {
                  const d = 300 + wordIndex++ * 90;
                  return (
                    <span key={`${li}-${wordIndex}`} className="word-mask">
                      <span className="word-in" style={{ "--d": `${d}ms` } as CSSProperties}>
                        {word}&nbsp;
                      </span>
                    </span>
                  );
                })}
              </span>
            ))}
          </h1>

          <p className="rise t-lead mt-7 max-w-xl text-soft" style={{ "--d": "900ms" } as CSSProperties}>
            {hero.description}
          </p>

          <div className="rise mt-9 flex flex-wrap gap-3.5" style={{ "--d": "1100ms" } as CSSProperties}>
            <Button href="#plans" arrow>
              {hero.primaryCta}
            </Button>
            <Button href="#plans" variant="ghost">
              {hero.secondaryCta}
            </Button>
          </div>
        </div>

        {/* Working hours card */}
        <aside
          className="rise lg:col-span-4 lg:col-start-9 xl:col-span-3 xl:col-start-10"
          style={{ "--d": "1300ms" } as CSSProperties}
          aria-label="مواعيد العمل"
        >
          <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-charcoal/60 p-6 backdrop-blur-md">
            <span className="absolute inset-y-0 right-0 w-[3px] bg-orange" aria-hidden />
            <div className="flex items-center gap-2.5 text-orange">
              <Clock className="size-4" aria-hidden />
              <span className="text-sm font-semibold">مواعيد العمل</span>
            </div>
            <p className="font-num mt-3 flex items-baseline gap-2.5 text-white" dir="ltr">
              <span className="text-4xl font-extrabold tracking-tight">8:00</span>
              <span className="text-lg text-mute">→</span>
              <span className="text-4xl font-extrabold tracking-tight">12:00</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-soft">{club.hoursShort}</p>
            <div className="mt-4 flex items-center gap-2 border-t border-white/10 pt-4 text-sm text-soft">
              <MapPin className="size-4 shrink-0 text-orange" aria-hidden />
              {club.locationShort}
            </div>
          </div>
        </aside>
      </div>

      {isDefault && (
        <span className="absolute bottom-3 right-4 text-[0.68rem] text-mute sm:right-6">صورة توضيحية</span>
      )}
    </section>
  );
}
