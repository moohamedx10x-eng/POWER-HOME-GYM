import Image from "next/image";
import { cn } from "@/lib/format";

/** Brand lockup. Uses the uploaded logo (never cropped) or the typographic wordmark fallback. */
export function Logo({
  logoUrl,
  plate,
  name,
  size = "md",
  className,
}: {
  logoUrl?: string;
  plate?: boolean;
  name: string;
  size?: "md" | "lg";
  className?: string;
}) {
  if (logoUrl) {
    return (
      <span className={cn("inline-flex items-center", plate && "rounded-lg bg-white px-2.5 py-1.5", className)}>
        <Image
          src={logoUrl}
          alt={name}
          width={320}
          height={96}
          unoptimized
          priority
          className={cn("w-auto object-contain", size === "lg" ? "h-14" : "h-9 sm:h-10")}
        />
      </span>
    );
  }
  return (
    <span className={cn("inline-flex flex-col items-start leading-none", className)} dir="ltr" aria-label={name}>
      <span
        className={cn(
          "font-num font-extrabold tracking-[-0.02em]",
          size === "lg" ? "text-4xl sm:text-5xl" : "text-[1.45rem] sm:text-[1.7rem]",
        )}
      >
        <span className="text-white">POWER</span>
        <span className="text-orange">HOME</span>
      </span>
      <span
        className={cn(
          "font-num mt-1 w-full text-center font-semibold uppercase text-soft",
          size === "lg" ? "text-[0.7rem] tracking-[0.5em]" : "text-[0.52rem] tracking-[0.44em] sm:text-[0.58rem]",
        )}
      >
        Gym &amp; Fitness
      </span>
    </span>
  );
}
