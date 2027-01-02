/** The keys that open the search, as this system writes them. Browser only. */
export const searchKeys = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K");
