import type { ComponentProps } from "react";
import type { MDXComponents } from "mdx/types";
import { AlertIcon, InfoIcon, LinkIcon, type Icon } from "@primer/octicons-react";
import Link from "@/components/ui/Link";
import { RaftStep, RaftStory } from "./RaftStory";

// GitHub's markdown look with the site's tokens. CodeBlock, Callout and Diagram are put in by
// lib/mdx/remark-case-study.mjs, RaftStory and RaftStep are used in the MDX itself.

/** Scrolls on its own when it is wider than the page. The focus stop lets a keyboard scroll it. */
const SCROLL = "overflow-x-auto rounded-md border border-border";

function HeadingLink({ id, children }: ComponentProps<"h2">) {
  return (
    <a href={`#${id}`} className="group">
      {children}
      <LinkIcon
        size={16}
        className="ml-2 inline-block text-fg-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
      />
    </a>
  );
}

interface CodeBlockProps {
  /** From Shiki, when the site is built. */
  html: string;
  file?: string;
  href?: string;
}

function CodeBlock({ html, file, href }: CodeBlockProps) {
  return (
    <figure className="overflow-hidden rounded-md border border-border">
      {file && href && (
        <figcaption className="border-b border-border bg-surface px-4 py-2 font-mono text-xs wrap-anywhere">
          <Link href={href}>{file}</Link>
        </figcaption>
      )}
      <div className="code" dangerouslySetInnerHTML={{ __html: html }} />
    </figure>
  );
}

const CALLOUTS: Record<"note" | "important", { title: string; icon: Icon; border: string; color: string }> = {
  note: { title: "Note", icon: InfoIcon, border: "border-accent", color: "text-accent" },
  important: { title: "Important", icon: AlertIcon, border: "border-done", color: "text-done" },
};

function Callout({ kind, children }: ComponentProps<"div"> & { kind: keyof typeof CALLOUTS }) {
  const { title, icon: CalloutIcon, border, color } = CALLOUTS[kind];
  return (
    <div role="note" className={`space-y-2 border-l-4 pl-4 ${border}`}>
      <p className="flex items-center gap-2 text-sm font-semibold">
        <CalloutIcon size={16} className={color} /> {title}
      </p>
      {children}
    </div>
  );
}

/** A drawing made from Mermaid when the site is built. Keeps its size, so that labels stay readable on phones. */
function Diagram({ svg, width }: { svg: string; width: number }) {
  return (
    <div role="group" aria-label="Diagram" tabIndex={0} className={`${SCROLL} p-4`}>
      <div className="diagram mx-auto" style={{ width }} dangerouslySetInnerHTML={{ __html: svg }} />
    </div>
  );
}

export const markdownComponents = {
  h2: ({ id, children }) => (
    <h2 id={id} className="border-b border-border pt-4 pb-2 font-display first:pt-0 text-lg font-semibold tracking-display">
      <HeadingLink id={id}>{children}</HeadingLink>
    </h2>
  ),
  h3: ({ id, children }) => (
    <h3 id={id} className="pt-2 font-semibold">
      <HeadingLink id={id}>{children}</HeadingLink>
    </h3>
  ),
  a: ({ href = "", children }) => (
    <Link href={href} className="underline">
      {children}
    </Link>
  ),
  ul: ({ children }) => <ul className="list-disc space-y-2 pl-6">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal space-y-2 pl-6">{children}</ol>,
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  code: ({ children }) => (
    <code className="rounded-md bg-surface-hover px-1 font-mono text-sm wrap-anywhere">{children}</code>
  ),
  table: ({ children }) => (
    <div role="group" aria-label="Table" tabIndex={0} className={SCROLL}>
      <table className="w-full text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-surface">{children}</thead>,
  tr: ({ children }) => <tr className="border-border not-last:border-b [thead>&]:border-b">{children}</tr>,
  th: ({ children }) => <th className="min-w-24 px-4 py-2 text-left align-bottom font-semibold">{children}</th>,
  td: ({ children }) => <td className="px-4 py-2 align-top">{children}</td>,
  CodeBlock,
  Callout,
  Diagram,
  RaftStory,
  RaftStep,
} satisfies MDXComponents;
