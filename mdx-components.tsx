import type { MDXComponents } from "mdx/types";
import { markdownComponents } from "@/components/case-study/markdown";

/** Required by @next/mdx: what MDX files use for each element. */
export const useMDXComponents = (): MDXComponents => markdownComponents;
