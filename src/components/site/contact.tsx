import { Clock, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { phoneToTel } from "@/lib/format";
import type { Settings } from "@/lib/settings";

function instagramHandle(url: string) {
  const m = url.match(/instagram\.com\/([^/?#]+)/i);
  return m ? `@${m[1]}` : "إنستغرام";
}

export function Contact({ club }: { club: Settings["club"] }) {
  const mapLink =
    club.mapLinkUrl ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${club.nameAr} صنعاء جولة سبأ`)}`;

  return (
    <section
      id="contact"
      className="section overflow-hidden bg-[#0a0a0a] bg-[radial-gradient(70%_55%_at_12%_100%,rgba(249,115,22,0.2),transparent),radial-gradient(50%_40%_at_90%_0%,rgba(249,115,22,0.07),transparent)]"
    >
      <span
        aria-hidden
        dir="ltr"
        className="font-num text-outline pointer-events-none absolute -top-[1vw] left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[13vw] font-extrabold leading-none text-white/[0.045]"
      >
        POWER HOME
      </span>
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-orange/50 to-transparent" aria-hidden />

      <div className="wrap relative grid gap-14 lg:grid-cols-12 lg:gap-12">
        {/* Call to action side */}
        <div className="flex flex-col lg:col-span-6 lg:pt-6">
          <Reveal>
            <p className="eyebrow">
              <span className="num">09</span> التواصل
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="t-display mt-5 text-[clamp(2.4rem,7vw,5.6rem)]">
              ننتظرك <span className="block text-orange">لتبدأ رحلتك.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="t-lead mt-7 max-w-lg text-soft">
              جاهز تبدأ؟ تواصل معنا للاستفسار عن الاشتراكات أو معرفة المزيد عن النادي وموقعه.
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <div className="mt-9 flex flex-wrap gap-3.5">
              <Button href={club.whatsappUrl} arrow ariaLabel="تواصل عبر واتساب">
                <span className="inline-flex items-center gap-2.5">
                  <WhatsAppIcon className="size-5" />
                  تواصل عبر واتساب
                </span>
              </Button>
              <Button href={phoneToTel(club.phone)} variant="ghost" ariaLabel={`اتصل بالنادي على ${club.phone}`}>
                <span className="inline-flex items-center gap-2.5">
                  <Phone className="size-4" aria-hidden />
                  اتصل مباشرة
                </span>
              </Button>
            </div>
          </Reveal>
          {club.instagramUrl && (
            <Reveal delay={0.32}>
              <a
                href={club.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group mt-10 inline-flex items-center gap-4 border-t border-white/10 pt-8"
                aria-label="حساب النادي على إنستغرام"
              >
                <span className="grid size-12 place-items-center rounded-xl border border-white/15 text-white transition-colors group-hover:border-orange group-hover:text-orange">
                  <InstagramIcon className="size-5" />
                </span>
                <span>
                  <span className="block text-xs text-mute">تابعنا على إنستغرام</span>
                  <span dir="ltr" className="font-num u-link text-lg font-bold">
                    {instagramHandle(club.instagramUrl)}
                  </span>
                </span>
              </a>
            </Reveal>
          )}
        </div>

        {/* Info board side */}
        <Reveal variant="fromEnd" className="lg:col-span-6">
          <div className="overflow-hidden rounded-3xl border border-white/12 bg-graphite/90 shadow-[var(--shadow-lift)] backdrop-blur">
            <dl className="divide-y divide-white/10">
              <div className="flex gap-5 p-6 sm:p-8">
                <MapPin className="mt-1 size-5 shrink-0 text-orange" aria-hidden />
                <div>
                  <dt className="text-xs font-semibold tracking-wide text-mute">العنوان</dt>
                  <dd className="mt-1.5 font-heading text-lg font-semibold leading-relaxed">{club.address}</dd>
                </div>
              </div>
              <div className="grid divide-white/10 sm:grid-cols-2 sm:divide-x sm:divide-x-reverse">
                <div className="flex gap-5 p-6 sm:p-8 max-sm:border-b max-sm:border-white/10">
                  <Clock className="mt-1 size-5 shrink-0 text-orange" aria-hidden />
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-mute">ساعات العمل</dt>
                    <dd className="mt-1.5 leading-relaxed text-white/90">{club.hoursText}</dd>
                  </div>
                </div>
                <div className="flex gap-5 p-6 sm:p-8">
                  <Phone className="mt-1 size-5 shrink-0 text-orange" aria-hidden />
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-mute">الهاتف والواتساب</dt>
                    <dd className="mt-1.5">
                      <a href={phoneToTel(club.phone)} dir="ltr" className="font-num u-link text-xl font-bold">
                        {club.phone}
                      </a>
                    </dd>
                  </div>
                </div>
              </div>
            </dl>

            <div className="relative aspect-[16/10] border-t border-white/10 bg-graphite-2">
              {club.mapEmbedUrl ? (
                <iframe
                  src={club.mapEmbedUrl}
                  title="خريطة موقع النادي"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 size-full border-0 [filter:grayscale(1)_invert(0.9)_contrast(0.9)]"
                />
              ) : (
                <a
                  href={mapLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-grid group absolute inset-0 grid place-items-center"
                  aria-label="افتح موقع النادي في خرائط Google"
                >
                  <span className="absolute inset-0 bg-[radial-gradient(60%_60%_at_50%_50%,rgba(249,115,22,0.14),transparent)]" aria-hidden />
                  <span className="relative flex flex-col items-center gap-4 px-6 text-center">
                    <span className="relative grid size-14 place-items-center rounded-full bg-orange text-charcoal">
                      <span className="absolute inset-0 animate-ping rounded-full bg-orange/40 [animation-duration:2.4s]" aria-hidden />
                      <MapPin className="relative size-6" aria-hidden />
                    </span>
                    <span className="font-heading font-semibold">جولة سبأ — تحت الجسر</span>
                    <span className="u-link text-sm font-medium text-orange-300">افتح العنوان في خرائط Google</span>
                  </span>
                </a>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
