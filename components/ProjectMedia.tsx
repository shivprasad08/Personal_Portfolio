import Image from "next/image";
import CodeEditorArchitecture from "@/components/illustrations/CodeEditorArchitecture";
import type { ProjectIllustration, ProjectMedia as Media } from "@/content/projects";

/** Files in public/media when the site was built; see next.config.ts. */
const FILES = (process.env.MEDIA_FILES ?? "").split(",");

const CLASS_NAME = "aspect-[16/10] w-full rounded-md border border-border object-cover object-top";

interface ProjectMediaProps {
  media: Media | ProjectIllustration;
  /** The widths it is shown at. By default those of a pinned card. */
  sizes?: string;
  /** For media at the top of a page. */
  preload?: boolean;
}

export default function ProjectMedia({
  media,
  sizes = "(min-width: 1024px) 306px, (min-width: 768px) 382px, calc(100vw - 66px)",
  preload = false,
}: ProjectMediaProps) {
  if (media.type === "illustration") {
    return <CodeEditorArchitecture alt={media.alt} className={`bg-canvas ${CLASS_NAME}`} />;
  }

  const { type, poster, replacement } = media;
  const hasReplacement = replacement !== undefined && FILES.includes(replacement.src.replace("/media/", ""));
  const { src, width, height, alt } = hasReplacement ? replacement : media;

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
      sizes={sizes}
      preload={preload}
      className={CLASS_NAME}
    />
  );
}
