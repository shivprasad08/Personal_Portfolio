const KEY = "recent-commands";
const MAX = 5;

/** Ids of the last commands, newest first. Storage can be blocked, full or edited by hand. */
export function getRecent(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((id) => typeof id === "string").slice(0, MAX) : [];
  } catch {
    return [];
  }
}

export function addRecent(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([id, ...getRecent().filter((other) => other !== id)].slice(0, MAX)));
  } catch {
    // The palette works without it.
  }
}
