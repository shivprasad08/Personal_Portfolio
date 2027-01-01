/**
 * Name shared by a project's card and its case study page (phase 5). Give the page's header media and title
 * the same names, in `<ViewTransition name={...} share="morph" default="none">`, and they move from the card.
 */
export const projectTransition = (repo: string, part: "media" | "title") => `project-${part}-${repo}`;
