import Image from "next/image";

/** next/image wrapper. Bundled assets are optimized; DB-served media (/api/media) are already WebP. */
export function Img({
  src,
  alt,
  sizes,
  priority,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const optimized = src.startsWith("/images/");
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!optimized}
      draggable={false}
      className={className ?? "object-cover"}
    />
  );
}
