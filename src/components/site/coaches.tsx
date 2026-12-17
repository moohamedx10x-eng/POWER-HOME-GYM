import { ArrowLeft, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { Img } from "@/components/ui/img";
import { Reveal } from "@/components/ui/reveal";
import { Spotlight } from "@/components/ui/spotlight";
import { buildWhatsAppLink, cn } from "@/lib/format";
import { DEFAULT_IMAGES } from "@/lib/settings";
import type { Coach } from "@/lib/data";

export function Coaches({ coaches, whatsappUrl }: { coaches: Coach[]; whatsappUrl: string }) {
  const empty = coaches.length === 0;
  return (
    <section id="coaches" className="section overflow-hidden bg-charcoal">
      <div className="wrap relative">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow">
                <span className="num">05</span> المدربون
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="t-h1 mt-5">التوجيه الصحيح يدعم رحلتك.</h2>
            </Reveal>
          </div>
          <Reveal delay={0.16} className="lg:col-span-5">
            <p className="t-lead text-soft">
              التدريب المنتظم والاهتمام بأداء التمارين يساعدانك على تطوير مستواك والعمل على أهدافك الرياضية.
            </p>
          </Reveal>
        </div>

        {empty ? (
          <Reveal variant="scale" className="mt-14">
            <div className="relative grid overflow-hidden rounded-3xl border border-white/10 bg-graphite lg:grid-cols-12">
              <div className="relative min-h-[16rem] lg:col-span-5 lg:min-h-[26rem]">
                <Img src={DEFAULT_IMAGES.dumbbells} alt="أوزان حرة (صورة توضيحية)" sizes="(min-width:1024px) 520px, 100vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-l from-graphite via-charcoal/50 to-charcoal/30 max-lg:bg-gradient-to-t" />
                <span dir="ltr" className="font-num text-outline absolute bottom-4 left-5 text-7xl font-extrabold leading-none text-white/30" aria-hidden>
                  COACH
                </span>
              </div>
              <div className="relative flex flex-col justify-center p-8 sm:p-12 lg:col-span-7 lg:p-16">
                <div className="bg-stripes absolute inset-y-0 left-0 w-1/3 opacity-60 [mask-image:linear-gradient(to_right,black,transparent)]" aria-hidden />
                <p className="font-heading text-2xl font-bold leading-snug text-white sm:text-3xl">
                  للاستفسار عن التدريب الشخصي والتوجيه المناسب لهدفك، تواصل مع إدارة النادي.
                </p>
                <p className="t-body relative mt-4 max-w-lg text-soft">
                  اسأل عن خيارات التدريب المناسبة لمستواك، ونساعدك على اختيار البداية الصحيحة.
                </p>
                <div className="relative mt-8 flex flex-wrap gap-3">
                  <Button
                    href={buildWhatsAppLink(whatsappUrl, "السلام عليكم، أرغب في الاستفسار عن التدريب والتوجيه المناسب لهدفي.")}
                    arrow
                  >
                    استفسر عن التدريب
                  </Button>
                </div>
              </div>
            </div>
          </Reveal>
        ) : (
          <Reveal variant="fade" delay={0.1} className="mt-14">
            <Carousel label="المدربون" trackClassName="gap-5 sm:gap-6">
              {coaches.map((c, i) => (
                <article key={c.id} className={cn("w-[78vw] shrink-0 snap-start sm:w-[340px]", i % 2 === 1 && "sm:mt-10")}>
                  <Spotlight className="group overflow-hidden rounded-2xl border border-white/10 bg-graphite transition-all duration-500 hover:-translate-y-1.5 hover:border-orange/40">
                    <div className="relative aspect-[3/4] overflow-hidden bg-graphite-3">
                      {c.imageUrl ? (
                        <Img src={c.imageUrl} alt={c.name} sizes="340px" className="object-cover transition-transform duration-[1200ms] group-hover:scale-105" />
                      ) : (
                        <div className="bg-stripes grid h-full place-items-center">
                          <span className="font-heading text-8xl font-extrabold text-orange/70">{c.name.trim().charAt(0)}</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-graphite via-transparent to-transparent" />
                      {c.experienceYears != null && (
                        <span className="absolute right-4 top-4 rounded-full bg-orange px-3 py-1 text-xs font-bold text-charcoal">
                          <span className="font-num">{c.experienceYears}</span> سنوات خبرة
                        </span>
                      )}
                    </div>
                    <div className="relative z-[2] p-6">
                      <h3 className="t-h3 text-white">{c.name}</h3>
                      {c.specialty && <p className="mt-1 text-sm font-semibold text-orange">{c.specialty}</p>}
                      {c.bio && <p className="t-body mt-3 text-soft">{c.bio}</p>}
                      <a
                        href={buildWhatsAppLink(whatsappUrl, `السلام عليكم، أرغب في الاستفسار عن التدريب مع ${c.name}.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="u-link mt-5 inline-flex items-center gap-2 text-sm font-semibold text-orange-300"
                      >
                        <MessageCircle className="size-4" aria-hidden />
                        تواصل للاستفسار
                        <ArrowLeft className="size-4" aria-hidden />
                      </a>
                    </div>
                  </Spotlight>
                </article>
              ))}
            </Carousel>
          </Reveal>
        )}
      </div>
    </section>
  );
}
