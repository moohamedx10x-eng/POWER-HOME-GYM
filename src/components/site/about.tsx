import { Users } from "lucide-react";
import { Img } from "@/components/ui/img";
import { Reveal } from "@/components/ui/reveal";
import { DEFAULT_IMAGES, type Settings } from "@/lib/settings";

export function About({ settings }: { settings: Settings }) {
  const { about, club } = settings;
  const isDefault = !about.imageUrl;
  const paragraphs = about.text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const [lead, ...rest] = paragraphs;

  return (
    <section id="about" className="section overflow-hidden bg-charcoal">
      <div className="bg-grid absolute inset-0 opacity-30 [mask-image:radial-gradient(60%_60%_at_80%_30%,black,transparent)]" aria-hidden />
      <div className="wrap relative grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
        {/* Text column (right in RTL) */}
        <div className="lg:col-span-6 xl:col-span-6">
          <Reveal>
            <p className="eyebrow">
              <span className="num">01</span> من نحن
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="t-h1 mt-5 text-white">{about.title}</h2>
          </Reveal>
          {lead && (
            <Reveal delay={0.16}>
              <p className="t-lead mt-8 text-[1.08em] text-white/90">{lead}</p>
            </Reveal>
          )}
          {rest.map((p, i) => (
            <Reveal key={i} delay={0.24 + i * 0.08}>
              <p className="t-body mt-6 border-r-2 border-orange/70 pr-5 text-soft">{p}</p>
            </Reveal>
          ))}
          <Reveal delay={0.4}>
            <ul className="mt-10 flex flex-wrap items-center gap-x-5 gap-y-3 font-heading text-lg font-semibold text-white" aria-label="قيمنا">
              {["الالتزام", "الاستمرارية", "التركيز"].map((w, i) => (
                <li key={w} className="flex items-center gap-5">
                  {w}
                  {i < 2 && <span className="h-5 w-[2px] -skew-x-[18deg] bg-orange" aria-hidden />}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        {/* Image column */}
        <Reveal variant="fromEnd" className="relative lg:col-span-6 lg:ps-10 xl:ps-16">
          <div className="relative mx-auto aspect-[4/5] w-full max-w-[34rem] lg:max-w-none">
            <div className="absolute -bottom-5 -left-5 right-5 top-5 rounded-2xl border border-orange/40" aria-hidden />
            <div className="group relative h-full overflow-hidden rounded-2xl bg-graphite">
              <Img
                src={about.imageUrl || DEFAULT_IMAGES.about}
                alt={isDefault ? "صورة توضيحية لأجواء التدريب" : `داخل ${club.nameAr}`}
                sizes="(min-width:1024px) 560px, 92vw"
                className="object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-transparent to-charcoal/20" />
              <span className="absolute left-4 top-4 h-8 w-8 border-l-2 border-t-2 border-orange" aria-hidden />
              <span className="absolute bottom-4 right-4 h-8 w-8 border-b-2 border-r-2 border-orange" aria-hidden />
              <div className="absolute inset-x-5 bottom-5 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2.5 rounded-full bg-charcoal/75 px-4 py-2 text-sm font-semibold backdrop-blur">
                  <Users className="size-4 text-orange" aria-hidden />
                  مخصص للرجال
                </span>
                {isDefault && <span className="text-[0.68rem] text-soft">صورة توضيحية</span>}
              </div>
            </div>
            <span
              aria-hidden
              dir="ltr"
              className="font-num absolute -left-3 top-1/2 hidden -translate-y-1/2 -rotate-90 text-[0.7rem] font-bold uppercase tracking-[0.5em] text-mute xl:block"
            >
              Power Home Gym
            </span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
