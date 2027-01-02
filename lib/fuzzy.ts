/** "TL;DR" is found by "tldr", "What I'd do next" by "id do". */
const normalize = (text: string) =>
  text
    .toLowerCase()
    .replace(/['’.;]/g, "")
    .replace(/[^\p{L}\p{N}+#]+/gu, " ")
    .trim();

/** Whether the letters of `part` come in this order inside `word`, starting with its first: "gthb" in "github". */
function isAbbreviation(part: string, word: string) {
  if (part.length < 3 || part[0] !== word[0]) return false;
  let position = 0;
  for (const letter of part) {
    position = word.indexOf(letter, position) + 1;
    if (position === 0) return false;
  }
  return true;
}

function scorePart(part: string, text: string) {
  if (text.startsWith(part)) return 4;
  if (text.includes(` ${part}`)) return 3;
  if (text.includes(part)) return 2;
  return text.split(" ").some((word) => isAbbreviation(part, word)) ? 1 : 0;
}

/**
 * How well a query matches an item, or 0 if any word of it is missing. Words may be cut short, leave out letters and
 * come in any order. Matches in the label count twice as much as those in `extra`.
 */
export function score(query: string, label: string, extra = "") {
  const parts = normalize(query).split(" ").filter(Boolean);
  const [main, rest] = [normalize(label), normalize(extra)];
  let total = 0;
  for (const part of parts) {
    const best = Math.max(scorePart(part, main) * 2, scorePart(part, rest));
    if (best === 0) return 0;
    total += best;
  }
  return total;
}
