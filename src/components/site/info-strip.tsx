import { Clock, MapPin, Tag, Users } from "lucide-react";
import { Slash } from "@/components/ui/icons";
import { priceLabel } from "@/lib/format";
import type { Settings } from "@/lib/settings";

export function InfoStrip({ club, minPrice }: { club: Settings["club"]; minPrice: number }) {
  const items = [
    { Icon: Users, text: "نادٍ مخصص للرجال" },
    { Icon: MapPin, text: club.locationShort },
    { Icon: Clock, text: club.hoursShort },
    { Icon: Tag, text: `اشتراكات تبدأ من ${priceLabel(minPrice)}` },
  ];

  const row = (hidden: boolean) => (
    <ul className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {items.map(({ Icon, text }, i) => (
        <li key={i} dir="rtl" className="flex items-center gap-7 pe-7">
          <span className="flex items-center gap-3 whitespace-nowrap font-heading text-[0.95rem] font-semibold text-white sm:text-lg">
            <Icon className="size-5 text-orange" aria-hidden />
            {text}
          </span>
          <Slash className="size-4 text-orange/70" />
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-label="معلومات النادي" className="relative border-y border-white/10 bg-ink py-5">
      <div className="marquee overflow-hidden" dir="ltr">
        <div className="marquee-track">
          {row(false)}
          {row(true)}
          {row(true)}
          {row(true)}
        </div>
      </div>
    </section>
  );
}
