import { Check, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { Reveal } from "@/components/ui/reveal";
import { buildWhatsAppLink, cn, formatPrice, planMessage } from "@/lib/format";
import type { Plan } from "@/lib/data";

const SHELL = [
  // 0 — simple & clear
  "border border-white/15 bg-transparent hover:border-white/40",
  // 1 — balanced
  "border border-white/10 bg-graphite-2 hover:border-orange/50",
  // 2 — detailed (orange top bar)
  "overflow-hidden border border-white/10 bg-graphite hover:border-orange/50",
  // 3 — split / diagonal
  "overflow-hidden border border-white/10 bg-graphite-2 hover:border-orange/50",
] as const;

function PlanCard({ plan, index, whatsappUrl }: { plan: Plan; index: number; whatsappUrl: string }) {
  const featured = plan.featured;
  const v = Math.min(index, 3);
  const link = buildWhatsAppLink(plan.whatsappUrl || whatsappUrl, planMessage(plan.name, plan.price));

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-2xl p-6 transition-all duration-500 hover:-translate-y-1.5 sm:p-7",
        featured
          ? "beam bg-gradient-to-b from-[#2a1608] via-graphite to-graphite shadow-[0_34px_80px_-34px_rgba(249,115,22,0.55)] wide:-my-5 wide:py-12"
          : SHELL[v],
      )}
      aria-label={`باقة ${plan.name}`}
    >
      {!featured && v === 2 && <span className="absolute inset-x-0 top-0 h-1 bg-orange" aria-hidden />}
      {!featured && v === 3 && (
        <span
          className="bg-stripes absolute inset-x-0 top-0 h-24 [clip-path:polygon(0_0,100%_0,100%_35%,0_100%)]"
          aria-hidden
        />
      )}

      <header className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-soft">{plan.duration}</p>
          <h3 className="mt-1 font-heading text-2xl font-bold text-white">{plan.name}</h3>
        </div>
        {featured ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange px-3 py-1.5 text-xs font-bold text-charcoal">
            <Crown className="size-3.5" aria-hidden />
            الأبرز
          </span>
        ) : (
          <span dir="ltr" className="font-num text-sm font-bold text-mute">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </header>

      <div className="relative mt-8 flex items-baseline gap-2" dir="rtl">
        <span
          dir="ltr"
          className={cn(
            "font-num font-extrabold leading-none tracking-tight",
            featured ? "text-[3.4rem] text-orange sm:text-[3.8rem]" : "text-[2.8rem] text-white sm:text-[3.2rem]",
          )}
        >
          {formatPrice(plan.price)}
        </span>
        <span className="text-base font-semibold text-soft">ر.ي</span>
      </div>

      {plan.description && <p className="mt-3 text-sm text-soft">{plan.description}</p>}

      <ul className="relative mt-6 flex-1 space-y-3 border-t border-white/10 pt-6">
        {plan.features.map((f, i) => (
          <li key={i} className="flex items-start gap-3 text-[0.93rem] leading-relaxed text-white/85">
            <span
              className={cn(
                "mt-1 grid size-5 shrink-0 place-items-center rounded-full",
                featured || v === 2 ? "bg-orange text-charcoal" : "border border-orange/60 text-orange",
              )}
            >
              <Check className="size-3" strokeWidth={3} aria-hidden />
            </span>
            {f}
          </li>
        ))}
      </ul>

      <div className="relative mt-8">
        <Button
          href={link}
          variant={featured ? "primary" : v === 3 ? "light" : "ghost"}
          block
          arrow
          ariaLabel={`اشترك في باقة ${plan.name} عبر واتساب`}
        >
          اشترك الآن
        </Button>
      </div>
    </article>
  );
}

export function Plans({ plans, whatsappUrl }: { plans: Plan[]; whatsappUrl: string }) {
  const fitsRow = plans.length <= 5;
  return (
    <section id="plans" className="section overflow-hidden bg-ink">
      <div className="absolute inset-x-0 top-0 h-px bg-white/10" aria-hidden />
      <div className="absolute -right-24 top-1/3 size-[40rem] rounded-full bg-orange/[0.09] blur-[110px]" aria-hidden />
      <div className="bg-grid absolute inset-0 opacity-25 [mask-image:radial-gradient(70%_60%_at_50%_30%,black,transparent)]" aria-hidden />

      <div className="wrap relative">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <Reveal>
              <p className="eyebrow">
                <span className="num">04</span> الاشتراكات والباقات
              </p>
            </Reveal>
            <Reveal delay={0.08}>
              <h2 className="t-h1 mt-5">
                ابدأ سنتك بنشاط <span className="text-orange">واستثمر في صحتك.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.16}>
              <p className="t-lead mt-6 max-w-xl text-soft">
                اختر مدة الاشتراك المناسبة لك، وابدأ رحلتك الرياضية في باور هوم جيم.
              </p>
            </Reveal>
          </div>
          <Reveal delay={0.2} variant="fade">
            <p className="text-sm text-mute">الأسعار بالريال اليمني · التفاصيل والاشتراك عبر واتساب</p>
          </Reveal>
        </div>

        <Reveal delay={0.1} variant="fade" className="mt-14">
          {plans.length === 0 ? (
            <p className="rounded-2xl border border-white/10 p-10 text-center text-soft">
              تواصل معنا للاستفسار عن الاشتراكات المتاحة.
            </p>
          ) : (
            <Carousel
              label="باقات الاشتراك"
              trackClassName={cn(
                "gap-5",
                fitsRow && "wide:grid wide:grid-flow-col wide:auto-cols-fr wide:items-stretch wide:overflow-visible",
              )}
            >
              {plans.map((p, i) => (
                <div
                  key={p.id}
                  className={cn(
                    "w-[82vw] max-w-[340px] shrink-0 snap-start sm:w-[330px]",
                    fitsRow && "wide:w-auto wide:max-w-none",
                  )}
                >
                  <PlanCard plan={p} index={i} whatsappUrl={whatsappUrl} />
                </div>
              ))}
            </Carousel>
          )}
        </Reveal>
      </div>
    </section>
  );
}
