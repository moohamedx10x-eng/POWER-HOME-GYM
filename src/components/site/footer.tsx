import { Clock, MapPin, Phone } from "lucide-react";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/logo";
import { phoneToTel } from "@/lib/format";
import { NAV } from "@/lib/nav";
import type { Settings } from "@/lib/settings";

export function Footer({ settings }: { settings: Settings }) {
  const { club, branding } = settings;
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#070707] pt-16 sm:pt-20">
      <span
        aria-hidden
        dir="ltr"
        className="font-num text-outline pointer-events-none absolute -bottom-[3.5vw] left-1/2 -translate-x-1/2 select-none whitespace-nowrap text-[17vw] font-extrabold leading-none text-white/[0.04]"
      >
        POWER HOME
      </span>
      <div className="wrap relative">
        <div className="grid gap-12 pb-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Logo logoUrl={branding.logoUrl} plate={branding.logoPlate} name={club.nameEn} size="lg" />
            <p className="t-body mt-6 max-w-md text-soft">{club.description}</p>
                        <div className="mt-7 flex items-center gap-3">
              <a
                href={club.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="واتساب"
                className="grid size-11 place-items-center rounded-xl border border-white/15 text-white transition-colors hover:border-orange hover:text-orange"
              >
                <WhatsAppIcon className="size-5" />
              </a>
              {club.instagramUrl && (
                <a
                  href={club.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="إنستغرام"
                  className="grid size-11 place-items-center rounded-xl border border-white/15 text-white transition-colors hover:border-orange hover:text-orange"
                >
                  <InstagramIcon className="size-5" />
                </a>
              )}
              {club.facebookUrl && (
                <a
                  href={club.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="فيسبوك"
                  className="grid size-11 place-items-center rounded-xl border border-white/15 text-white transition-colors hover:border-orange hover:text-orange"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="size-5" aria-hidden>
                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c5.05-.5 9-4.76 9-9.95z" />
                  </svg>
                </a>
              )}
            </div>
          </div>

          <nav aria-label="روابط التذييل" className="lg:col-span-3">
            <h2 className="font-heading text-sm font-bold text-orange">الأقسام</h2>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm text-soft lg:grid-cols-1">
              {NAV.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className="u-link transition-colors hover:text-white">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-4">
            <h2 className="font-heading text-sm font-bold text-orange">بيانات النادي</h2>
            <ul className="mt-5 space-y-5 text-sm text-soft">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-orange" aria-hidden />
                <span className="leading-relaxed">{club.address}</span>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-orange" aria-hidden />
                <span className="leading-relaxed">{club.hoursText}</span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-orange" aria-hidden />
                <a href={phoneToTel(club.phone)} dir="ltr" className="font-num u-link font-semibold text-white">
                  {club.phone}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="relative flex flex-col gap-3 border-t border-white/10 py-6 text-xs text-mute sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <span className="font-num">{year}</span> جميع الحقوق محفوظة لـ <span dir="ltr" className="font-num font-semibold text-soft">Power Home Gym &amp; Fitness</span>
          </p>
          <p>{club.nameAr} · {club.locationShort}</p>
        </div>
      </div>
    </footer>
  );
}
