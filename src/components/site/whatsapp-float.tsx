import { WhatsAppIcon } from "@/components/ui/icons";

export function WhatsAppFloat({ href }: { href: string }) {
  return (
    <div className="fixed bottom-5 left-4 z-[var(--z-float)] sm:bottom-6 sm:left-6">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="تواصل معنا عبر واتساب"
        className="group wa-pulse relative grid size-14 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_10px_28px_-8px_rgba(0,0,0,0.6)] transition-transform duration-300 hover:scale-105"
      >
        <WhatsAppIcon className="size-7" />
        <span
          role="tooltip"
          className="pointer-events-none absolute left-full ml-3 hidden whitespace-nowrap rounded-lg bg-charcoal px-3.5 py-2 text-sm font-medium text-white opacity-0 shadow-[var(--shadow-soft)] ring-1 ring-white/10 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100 md:block"
        >
          تواصل معنا عبر واتساب
        </span>
      </a>
    </div>
  );
}
