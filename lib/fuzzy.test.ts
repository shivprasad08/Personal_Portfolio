import { describe, expect, it } from "vitest";
import { score } from "./fuzzy";

describe("score", () => {
  it("finds the start of words in any order", () => {
    expect(score("hard prob", "Hard problems")).toBeGreaterThan(0);
    expect(score("prob hard", "Hard problems")).toBeGreaterThan(0);
  });

  it("looks past punctuation", () => {
    expect(score("tldr", "TL;DR")).toBeGreaterThan(0);
    expect(score("what id do", "What I'd do next")).toBeGreaterThan(0);
  });

  it("finds words with letters left out", () => {
    expect(score("gthub", "Open GitHub")).toBeGreaterThan(0);
    expect(score("resme", "Download resume")).toBeGreaterThan(0);
  });

  it("needs every word, in the label or the extra text", () => {
    expect(score("redis testing", "Testing and results", "Mini-Redis")).toBeGreaterThan(0);
    expect(score("redis pricing", "Testing and results", "Mini-Redis")).toBe(0);
  });

  it("does not match letters spread over several words", () => {
    expect(score("gag", "Go to Activity graph")).toBe(0);
  });

  it("ranks the label above the extra text, and whole starts above abbreviations", () => {
    expect(score("redis", "Mini-Redis")).toBeGreaterThan(score("redis", "Architecture", "Mini-Redis"));
    expect(score("git", "GitHub")).toBeGreaterThan(score("gtb", "GitHub"));
  });
});
