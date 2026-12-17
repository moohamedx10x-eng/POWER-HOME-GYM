import { ArrowUpLeft, Dumbbell } from "lucide-react";
import { Carousel } from "@/components/ui/carousel";
import { Img } from "@/components/ui/img";
import { Reveal } from "@/components/ui/reveal";
import { Spotlight } from "@/components/ui/spotlight";
import { buildWhatsAppLink, cn } from "@/lib/format";
import type { Service } from "@/lib/data";

const LAYOUTS = [
  { width: "w-[86vw] sm:w-[540px]", aspect: "aspect-[16/11]", offset: "" },
  { width: "w-[76vw] sm:w-[360px]", aspect: "aspect-[3/4]", offset: "sm:mt-16" },
  { width: "w-[82vw] sm:w-[440px]", aspect: "aspect-square", offset: "sm:mt-6" },
] as const;

export function Services({ services, whatsappUrl }: { services: Service[]; whatsappUrl: string }) {
  const hasStock = services.some((s) => s.imageUrl.startsWith("/images/"));
  return (
    <section id="services" className="section overflow-hidden bg-graphite">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-orange/60 to-transparent" aria-hidden />
      <div className="absolute -left-40 top-20 size-[34rem] rounded-full bg-orange/[0.07] blur-3xl" aria-hidden />

      <div className="wrap relative">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow">
                <span className="num">03</span> خدماتنا
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="t-h1 mt-5">
                اختر هدفك... <span className="text-orange">وابدأ العمل عليه.</span>
              </h2>
            </Reveal>
          </div>
          <Reveal delay={0.16} className="lg:col-span-5">
            <p className="t-lead text-soft">
              مجالات تدريب متنوعة تساعدك على العمل نحو أهدافك البدنية، سواء كنت ترغب في بناء العضلات أو تحسين اللياقة أو
              تطوير مستوى نشاطك.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.1} variant="fade" className="mt-14">
          <Carousel label="الخدمات الرياضية" trackClassName="gap-5 sm:gap-6">
            {services.map((s, i) => {
              const L = LAYOUTS[i % LAYOUTS.length];
              return (
                <article key={s.id} className={cn("shrink-0 snap-start", L.width, L.offset)}>
                  <Spotlight className="group overflow-hidden rounded-2xl border border-white/10 bg-graphite-2 transition-all duration-500 hover:-translate-y-1.5 hover:border-orange/40 hover:shadow-[var(--shadow-lift)]">
                    <div className={cn("relative overflow-hidden bg-graphite-3", L.aspect)}>
                      {s.imageUrl ? (
                        <Img
                          src={s.imageUrl}
                          alt={s.title}
                          sizes="(min-width:640px) 540px, 86vw"
                          className="object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.07]"
                        />
                      ) : (
                        <div className="bg-stripes grid h-full place-items-center">
                          <Dumbbell className="size-12 text-orange/60" aria-hidden />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-graphite-2 via-charcoal/10 to-charcoal/40" />
                      <span
                        dir="ltr"
                        className="font-num text-outline absolute right-5 top-3 text-6xl font-extrabold leading-none text-white/80"
                        aria-hidden
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="relative z-[2] p-6 pt-5 sm:p-7 sm:pt-5">
                      <span className="mb-4 block h-[3px] w-10 bg-orange transition-all duration-500 group-hover:w-20" aria-hidden />
                      <h3 className="t-h3 text-white">{s.title}</h3>
                      <p className="t-body mt-3 text-soft">{s.description}</p>
                      <a
                        href={buildWhatsAppLink(whatsappUrl, `السلام عليكم، أرغب في الاستفسار عن خدمة ${s.title}.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="u-link mt-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-300 hover:text-orange"
                      >
                        استفسر عن هذه الخدمة
                        <ArrowUpLeft className="size-4" aria-hidden />
                      </a>
                    </div>
                  </Spotlight>
                </article>
              );
            })}
          </Carousel>
        </Reveal>
        {hasStock && <p className="mt-6 text-xs text-mute">الصور المعروضة توضيحية.</p>}
      </div>
    </section>
  );
}
