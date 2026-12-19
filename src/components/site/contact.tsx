"use client";

import { Clock, MapPin, Phone, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/reveal";
import { phoneToTel } from "@/lib/format";
import type { Settings } from "@/lib/settings";

export function Contact({ club }: { club: Settings["club"] }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const text = [
      `السلام عليكم إدارة ${club.nameAr}،`,
      name.trim() ? `الاسم: ${name.trim()}` : "",
      phone.trim() ? `رقم الهاتف: ${phone.trim()}` : "",
      message.trim() ? `الاستفسار: ${message.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const base = club.whatsappUrl.includes("?") ? club.whatsappUrl.split("?")[0] : club.whatsappUrl;
    window.open(`${base}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <section
      id="contact"
      className="section overflow-hidden bg-[#0a0a0a] bg-[radial-gradient(70%_55%_at_12%_100%,rgba(249,115,22,0.18),transparent),radial-gradient(50%_40%_at_90%_0%,rgba(249,115,22,0.07),transparent)]"
    >
      <span
        aria-hidden
        dir="ltr"
        className="font-num text-outline pointer-events-none absolute -top-[1vw] left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[13vw] font-extrabold leading-none text-white/[0.04]"
      >
        POWER HOME
      </span>
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-orange/50 to-transparent" aria-hidden />

      <div className="wrap relative grid items-start gap-12 lg:grid-cols-12 lg:gap-10">
        {/* الجانب الأيمن: العنوان + الأزرار + بطاقات المعلومات + أيقونة إنستغرام */}
        <div className="flex flex-col lg:col-span-6">
          <Reveal>
            <p className="eyebrow">
              <span className="num">09</span> تواصلوا معنا
            </p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="t-display mt-4 text-[clamp(2.4rem,5.5vw,4.5rem)]">
              جاهز تبدأ؟ <span className="block text-orange">تواصل معنا الآن</span>
            </h2>
          </Reveal>
          <Reveal delay={0.14}>
            <p className="t-lead mt-5 max-w-lg text-soft">
              سواء كنت ترغب في معرفة تفاصيل الاشتراكات، أو الاستفسار عن البرامج التدريبية، فريق {club.nameAr} جاهز لخدمتك.
            </p>
          </Reveal>

          <Reveal delay={0.2}>
            <div className="mt-7 flex flex-wrap gap-3.5">
              <Button href={club.whatsappUrl} arrow ariaLabel="تواصل عبر واتساب">
                <span className="inline-flex items-center gap-2.5">
                  <WhatsAppIcon className="size-5" />
                  تواصل عبر واتساب
                </span>
              </Button>
              <Button href={phoneToTel(club.phone)} variant="ghost" ariaLabel={`اتصل بالنادي على ${club.phone}`}>
                <span className="inline-flex items-center gap-2.5">
                  <Phone className="size-4" aria-hidden />
                  اتصل بنا الآن
                </span>
              </Button>
            </div>
          </Reveal>

          {/* بطاقات المعلومات (الهاتف + العنوان + ساعات العمل) */}
          <Reveal delay={0.26}>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-white/12 bg-graphite/80 p-5 backdrop-blur">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-orange">
                  <Phone className="size-4" aria-hidden />
                  <span>الهاتف والواتساب</span>
                </div>
                <a href={phoneToTel(club.phone)} dir="ltr" className="font-num u-link mt-2.5 block text-xl font-extrabold text-white">
                  {club.phone}
                </a>
              </div>

              <div className="rounded-2xl border border-white/12 bg-graphite/80 p-5 backdrop-blur">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-orange">
                  <MapPin className="size-4" aria-hidden />
                  <span>العنوان</span>
                </div>
                <p className="mt-2.5 text-sm font-semibold leading-relaxed text-white/90">{club.address}</p>
              </div>

              <div className="rounded-2xl border border-white/12 bg-graphite/80 p-5 backdrop-blur sm:col-span-2">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-orange">
                  <Clock className="size-4" aria-hidden />
                  <span>ساعات العمل</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-white/90">{club.hoursText}</p>
              </div>
            </div>
          </Reveal>

                   {/* أيقونات التواصل الاجتماعي (إنستغرام وفيسبوك) */}
          {(club.instagramUrl || club.facebookUrl) && (
            <Reveal delay={0.32}>
              <div className="mt-6 flex items-center gap-3">
                <span className="text-xs font-medium text-mute">تابعنا على</span>
                {club.instagramUrl && (
                  <a
                    href={club.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="حساب النادي على إنستغرام"
                    className="grid size-11 place-items-center rounded-xl border border-white/15 bg-graphite/80 text-white transition-all hover:border-orange hover:bg-orange hover:text-charcoal"
                  >
                    <InstagramIcon className="size-5" />
                  </a>
                )}
                {club.facebookUrl && (
                  <a
                    href={club.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="صفحة النادي على فيسبوك"
                    className="grid size-11 place-items-center rounded-xl border border-white/15 bg-graphite/80 text-white transition-all hover:border-orange hover:bg-orange hover:text-charcoal"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden>
                      <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                    </svg>
                  </a>
                )}
              </div>
            </Reveal>
          )}
        </div>

        {/* الجانب الأيسر: جدول/نموذج أرسل استفسارك مع وميض برتقالي على الأطراف */}
        <Reveal variant="fromEnd" className="lg:col-span-6">
          <div className="relative rounded-3xl p-[1.5px] bg-gradient-to-br from-orange via-orange/30 to-orange/80 shadow-[0_0_45px_-10px_rgba(249,115,22,0.45)]">
            <div className="pointer-events-none absolute -inset-1 rounded-3xl bg-orange/20 blur-xl animate-pulse" aria-hidden />
            <form
              onSubmit={handleSubmit}
              className="relative rounded-[calc(1.5rem-1.5px)] bg-[#111111]/95 p-7 backdrop-blur-xl sm:p-9"
            >
              <h3 className="text-center font-heading text-2xl font-extrabold text-white sm:text-3xl">
                أرسل استفسارك
              </h3>

              <div className="mt-7 space-y-5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-white/80">
                    الاسم
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="اكتب اسمك"
                    className="mt-2 w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3.5 text-sm text-white placeholder:text-mute outline-none transition focus:border-orange focus:ring-2 focus:ring-orange/25"
                  />
                </div>

                <div>
                  <label htmlFor="contact-phone" className="block text-xs font-semibold text-white/80">
                    رقم الهاتف
                  </label>
                  <input
                    id="contact-phone"
                    type="tel"
                    dir="ltr"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="77XXXXXXX"
                    className="mt-2 w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3.5 text-right text-sm text-white placeholder:text-mute outline-none transition focus:border-orange focus:ring-2 focus:ring-orange/25"
                  />
                </div>

                <div>
                  <label htmlFor="contact-msg" className="block text-xs font-semibold text-white/80">
                    رسالتك
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={4}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="مثال: أرغب في معرفة تفاصيل الاشتراك الشهري..."
                    className="mt-2 w-full resize-none rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3.5 text-sm text-white placeholder:text-mute outline-none transition focus:border-orange focus:ring-2 focus:ring-orange/25"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-orange px-6 py-4 font-heading text-base font-extrabold text-charcoal shadow-[0_12px_30px_-8px_rgba(249,115,22,0.6)] transition hover:brightness-110 active:scale-[0.99]"
                >
                  <Send className="size-4" aria-hidden />
                  إرسال الاستفسار
                </button>
              </div>
            </form>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
