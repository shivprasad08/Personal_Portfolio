import Image from "next/image";
import type { ProjectMedia as Media } from "@/content/projects";

const CLASS_NAME = "aspect-[16/10] w-full rounded-md border border-border object-cover";

export default function ProjectMedia({ media: { type, src, width, height, alt, poster } }: { media: Media }) {
  if (type === "video") {
    return (
      <video
        src={src}
        width={width}
        height={height}
        poster={poster}
        aria-label={alt}
        controls
        muted
        playsInline
        preload="none"
        className={`relative ${CLASS_NAME}`}
      />
    );
  }
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt={alt}
      sizes="(min-width: 1024px) 306px, (min-width: 768px) 382px, calc(100vw - 66px)"
      className={CLASS_NAME}
    />
  );
}
