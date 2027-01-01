/**
 * Name shared by a project's card and its case study page, for `<ViewTransition name={...} share="morph"
 * default="none">` around the title and media of both, so that they move from the card to the header.
 */
export const projectTransition = (repo: string, part: "media" | "title") => `project-${part}-${repo}`;
