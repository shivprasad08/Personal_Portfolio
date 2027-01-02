/** What the command palette searches besides its own actions. Served by app/search-index.json. */
export interface SearchIndex {
  /** Projects without a case study link to their repository. */
  projects: { title: string; href: string }[];
  sections: { project: string; heading: string; href: string }[];
}

export const SEARCH_INDEX_URL = "/search-index.json";
