import type { ComponentProps } from "react";
import NextLink from "next/link";

interface LinkProps extends Omit<ComponentProps<typeof NextLink>, "href"> {
  href: string;
  /** Accent by default; muted for footers and other secondary places. */
  muted?: boolean;
}

/** Text link. Web links to other sites open in a new tab. */
export default function Link({ href, muted = false, className = "", ...props }: LinkProps) {
  const external = /^https?:\/\//.test(href);
  return (
    <NextLink
      href={href}
      {...(external && { target: "_blank", rel: "noreferrer" })}
      className={`${muted ? "text-fg-muted hover:text-accent" : "text-accent"} transition-colors hover:underline ${className}`}
      {...props}
    />
  );
}
