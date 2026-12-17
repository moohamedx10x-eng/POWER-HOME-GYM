import { MessageCircle, Quote, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { Img } from "@/components/ui/img";
import { Reveal } from "@/components/ui/reveal";
import { buildWhatsAppLink, cn } from "@/lib/format";
import type { Testimonial } from "@/lib/data";

const SKINS = [
  { card: "bg-bone text-charcoal", quote: "text-orange-600", muted: "text-charcoal/60", line: "border-charcoal/15" },
  { card: "border border-white/10 bg-graphite-3 text-white", quote: "text-orange", muted: "text-soft", line: "border-white/10" },
  { card: "border border-orange/30 bg-charcoal text-white", quote: "text-orange", muted: "text-soft", line: "border-white/10" },
] as const;

function Stars({ value }: { value: number }) {
  return (
    <div className="flex gap-1" role="img" aria-label={`تقييم ${value} من 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} className={cn("size-4", i < value ? "fill-orange text-orange" : "text-current opacity-25")} aria-hidden />
      ))}
    </div>
  );
}

export function Testimonials({ items, whatsappUrl }: { items: Testimonial[]; whatsappUrl: string }) {
  return (
    <section id="testimonials" className="section overflow-hidden bg-graphite">
      <div className="absolute -bottom-40 -right-20 size-[32rem] rounded-full bg-orange/[0.08] blur-3xl" aria-hidden />
      <Quote className="absolute -left-10 top-10 size-[22rem] -scale-x-100 text-white/[0.025]" aria-hidden />

      <div className="wrap relative">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow">
                <span className="num">07</span> آراء العملاء
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="t-h1 mt-5">تجارب تُلهمك للاستمرار.</h2>
            </Reveal>
          </div>
          <Reveal delay={0.16} className="lg:col-span-5">
            <p className="t-lead border-r-2 border-orange pr-5 text-soft">
              كل رحلة رياضية تبدأ بخطوة، والاستمرارية هي ما يصنع الفرق.
            </p>
          </Reveal>
        </div>

        <div className="mt-14">
          {items.length === 0 ? (
            <Reveal variant="scale">
              <div className="relative overflow-hidden rounded-3xl border border-dashed border-white/20 p-8 sm:p-14">
                <div className="bg-stripes absolute inset-0 opacity-50 [mask-image:linear-gradient(to_left,black,transparent_70%)]" aria-hidden />
                <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <div className="flex gap-1.5 text-orange/60" aria-hidden>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className="size-5" />
                      ))}
                    </div>
                    <p className="mt-5 font-heading text-2xl font-bold leading-snug text-white sm:text-4xl">
                      نسعد بمشاركة تجارب مشتركينا قريباً.
                    </p>
                    <p className="t-body mt-3 max-w-lg text-soft">
                      يسعدنا أن نسمع منك. تواصل معنا واعرف المزيد عن النادي وتجربة التدريب.
                    </p>
                  </div>
                  <Button href={buildWhatsAppLink(whatsappUrl, "السلام عليكم، أرغب في الاستفسار عن النادي.")} arrow>
                    تواصل مع النادي
                  </Button>
                </div>
              </div>
            </Reveal>
          ) : (
            <Reveal variant="fade">
              <Carousel label="آراء العملاء" trackClassName="gap-5 sm:gap-6">
                {items.map((t, i) => {
                  const skin = SKINS[i % SKINS.length];
                  return (
                    <figure
                      key={t.id}
                      className={cn(
                        "flex w-[84vw] shrink-0 snap-start flex-col rounded-2xl p-7 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[var(--shadow-lift)] sm:w-[420px] sm:p-9",
                        skin.card,
                        i % 2 === 1 && "sm:mt-12",
                      )}
                    >
                      <Quote className={cn("size-10 -scale-x-100", skin.quote)} aria-hidden />
                      <blockquote className={cn("mt-5 font-medium leading-[1.95]", t.text.length > 220 ? "text-base" : "text-lg sm:text-xl")}>
                        {t.text}
                      </blockquote>
                      <figcaption className={cn("mt-8 flex items-center gap-4 border-t pt-6", skin.line)}>
                        {t.imageUrl ? (
                          <span className="relative size-12 shrink-0 overflow-hidden rounded-full">
                            <Img src={t.imageUrl} alt={t.name} sizes="48px" />
                          </span>
                        ) : (
                          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-orange font-heading text-lg font-bold text-charcoal">
                            {t.name.trim().charAt(0)}
                          </span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-heading font-semibold">{t.name}</p>
                          {t.rating != null ? <Stars value={t.rating} /> : <p className={cn("text-xs", skin.muted)}>مشترك في النادي</p>}
                        </div>
                      </figcaption>
                    </figure>
                  );
                })}
              </Carousel>
            </Reveal>
          )}
        </div>
        {items.length > 0 && (
          <Reveal variant="fade" delay={0.1}>
            <a
              href={buildWhatsAppLink(whatsappUrl, "السلام عليكم، أرغب في الاستفسار عن النادي.")}
              target="_blank"
              rel="noopener noreferrer"
              className="u-link mt-10 inline-flex items-center gap-2 text-sm font-semibold text-orange-300"
            >
              <MessageCircle className="size-4" aria-hidden />
              ابدأ رحلتك معنا
            </a>
          </Reveal>
        )}
      </div>
    </section>
  );
}
